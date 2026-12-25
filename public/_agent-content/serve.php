<?php
// Internal implementation for the build-generated, public-page-only Markdown
// representation. There is no private content lookup and no network access.
function blorence_markdown_preferred(string $header): bool {
    $markdown = -1.0;
    $html = -1.0;
    foreach (explode(',', $header) as $entry) {
        $parts = array_map('trim', explode(';', $entry));
        $media = strtolower(array_shift($parts));
        $q = 1.0;
        foreach ($parts as $part) {
            if (preg_match('/^q\s*=\s*(.*)$/i', $part, $match)) {
                $q = preg_match('/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/', $match[1]) ? (float) $match[1] : 0.0;
                break;
            }
        }
        if ($media === 'text/markdown') $markdown = max($markdown, $q);
        if ($media === 'text/html' || $media === 'application/xhtml+xml') $html = max($html, $q);
    }
    // Explicit opt-in, and prefer HTML on ties to avoid surprising browsers.
    return $markdown > 0 && $markdown > $html;
}

header('Vary: Accept', false);
header('Cache-Control: private, no-store, max-age=0');
header('X-LiteSpeed-Cache-Control: no-cache');
$method = $_SERVER['REQUEST_METHOD'] ?? '';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
$path = is_string($path) ? rawurldecode($path) : '';
$mapFile = __DIR__ . '/routes.json';
$routes = is_file($mapFile) ? json_decode(file_get_contents($mapFile), true) : null;
$route = is_array($routes) ? ($routes[$path] ?? null) : null;

if (!in_array($method, ['GET','HEAD'], true) || !is_array($route)) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    if ($method !== 'HEAD') echo "Not found\n";
    return;
}

$markdown = blorence_markdown_preferred($_SERVER['HTTP_ACCEPT'] ?? '');
$mdFile = __DIR__ . '/' . $route['markdown'];
$markdown = $markdown && is_file($mdFile);
// Files are named solely by the build-generated allowlist; requests cannot
// specify a filesystem path. A missing Markdown file falls back to HTML.
$file = $markdown ? $mdFile : dirname(__DIR__) . '/' . $route['html'];
if (!is_file($file)) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    if ($method !== 'HEAD') echo "Not found\n";
    return;
}
header('Content-Type: ' . ($markdown ? 'text/markdown' : 'text/html') . '; charset=utf-8');
if ($markdown) {
    header('Content-Signal: search=yes, ai-input=yes, ai-train=no');
    header('Link: <' . $route['canonical'] . '>; rel=canonical', false);
}
if ($method !== 'HEAD') readfile($file);
