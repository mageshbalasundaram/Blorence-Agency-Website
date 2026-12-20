<?php
declare(strict_types=1);

require __DIR__.'/../public/api/lead-notifier.php';

function expect(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}

$settings = ['lead_notifications' => [
    'enabled' => true,
    'api_key' => 're_dummy_only',
    'from' => 'alerts@example.com',
    'recipients' => ['first@example.com', 'FIRST@example.com', 'second@example.com'],
]];
$calls = 0;
$fake = function (string $key, array $payload, string $idempotencyKey) use (&$calls): bool {
    $calls++;
    expect($key === 're_dummy_only', 'Private credential not passed correctly');
    expect($idempotencyKey === 'blorence-lead/synthetic-id', 'Missing stable idempotency key');
    expect(array_keys($payload) === ['from', 'to', 'subject', 'text'], 'Unexpected payload data');
    expect($payload['to'] === ['first@example.com', 'second@example.com'], 'Wrong recipients');
    expect(str_contains($payload['text'], '/admin/leads'), 'Missing private dashboard link');
    return true;
};
expect(blorenceLeadNotification([], 'synthetic-id', true, $fake) === null, 'Disabled fallback changed');
expect(blorenceLeadNotification($settings, 'synthetic-id', false, $fake) === 'skipped', 'Duplicate not skipped');
expect($calls === 0, 'Unexpected provider call');
expect(blorenceLeadNotification($settings, 'synthetic-id', true, $fake) === 'accepted', 'Alert not sent');
expect($calls === 1, 'Unexpected provider call count');
expect(blorenceLeadNotification($settings, 'synthetic-id', true, fn() => false) === 'failed', 'Failure not contained');
expect(blorenceLeadNotification($settings, 'synthetic-id', true, fn() => throw new RuntimeException()) === 'failed', 'Exception not contained');
echo "Lead notification tests passed.\n";
