<?php
declare(strict_types=1);

require_once __DIR__.'/lead-notifier.php';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

function reply(int $status, array $data): never {
    http_response_code($status);
    echo json_encode($data, JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
    exit;
}

function body(): array {
    $type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($type !== 'application/json') reply(415, ['error'=>'Expected JSON']);
    $raw = file_get_contents('php://input', false, null, 0, 32769);
    if ($raw === false || strlen($raw) > 32768) reply(413, ['error'=>'Request is too large']);
    try { $data = json_decode($raw, true, 12, JSON_THROW_ON_ERROR); }
    catch (JsonException) { reply(400, ['error'=>'Invalid JSON']); }
    if (!is_array($data) || array_is_list($data)) reply(400, ['error'=>'Invalid request']);
    return $data;
}

function field(array $data, string $key, int $max, bool $required = true): string {
    $raw = $data[$key] ?? '';
    if (!is_string($raw) || strlen($raw) > $max) reply(422, ['error'=>'Invalid '.$key]);
    $value = trim($raw);
    if ($required && $value === '') reply(422, ['error'=>'Missing '.$key]);
    return $value;
}

// Mirror the frontend normalization; never rely on browser validation.
function normalizePhone(string $value): ?string {
    if ($value === '' || preg_match('/^\s*$/uD', $value) === 1) return '';
    $cleaned = preg_replace('/[\s().-]/u', '', $value);
    if (!is_string($cleaned)) return null;
    if (preg_match('/^(?:(?:\+?91|0))?(\d{10})$/D', $cleaned, $match)) return $match[1];
    if (str_starts_with($cleaned, '+91')) return null;
    return preg_match('/^\+[1-9]\d{6,14}$/D', $cleaned) ? $cleaned : null;
}

function uuid(string $value): bool {
    return preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/D', $value) === 1;
}

function connectDb(array $config): PDO {
    $pdo = new PDO($config['dsn'], $config['db_user'], $config['db_password'], [
        PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES=>false,
        PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,
    ]);
    $pdo->exec("SET time_zone = '+00:00'");
    return $pdo;
}

function limitRate(PDO $db, string $key, string $scope, int $max): void {
    $bucket = hash_hmac('sha256', $scope, $key);
    $window = intdiv(time(), 600);
    $db->beginTransaction();
    $write = $db->prepare('INSERT INTO enquiry_rate_limits (bucket,window_id,hits)
        VALUES (?,?,1) ON DUPLICATE KEY UPDATE
        hits=IF(window_id=VALUES(window_id),hits+1,1), window_id=VALUES(window_id)');
    $write->execute([$bucket, $window]);
    $read = $db->prepare('SELECT hits FROM enquiry_rate_limits WHERE bucket=?');
    $read->execute([$bucket]);
    $hits = (int) $read->fetchColumn();
    $db->commit();
    if (random_int(1, 64) === 1) {
        $cleanup = $db->prepare('DELETE FROM enquiry_rate_limits WHERE window_id < ? LIMIT 1000');
        $cleanup->execute([$window - 144]);
    }
    if ($hits > $max) {
        header('Retry-After: '.(600 - time() % 600));
        reply(429, ['error'=>'Too many attempts. Try again shortly.']);
    }
}

function sessionOwner(array $config): bool {
    $email = strtolower($config['owner_email']);
    return isset($_SESSION['owner'], $_SESSION['expires'], $_SESSION['auth_version'])
        && $_SESSION['expires'] > time()
        && hash_equals($email, $_SESSION['owner'])
        && hash_equals(hash('sha256', $config['owner_password_hash']), $_SESSION['auth_version']);
}

$configPath = dirname(__DIR__, 2).'/blorence-leads-config.php';
try {
    if (!is_file($configPath)) reply(503, ['error'=>'Leads service is not configured']);
    $config = require $configPath;
    if (!is_array($config) || !filter_var($config['owner_email'] ?? '', FILTER_VALIDATE_EMAIL)
        || empty(password_get_info($config['owner_password_hash'] ?? '')['algo'])
        || !preg_match('/^[a-f0-9]{64}$/D', $config['rate_key'] ?? '')) {
        reply(503, ['error'=>'Leads service is not configured']);
    }

    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    $methods = ['submit'=>'POST', 'session'=>'GET', 'login'=>'POST',
        'logout'=>'POST', 'list'=>'GET', 'status'=>'POST'];
    if (!is_string($action) || !isset($methods[$action])) reply(404, ['error'=>'Not found']);
    if ($method !== $methods[$action]) {
        header('Allow: '.$methods[$action]);
        reply(405, ['error'=>'Method not allowed']);
    }

    if ($method === 'POST' && ($_SERVER['HTTP_ORIGIN'] ?? '') !== $config['origin']) {
        reply(403, ['error'=>'Request origin is not allowed']);
    }
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

    if ($action === 'submit') {
        if (($config['accept_submissions'] ?? false) !== true) reply(503, ['error'=>'Submissions are not enabled']);
        $data = body();
        $key = field($data, 'submission_key', 36);
        $name = field($data, 'name', 240);
        $email = field($data, 'email', 254);
        $phone = normalizePhone(field($data, 'phone_number', 64, false));
        $help = $data['help_needed'] ?? null;
        if (!uuid($key) || !filter_var($email, FILTER_VALIDATE_EMAIL)
            || $phone === null
            || !is_array($help) || !array_is_list($help) || !$help || count($help) > 20) {
            reply(422, ['error'=>'Invalid enquiry']);
        }
        foreach ($help as $item) {
            if (!is_string($item) || trim($item) === '' || strlen($item) > 160) {
                reply(422, ['error'=>'Invalid service']);
            }
        }
        $budget = field($data, 'investment', 160);
        $brand = field($data, 'brand_name', 400, false);
        $description = field($data, 'brand_description', 8000, false);
        $link = field($data, 'brand_link', 800, false);
        $message = field($data, 'message', 12000);
        $db = connectDb($config);
        limitRate($db, $config['rate_key'], 'form:'.$ip, 12);
        $hex = bin2hex(random_bytes(16));
        $id = substr($hex,0,8).'-'.substr($hex,8,4).'-4'.substr($hex,13,3).'-a'.substr($hex,17,3).'-'.substr($hex,20);
        $stmt = $db->prepare('INSERT INTO contact_enquiries
            (id,submission_key,name,email,phone_number,help_needed,investment,brand_name,brand_description,brand_link,message)
            VALUES (?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id');
        $stmt->execute([$id,$key,$name,$email,$phone,json_encode($help, JSON_THROW_ON_ERROR),$budget,$brand,$description,$link,$message]);
        $saved = $stmt->rowCount();
        if ($saved === 0) {
            $verify = $db->prepare('SELECT 1 FROM contact_enquiries WHERE submission_key=?');
            $verify->execute([$key]);
            if (!$verify->fetchColumn()) reply(503, ['error'=>'Could not verify the enquiry was saved']);
        }
        $response = ['saved'=>true,'duplicate'=>$saved === 0];
        // Autocommit has saved the lead. Provider errors must not change the form result.
        $config['lead_notifications_private_file'] = dirname($configPath).'/blorence-lead-notifications.php';
        $notification = blorenceLeadNotification($config, $id, $saved !== 0,
            compact('name', 'email', 'phone', 'help', 'budget', 'brand', 'description', 'link', 'message'));
        if ($notification !== null) $response['notification'] = $notification;
        reply($saved ? 201 : 200, $response);
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_cache_limiter('');
    session_name('__Host-BlorenceLeads');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>true,'httponly'=>true,'samesite'=>'Strict']);
    if (!session_start()) reply(503, ['error'=>'Sign-in is temporarily unavailable']);

    $owner = sessionOwner($config);
    if ($action === 'session') reply(200, ['owner'=>$owner]);
    if ($action === 'login') {
        $data = body();
        $email = strtolower(field($data, 'email', 254));
        $password = $data['password'] ?? '';
        if (!is_string($password) || $password === '' || strlen($password) > 256) {
            reply(401, ['error'=>'Invalid sign-in']);
        }
        $db = connectDb($config);
        limitRate($db, $config['rate_key'], 'login:'.$ip, 6);
        $valid = password_verify($password, $config['owner_password_hash']);
        if (!$valid || !hash_equals(strtolower($config['owner_email']), $email)) {
            reply(401, ['error'=>'Invalid sign-in']);
        }
        if (!session_regenerate_id(true)) reply(503, ['error'=>'Sign-in is temporarily unavailable']);
        $_SESSION = ['owner'=>$email,'expires'=>time()+14400,
            'auth_version'=>hash('sha256', $config['owner_password_hash'])];
        session_write_close();
        reply(200, ['owner'=>true]);
    }
    if ($action === 'logout') {
        $_SESSION = [];
        session_destroy();
        setcookie('__Host-BlorenceLeads', '', [
            'expires'=>time()-3600,'path'=>'/','secure'=>true,'httponly'=>true,'samesite'=>'Strict',
        ]);
        reply(200, ['owner'=>false]);
    }
    if (!$owner) reply(401, ['error'=>'Sign-in required']);
    session_write_close();
    $db = connectDb($config);

    if ($action === 'list') {
        $rows = $db->query("SELECT id, CONCAT(DATE_FORMAT(created_at,'%Y-%m-%dT%H:%i:%s.%f'),'Z') AS created_at,
            lead_status,name,email,phone_number,help_needed,investment,brand_name,brand_description,brand_link,message
            FROM contact_enquiries ORDER BY created_at DESC,id DESC LIMIT 2001")->fetchAll();
        foreach ($rows as &$row) {
            $services = json_decode($row['help_needed'] ?? '', true);
            if (is_array($services) && array_is_list($services) && count(array_filter($services,'is_string')) === count($services)) {
                $row['help_needed'] = $services;
            }
        }
        unset($row);
        reply(200, ['rows'=>array_slice($rows,0,2000),'limited'=>count($rows)>2000]);
    }
    $data = body();
    $id = field($data, 'id', 36);
    $status = field($data, 'status', 20);
    if (!uuid($id) || !in_array($status, ['new','contacted','qualified','closed'], true)) {
        reply(422, ['error'=>'Invalid status update']);
    }
    $stmt = $db->prepare('UPDATE contact_enquiries SET lead_status=? WHERE id=?');
    $stmt->execute([$status,$id]);
    if (!$stmt->rowCount()) {
        $exists = $db->prepare('SELECT 1 FROM contact_enquiries WHERE id=?');
        $exists->execute([$id]);
        if (!$exists->fetchColumn()) reply(404, ['error'=>'Enquiry not found']);
    }
    reply(200, ['saved'=>true]);
} catch (Throwable $error) {
    error_log('Blorence leads API failed: '.get_class($error).' code '.$error->getCode());
    reply(503, ['error'=>'Leads service is temporarily unavailable']);
}
