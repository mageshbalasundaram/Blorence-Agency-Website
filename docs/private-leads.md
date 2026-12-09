# Private leads dashboard

The dashboard is at `/admin/leads`. It lets an authorized owner view, search, classify, and export enquiries from the existing Supabase database. The most recent 2,000 enquiries can be viewed or exported here; use Supabase Table Editor for a larger historical export. No lead data is included in the site build.

## Before production deployment

1. In Supabase, confirm the existing `public.contact_enquiries` table has the form fields plus `id` and `created_at`. Confirm the existing policy accepts anonymous form inserts with row-level security enabled. Save a recovery export if schema or policy changes are needed.
2. Apply the included migration to that project. This adds the lead status column and locks database reads to authorized dashboard users. It does not provision accounts or change existing form insert grants or policies.
3. Provision the owner's email/password in Supabase Authentication using the project's authorized account setup. Allow the exact /admin/leads URL in Supabase Authentication before issuing a sign-in link. After verifying the intended user, set the boolean `blorence_leads_admin` to true in that user's **app metadata**, not user metadata. Do not put credentials or user details in the repository. For an existing user, sign out and back in to refresh the claim.
4. Test signed-out and unprivileged sessions (no lead reads and no status changes), the normal form insert, and an approved owner session (list, filter, status update, CSV). Verify one labelled test enquiry appears in the database and confirm alerts at the configured recipient inboxes. Dashboard access and mail routing are separate; receiving notifications does not grant database access.
