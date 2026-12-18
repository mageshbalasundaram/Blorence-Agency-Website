<?php
declare(strict_types=1);
// Keep the source CSV and this tool outside the public web directory.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
if ($argc !== 3) {
    fwrite(STDERR, "Usage: php import.php /private/config.php /private/leads.csv\n");
    exit(2);
}
$handle = null;
$db = null;
try {
    $config = require $argv[1];
    $handle = fopen($argv[2], 'rb');
    if (!$handle) throw new RuntimeException('Cannot open export');
    $columns = ['id','created_at','lead_status','name','email','phone_number','help_needed',
        'investment','brand_name','brand_description','brand_link','message'];
    $headers = fgetcsv($handle, 0, ',', '"', '');
    if ($headers === false) throw new RuntimeException('Missing CSV header');
    $headers[0] = preg_replace('/^\xEF\xBB\xBF/', '', $headers[0]);
    if (count(array_unique($headers)) !== count($headers) || array_diff($columns, $headers)) {
        throw new RuntimeException('CSV does not contain the expected source columns');
    }
    $db = new PDO($config['dsn'], $config['db_user'], $config['db_password'], [
        PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES=>false,
    ]);
    $db->exec("SET time_zone = '+00:00'");
    $write = $db->prepare('INSERT INTO contact_enquiries ('.implode(',', $columns).')
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id');
    $check = $db->prepare('SELECT 1 FROM contact_enquiries WHERE id=?');
    $db->beginTransaction();
    $seen = [];
    $inserted = 0;
    while (($cells = fgetcsv($handle, 0, ',', '"', '')) !== false) {
        if (count($cells) !== count($headers)) throw new RuntimeException('Incorrect number of fields');
        $row = array_combine($headers, $cells);
        $id = strtolower($row['id']);
        if (isset($seen[$id]) || !preg_match('/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/D', $id)) {
            throw new RuntimeException('Invalid or repeated source ID');
        }
        $status = $row['lead_status'];
        if (!in_array($status, ['new','contacted','qualified','closed'], true)) {
            throw new RuntimeException('Invalid source status');
        }
        if (!preg_match('/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}(?::?\d{2})?)$/D', $row['created_at'])) {
            throw new RuntimeException('Source timestamps must include a timezone');
        }
        $time = new DateTimeImmutable($row['created_at']);
        $dateErrors = DateTimeImmutable::getLastErrors();
        if ($dateErrors && ($dateErrors['warning_count'] || $dateErrors['error_count'])) {
            throw new RuntimeException('Invalid source timestamp');
        }
        $row['id'] = $id;
        $row['created_at'] = $time->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s.u');
        $write->execute(array_map(static fn(string $column): string => $row[$column], $columns));
        $inserted += $write->rowCount();
        $check->execute([$id]);
        if (!$check->fetchColumn()) throw new RuntimeException('Could not verify source ID was copied');
        $check->closeCursor();
        $seen[$id] = true;
    }
    if (!feof($handle)) throw new RuntimeException('Incomplete source read');
    $db->commit();
    printf("Source IDs verified: %d; newly inserted: %d\n", count($seen), $inserted);
} catch (Throwable $error) {
    if ($db && $db->inTransaction()) $db->rollBack();
    fwrite(STDERR, 'Import rolled back. Check the CSV format and database configuration. Error type: '.get_class($error)."\n");
    exit(1);
} finally {
    if (is_resource($handle)) fclose($handle);
}
