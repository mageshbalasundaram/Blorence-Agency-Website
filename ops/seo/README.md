# Hostinger technical SEO deployment
The existing GitHub Actions workflow builds and FTP-syncs `dist/`.
Route-specific HTML files are built in `dist/_route-pages/` and share the
same React JS/CSS bundle; route metadata and sitemap have one source of truth.
The visible interaction and enquiry implementation are unchanged.

The root `.htaccess` is intentionally not FTP-managed. During initial
activation, first ensure the entire GitHub deploy completes and that
`_route-pages/contact.html` exists on Hostinger. Back up the current live
.htaccess and apply the versioned template `hostinger.htaccess` to the root
only, not any existing nested files. Ensure the copy matches the actual host
configuration. This avoids breaking routes while the first FTP upload runs.
The template was based on the prior live root rewrite rules observed on
2026-12-23. It keeps existing asset/API and separate nested project paths,
uses 301 redirects on GET/HEAD only, serves unique route documents, and
returns an actual 404 for unknown URLs. It does not change hosting credentials
or the contact/lead API.

After applying, verify home and all sitemap URLs with a plain HTTP client:
status 200, one title/description/canonical and parseable JSON-LD. Verify
www and old route 301 redirects preserve a harmless query, /admin/leads
noindex, unknown path status 404, and the API/child project baseline. Check the
rendered contact form and navigation without submitting real or synthetic
production enquiries unless separately authorized. Restore the backed-up
.htaccess immediately if any unexpected 5xx or broken route occurs, then
diagnose while public URLs continue working.
