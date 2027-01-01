# Security

## Principles
- **Zero secrets.** No API keys, tokens or passwords anywhere in this repo. Demos run on the visitor's own Claude account, so there is no key to leak. `scripts/check.mjs` scans the build and gitleaks scans the git history on every push.
- **No personal contact details in the open.** No email address or phone number on the site or the web CV; contact goes through a form. A build check fails if an email address appears.
- **Collect the minimum.** The walkthrough form asks for name, email and company only. The site sets no cookies; analytics is cookieless (Cloudflare Web Analytics).

## Headers (`public/_headers`, applied by Cloudflare Pages)
- `Content-Security-Policy`: `default-src 'self'`. Scripts come only from this site and Cloudflare's analytics beacon. One inline script is allowed, by its exact SHA-256 hash: the 1-line theme setter in `src/layouts/Base.astro`, which picks light or dark before the page draws. Any other inline script, or any change to that one, is blocked by the browser and fails check P3. Fonts and images come from this site. Framing is allowed only for the Tally form and blocked for everything else (`frame-ancestors 'none'`).
- `Strict-Transport-Security` (1 year), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, location and others off), `Cross-Origin-Opener-Policy: same-origin`.
- Inline styles are allowed (`style-src 'unsafe-inline'`) because the CSS is inlined for speed. Styles can't run code.

## Third parties
Only Cloudflare (hosting, analytics) and Tally (form). No Google Fonts, no tag managers, no embeds.

## Demos (each demo folder has its own SECURITY.md)
- Uploads (CSV/XLSX only, with size and row caps) and search results are untrusted. Demos never follow instructions found inside them.
- Model output is validated against a schema and rendered as escaped text, never as raw HTML.
- Exports neutralise spreadsheet formula injection.
- A person approves anything that touches price, money or customers.

## Known build-time advisories
`npm audit` reports moderate advisories in `svgo` → `css-select`, which Astro uses only while building. Nothing from them ships to visitors, because the output is static files. Re-checked on each dependency update.

## Reporting
Found something? Use the "Request a walkthrough" form on the site, or open a GitHub issue without sensitive details.
