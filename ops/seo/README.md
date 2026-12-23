# Hostinger technical SEO deployment
The existing GitHub Actions workflow builds and FTP-syncs `dist/`.
Route-specific HTML files are built in `dist/_route-pages/` and share the
same React JS/CSS bundle; route metadata and sitemap have one source of truth.
The visible interaction and enquiry implementation are unchanged.

The initial deployment staged all route HTML files before enabling the new
rewrite rules. The exact reviewed root config is now in `public/.htaccess`
and Vite copies it to `dist/.htaccess` for the same existing FTP workflow.
The versioned reference `hostinger.htaccess` matches the activation snapshot;
the original live nine-line config is preserved in
`hostinger-before-20261223.htaccess` for an explicit content rollback, not
deletion. Never simply remove the deployed .htaccess to roll back: the
original React fallback and contact canonical rule must remain present.

The FTP workflow retains dangerous-clean-slate: false and differential state
tracking; only the root .htaccess changes, not nested project rules or files.
The new config keeps existing asset/API and separate nested project paths,
uses 301 redirects on GET/HEAD only, serves unique route documents, and
returns an actual 404 for unknown URLs. It does not change hosting credentials
or the contact/lead API.

After applying, verify home and all sitemap URLs with a plain HTTP client:
status 200, one title/description/canonical and parseable JSON-LD. Verify
www and old route 301 redirects preserve a harmless query, /admin/leads
noindex, unknown path status 404, and the API/child project baseline. Check the
rendered contact form and navigation without submitting real or synthetic
production enquiries unless separately authorized. Restore the original content from `hostinger-before-20261223.htaccess` in
public/.htaccess (and redeploy) immediately if any unexpected 5xx or broken route occurs, then
diagnose while public URLs continue working.
