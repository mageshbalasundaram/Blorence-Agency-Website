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
$lead = [
    'name' => 'QA TEST — Lead email details', 'email' => 'test@example.com',
    'phone' => '0000000000', 'help' => ['Website', 'Branding'], 'budget' => 'INR 10K - 50K',
    'brand' => 'QA brand', 'description' => "Example description\nSecond line",
    'link' => 'https://example.com', 'message' => "Test enquiry\nNo customer data",
];
$emptyOptionals = blorenceLeadEmailBody(array_replace($lead, ['brand'=>'','description'=>'','link'=>'']));
expect(!str_contains($emptyOptionals, 'Brand:'), 'Empty optional brand must be omitted');
expect(!str_contains($emptyOptionals, 'Brand link:'), 'Empty optional brand link must be omitted');
expect(!str_contains($emptyOptionals, 'Brand description:'), 'Empty optional brand description must be omitted');
$international = blorenceLeadEmailBody(array_replace($lead, [
    'phone'=>'+447700900123', 'budget'=>'Not sure / discuss in another currency',
]));
expect(str_contains($international, 'Phone: +447700900123'), 'International phone not preserved');
expect(str_contains($international, 'Budget: Not sure / discuss in another currency'), 'International budget not preserved');
expect(str_contains(blorenceLeadEmailBody(array_replace($lead, ['phone'=>''])), 'Phone: Not provided'), 'Optional phone not indicated');
$calls = 0;
$fake = function (string $key, array $payload, string $idempotencyKey) use (&$calls): bool {
    $calls++;
    expect($key === 're_dummy_only', 'Private credential not passed correctly');
    expect($idempotencyKey === 'blorence-lead/synthetic-id', 'Missing stable idempotency key');
    expect(array_keys($payload) === ['from', 'to', 'subject', 'text'], 'Unexpected payload data');
    expect($payload['to'] === ['first@example.com', 'second@example.com'], 'Wrong recipients');
    expect(str_contains($payload['text'], '/admin/leads'), 'Missing private dashboard link');
    foreach (['Name: QA TEST — Lead email details', 'Email: test@example.com',
        'Phone: 0000000000', 'Services: Website, Branding', 'Budget: INR 10K - 50K',
        'Brand: QA brand', 'Brand link: https://example.com',
        "Brand description:\nExample description\nSecond line", "Message:\nTest enquiry\nNo customer data"] as $value) {
        expect(str_contains($payload['text'], $value), 'Missing or malformed lead detail');
    }
    expect($payload['subject'] === 'New enquiry on Blorence Design', 'User fields must not affect headers');
    return true;
};
expect(blorenceLeadNotification([], 'synthetic-id', true, $lead, $fake) === null, 'Disabled fallback changed');
expect(blorenceLeadNotification($settings, 'synthetic-id', false, $lead, $fake) === 'skipped', 'Duplicate not skipped');
expect($calls === 0, 'Unexpected provider call');
expect(blorenceLeadNotification($settings, 'synthetic-id', true, $lead, $fake) === 'accepted', 'Alert not sent');
expect($calls === 1, 'Unexpected provider call count');
expect(blorenceLeadNotification($settings, 'synthetic-id', true, $lead, fn() => false) === 'failed', 'Failure not contained');
expect(blorenceLeadNotification($settings, 'synthetic-id', true, $lead, fn() => throw new RuntimeException()) === 'failed', 'Exception not contained');
echo "Lead notification tests passed.\n";
