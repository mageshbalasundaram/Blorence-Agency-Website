# Hostinger MySQL contact enquiries (staged, not a live cutover)

The build still uses the existing Supabase form and owner dashboard unless the
GitHub Actions repository variable VITE_LEADS_BACKEND is explicitly set to mysql.
Do not set it or deploy a cutover build until the checks below pass. EmailJS is
unchanged and is called only after storage reports success.

## Prepare a private staging setup

- Confirm PHP 8.2 or newer and PDO MySQL are available. Provision a dedicated
  database on the same hosting account. Use utf8mb4 and apply ops/mysql/schema.sql.
  Use a dedicated runtime DB account scoped to this database (SELECT, INSERT,
  UPDATE, and DELETE for the rate-limit table only where hPanel supports it).
  Keep DB access local to the host; never expose the DB to the public internet.
- Put config.example.php's real counterpart at blorence-leads-config.php in the
  domain directory **above public_html**, not in a web-accessible directory or in
  GitHub. Restrict reading to the hosting account and PHP worker. Supply DB
  credentials, a separate random rate key, the exact HTTPS canonical origin, and
  the approved owner's email and PHP password hash; never transmit passwords
  through chat or place them in workflow output. The owner chooses a long unique
  password privately; use PHP password_hash and store only the resulting hash.
  PHP sessions use a secure, HTTP-only, same-site cookie and expire after 4 hours.
  Rotating the password hash revokes existing sessions. Password recovery is
  initially through the hosting administrator, not through a public signup/reset.
- Verify /api/leads.php executes as PHP, that the private config is not in the web
  root, and that the build is served at its canonical scheme and host (redirect
  www to the canonical host if needed rather than enabling cross-origin access).
- In an isolated staging instance with its own dummy records and owner credentials,
  set accept_submissions=true and build with VITE_LEADS_BACKEND=mysql. Use the
  actual contact and dashboard pages: verify one submission is saved; repeat the
  same submission ID and confirm no duplicate; verify list and status reject
  signed-out requests, login rejects other accounts, the owner can sign in and
  update status, logout invalidates access, and CSV export works. Do not send
  synthetic notifications from staging. Test DB downtime with a staging-only
  configuration and verify the form preserves input and shows the email fallback.

## Historical data and production cutover

1. Privately export the original Supabase contact_enquiries table with all rows
   (including UUID, timezone-bearing created_at and lead_status; no dashboard CSV).
   Record the live source count and retain a secured backup. Do not put the
   export, credentials, password hash or production config in GitHub.
2. Before cutover keep Supabase serving production. Pause dashboard status
   edits for the import window, or verify statuses against a fresh export
   before switching. From outside public_html run:
   php ops/mysql/import.php /private/path/blorence-leads-config.php /private/path/enquiries.csv
   The import is transactional, checks every source ID, retains timestamps and
   statuses, and can be repeated to pick up new IDs. It deliberately does not
   overwrite existing records. Compare source IDs/count against the copy and
   verify representative UTC dates, statuses, and multiline/Unicode fields using
   authorized dashboard access. Remove temporary private copies after retaining
   the secured backup according to the site's data retention requirements.
3. Only after staging passes, enable production submissions and switch the build
   flag for deployment. Test one labeled enquiry end to end on the actual
   production form in an approved test window, verify the new row and owner-only
   access; confirm the rollback build is available. Re-export and repeat the
   import after rollout to reconcile any old cached form sessions that still
   submitted to Supabase. Keep the source database and backups intact until the
   transition is verified. Avoid disabling legacy writes before cached clients
   have aged out; check and reconcile again before retiring them.
4. If rollback is needed after there have been live MySQL submissions, first
   preserve those records and reconcile both stores by UUID before retiring either
   store. Do not drop or truncate tables. Restore the original frontend build
   flag and redeploy; verify the Supabase form and its owner dashboard.

The draft's GitHub Actions workflow can run its PHP/MySQL integration test
against an isolated, synthetic database. Passing CI is not a substitute for the
Hostinger staging and production checks above.

## Optional server-side alerts (Resend)

1. Verify a dedicated sending subdomain in Resend (for example,
   `alerts.blorencedesign.com`). Add only the DNS entries generated for that
   subdomain; do not replace the main domain's mail or web records.
2. Verify PHP's cURL extension is available. Create `blorence-lead-notifications.php`
   next to the existing private config, outside `public_html`. Return the same
   array as `lead_notifications` in the example, with a sending-only key scoped
   to the verified domain, the approved sender and fixed internal recipients.
   Keep it disabled until the matching frontend and backend are deployed, and
   avoid reopening or changing the DB credentials during mail setup.
3. Enable it and run one approved, labeled synthetic form submission. Check
   both the dashboard record and delivery to each configured inbox. Do not use
   real customer data for testing. Verify the same request ID does not send twice.
   Already-open tabs running the older frontend can still attempt EmailJS;
   retire the old template once the replacement is verified and migration of
   those tabs is no longer needed.
4. Only fresh MySQL inserts trigger server alerts. Legacy EmailJS still runs
   when server alerts are disabled and on the old Supabase path. Provider errors
   leave the lead saved and are logged without contact data. Failed sends are not
   queued for automatic retry; the dashboard remains the record of all leads.
   The plain-text alert includes submitted contact information, requested services,
   budget, optional brand details and the message. Keep the configured recipient
   private and approved. IP addresses, database IDs and security data are omitted.
