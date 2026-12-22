# Shubham Agarwal · AI PM portfolio

**Live:** https://shubhamagarwal-pm.pages.dev

A static portfolio with live AI demos, built for ₹0. The site follows the same PM process as each demo it hosts: problem → metrics → options (rules vs ML vs LLM) → eval plan → build → evals → decision log.

| | |
|---|---|
| Problem and metrics | [docs/PRD.md](docs/PRD.md) |
| 30-check eval plan and results | [docs/EVALS.md](docs/EVALS.md) |
| Decision log | [docs/DECISIONS.md](docs/DECISIONS.md) |
| Security | [SECURITY.md](SECURITY.md) |

## Stack (all free)
- **Astro + Tailwind:** static HTML with no JavaScript by default. The only script is the metric counters, under 1 KB.
- **Cloudflare Pages:** deploys on every push to `main`. Security headers live in `public/_headers`. Analytics is Cloudflare Web Analytics (no cookies).
- **GitHub Actions:** 26 code checks on every push (Lighthouse on mobile, links, HTML, sharing tags, headers, secrets, no email in the HTML).
- **Demos:** public Claude artifacts that run on the visitor's own Claude account, so there are no API keys, servers or bills. Each demo's code is in `demos/`.

## Edit the site
| To change | Edit |
|---|---|
| Copy, proof points, journey, links, writing posts | `src/data/site.ts` |
| Add a demo | a Markdown file in `src/content/demos/`; set `status: live` when it ships |
| Colours and fonts | `src/styles/global.css` (`@theme`) |
| Social preview image and icons | `scripts/make_images.py`, then commit `public/` |
| CV | add `public/cv.pdf` (no phone or email in it); the CV link appears automatically |

Sections render only when their data exists: no "coming soon" placeholders.

## Run it locally
```sh
npm ci
npm run dev     # http://localhost:4321
npm run build   # static site in dist/
npm run check   # 18 code checks + HTML validation on dist/
```
Node 22.12 or newer.

## Structure
```
src/
  data/site.ts            copy and links
  content/demos/*.md      one file per demo (status: draft | live)
  pages/                  index, how-i-built-this, privacy, 404, demos/[slug], try/[slug]
  components/             header, footer, proof counters, demo card, section heading
  styles/global.css       design tokens
public/_headers           security headers
demos/                    code, PRD, evals and tests for each demo
scripts/check.mjs         post-build code checks
docs/                     PRD, evals, decision log
```

Code: MIT. Words and images: © Shubham Agarwal.
