<?php
declare(strict_types=1);

function blorenceResend(string $apiKey, array $payload, string $idempotencyKey): bool {
    $request = curl_init('https://api.resend.com/emails');
    if ($request === false) return false;
    try {
        curl_setopt_array($request, [
            CURLOPT_POST => true,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT_MS => 1500,
            CURLOPT_TIMEOUT_MS => 3500,
            CURLOPT_HTTPHEADER => [
                'Authorization: Bearer '.$apiKey,
                'Content-Type: application/json',
                'Idempotency-Key: '.$idempotencyKey,
            ],
            CURLOPT_POSTFIELDS => json_encode($payload, JSON_THROW_ON_ERROR),
        ]);
        $response = curl_exec($request);
        $status = curl_getinfo($request, CURLINFO_RESPONSE_CODE);
        if (!is_string($response) || $status < 200 || $status >= 300) {
            error_log('Blorence lead notification: provider did not accept request (HTTP '.$status.').');
            return false;
        }
        $result = json_decode($response, true, 8, JSON_THROW_ON_ERROR);
        return is_array($result) && is_string($result['id'] ?? null) && $result['id'] !== '';
    } finally {
        curl_close($request);
    }
}

function blorenceLeadEmailBody(array $lead): string {
    $lines = ['A new contact enquiry was saved.', '',
        'Name: '.$lead['name'],
        'Email: '.$lead['email'],
        'Phone: '.($lead['phone'] !== '' ? $lead['phone'] : 'Not provided'),
        'Services: '.implode(', ', $lead['help']),
        'Budget: '.$lead['budget'],
    ];
    if ($lead['brand'] !== '') $lines[] = 'Brand: '.$lead['brand'];
    if ($lead['link'] !== '') $lines[] = 'Brand link: '.$lead['link'];
    if ($lead['description'] !== '') {
        array_push($lines, '', 'Brand description:', $lead['description']);
    }
    array_push($lines, '', 'Message:', $lead['message'], '',
        'Sign in to manage this enquiry: https://blorencedesign.com/admin/leads');
    return implode("\n", $lines);
}

/** null preserves the legacy browser fallback until server notifications are enabled. */
function blorenceLeadNotification(array $config, string $leadId, bool $isNew, array $lead, ?callable $send = null): ?string {
    try {
        $notification = $config['lead_notifications'] ?? [];
        $privateFile = $config['lead_notifications_private_file'] ?? '';
        if ($privateFile !== '' && is_file($privateFile)) {
            $notification = require $privateFile;
            if (!is_array($notification)) throw new RuntimeException('Invalid private notification file');
        }
        if (($notification['enabled'] ?? false) !== true) return null;
        if (!$isNew) return 'skipped';
        $key = $notification['api_key'] ?? '';
        $from = $notification['from'] ?? '';
        $to = $notification['recipients'] ?? [];
        if (!is_string($key) || !preg_match('/^re_[A-Za-z0-9_-]+$/D', $key)
            || !filter_var($from, FILTER_VALIDATE_EMAIL)
            || !is_array($to) || !array_is_list($to) || !$to || count($to) > 10) {
            throw new RuntimeException('Invalid lead notification configuration');
        }
        foreach ($to as $address) {
            if (!is_string($address) || !filter_var($address, FILTER_VALIDATE_EMAIL)) {
                throw new RuntimeException('Invalid lead alert recipient');
            }
        }
        // Use validated form fields as plain text; the sender, recipient and subject stay fixed.
        $payload = [
            'from' => $from,
            'to' => array_values(array_unique(array_map('strtolower', $to))),
            'subject' => 'New enquiry on Blorence Design',
            'text' => blorenceLeadEmailBody($lead),
        ];
        $send ??= 'blorenceResend';
        if ($send($key, $payload, 'blorence-lead/'.$leadId)) return 'accepted';
    } catch (Throwable $error) {
        // No credentials, form details, recipient addresses, or provider response body in logs.
        error_log('Blorence lead notification: request failed ('.get_class($error).').');
    }
    return 'failed';
}
