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

## Public Markdown negotiation
The build now converts the same 52 server-rendered public pages to Markdown
using a build-only HTML converter. Only requests explicitly offering
`text/markdown` on a canonical public GET/HEAD URL are considered; HTML
wins equal preference and wildcard requests stay HTML. Links remain absolute
and the normal HTML, asset URLs, conversion tracking, sitemap and existing
robots policy are unchanged. Private/admin/API/retired paths have no Markdown
representation. A generated allowlist prevents arbitrary filesystem lookup.
Internal Markdown filenames are blocked from direct public access.

Both representations vary by Accept; the negotiated handler returns
`Cache-Control: private, no-store, max-age=0` and tells LiteSpeed not to
cache the variant. Hostinger HTML is normally dynamic; verify alternating
anonymous HTML/Markdown GETs on the live canonical URL and inspect CDN
headers before calling the feature live. A browser with no Markdown preference
must always receive its original HTML. No CDN/DNS change is needed.
