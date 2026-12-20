<?php
// Example only. Copy and configure OUTSIDE public_html; never commit the real file.
return [
    'dsn' => 'mysql:host=localhost;dbname=DATABASE;charset=utf8mb4',
    'db_user' => 'DATABASE_USER',
    'db_password' => '',
    'owner_email' => '', // Only the approved Leads dashboard account.
    'owner_password_hash' => '', // PHP password_hash() output, not a plaintext password.
    'rate_key' => '', // 32 random bytes, encoded as 64 hex characters.
    'origin' => 'https://blorencedesign.com',
    'accept_submissions' => false,
    'lead_notifications' => [
        'enabled' => false,
        'api_key' => '', // Sending-only key scoped to the verified Resend subdomain.
        'from' => '',
        'recipients' => [], // Approved, fixed internal mailboxes only.
    ],
];
