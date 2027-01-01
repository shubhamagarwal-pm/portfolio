# Site eval plan: 30 checks

A golden set is a fixed list of checks with known right answers, rerun after every change. Code checks cover anything with a clear right answer. Judged checks cover subjective qualities, and a person checks the judge.

**Pass bar:** all 26 code checks pass, and 4 of 5 people pass the 30-second test.

## Code checks (26): run in GitHub Actions on every push

| ID | Check | Where | Threshold | Local run, 22 Dec 2026 |
|---|---|---|---|---|
| C1 | 404 page exists | `scripts/check.mjs` | present | Pass |
| C2 | Sitemap and robots.txt present | `scripts/check.mjs` | present | Pass |
| C3 | Internal links and #anchors resolve | `scripts/check.mjs` | 0 broken | Pass |
| C4 | Valid HTML | `html-validate` | 0 errors | Pass |
| S1 | Every page has title, description, canonical, OG tags, `lang` | `scripts/check.mjs` | all pages | Pass |
| S2 | Social image 1200×630 and favicon set present | `scripts/check.mjs` | exact size | Pass |
| S3 | Exactly one `<h1>` per page | `scripts/check.mjs` | 1 | Pass |
| A1 | Images have alt, width and height | `scripts/check.mjs` | all | Pass |
| A2 | Every link has an accessible name | `scripts/check.mjs` | all | Pass |
| A3 | Skip link and light/dark toggle on every page | `scripts/check.mjs` | all | Pass |
| A4 | Reduced-motion styles present | `scripts/check.mjs` | present | Pass |
| P1 | No email address in any built file | `scripts/check.mjs` | 0 | Pass |
| P2 | No secrets in the build | `scripts/check.mjs` | 0 | Pass |
| P3 | No unhashed inline or third-party scripts (except Cloudflare analytics); the one inline script must match its CSP hash | `scripts/check.mjs` | 0 | Pass |
| P4 | Security headers configured (CSP, HSTS, XFO, nosniff, Referrer, Permissions) | `scripts/check.mjs` | all 6 | Pass |
| P5 | CSP blocks inline scripts and framing | `scripts/check.mjs` | no `'unsafe-inline'` in `script-src` | Pass |
| P6 | External links use `rel="noopener"` | `scripts/check.mjs` | all | Pass |
| P7 | No secrets in the git history | gitleaks action | 0 | Runs in CI |
| F1 | Each page ≤ 100 KB of HTML + CSS + JS (fonts excluded) | `scripts/check.mjs` | ≤ 100 KB | Pass |
| F2 | JavaScript on each page ≤ 60 KB | `scripts/check.mjs` | ≤ 60 KB per page (was 60 KB across the whole site; changed when a third demo arrived, because a visitor only loads one page; each page still ≤ 100 KB in total) | Pass |
| L1 | Lighthouse performance, mobile | Lighthouse CI | ≥ 95 | 99–100 |
| L2 | Lighthouse accessibility, mobile | Lighthouse CI | ≥ 95 | 100 |
| L3 | Lighthouse best practices, mobile | Lighthouse CI | ≥ 95 | 100 |
| L4 | Lighthouse SEO, mobile | Lighthouse CI | ≥ 95 | 100 |
| L5 | Largest Contentful Paint, mobile | Lighthouse CI | < 2.0 s | about 0.6 s |
| L6 | Cumulative Layout Shift | Lighthouse CI | < 0.1 | 0 |

Lighthouse runs 3 times on each of the home, "How I built this" and privacy pages, and asserts on every run.

## Judged checks (4)

| ID | Check | Judge | Pass | Status |
|---|---|---|---|---|
| J1 | Hero screenshot: "What does this person do? What's the best proof point?" | LLM, in a fresh chat that hasn't seen the build | Names AI PM + e-commerce and a proof metric | Pending, at launch |
| J2 | 30-second test | 5 people from the MDI and PM network | 4 of 5 get the positioning and a proof point right | Pending, at launch |
| J3 | "Does this look like a template?" | 2 people with a design eye | Both say no | Pending |
| J4 | Real-phone check | Me, on Android Chrome and a friend's iPhone | No layout, tap-target or text-size issues | Pending |

J1 is a cheap first filter. J2 is the real test, because the LLM judge is only trusted as far as it agrees with people.

## Launch checklist (one-off, after the first deploy)
- [x] securityheaders.com grades the live site A: **A+** on 22 Dec 2026, all 6 headers present, and a wrong address returns a real 404
- [x] Live pages checked from a fresh browser: home, How I built this and the CV (no phone or email) load
- [ ] Every link clicked by hand in a private window, including the 3 LinkedIn posts
- [ ] The social preview renders in LinkedIn's Post Inspector and in WhatsApp
- [ ] Cloudflare Web Analytics is on and counting
