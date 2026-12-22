# Portfolio site: 1-page PRD

**Owner:** Shubham Agarwal · **Status:** v1 live at https://shubhamagarwal-pm.pages.dev (22 Dec 2026) · **Updated:** 22 Dec 2026

## Problem
- **User:** a hiring manager or recruiter for a PM role (Indian consumer and e-commerce, remote AI startups, FAANG). They arrive from my CV, LinkedIn or a referral message, often on a phone, and spend about 30 seconds.
- **Job to be done:** decide quickly whether this career switcher can do PM work, and whether his AI skills are real or just a buzzword.
- **Pain:** my CV reads as "campaign ops", not "product". Claims like €290K a month can't be checked, and nothing I've made shows how I think about product.
- **Today:** a CV and LinkedIn only. Result: 2 years of applications, zero PM shortlists.
- **Honest scope:** the site wins over people who already clicked; it doesn't bring new visitors. Referrals and CV keywords still drive shortlists. The site's job is to make the CV link and referral messages work better.

## Metrics
| Type | Metric | Target |
|---|---|---|
| Outcome (lagging) | PM interview invites per month | Baseline 0. Track monthly. |
| Primary (leading) | Demo reach rate: visits that open a case study or click "Try it", divided by all visits | ≥ 25% |
| Pre-launch test | 30-second test: 5 people see the home page for 30 s, then say what I do, name my best proof point, and say whether they'd open a demo | 4 of 5 get the positioning and a proof point right |
| Guardrail: quality | Lighthouse on mobile, all 4 categories | ≥ 95 |
| Guardrail: speed | Largest Contentful Paint on mobile | < 2.0 s |
| Guardrail: safety | Secrets in the repo; email addresses in the HTML; security headers | 0; 0; grade A |
| Guardrail: cost | Monthly spend | ₹0 |

Traffic will be small (tens to low hundreds of visits a month), so treat these numbers as a direction, not proof. "Try it" clicks go through a `/try/<demo>` page because Cloudflare Web Analytics counts page views, not clicks.

## Options: rules vs ML vs LLM
- **Chosen: no AI at runtime.** The content is fixed and every answer is known, so plain code is right.
- **Rejected: an "Ask my portfolio" chatbot.** It would add delay and need an API key or a bill. It could also invent a metric about me, the worst failure for a CV site. Recruiters skim; they don't chat.
- **Where AI belongs:** inside the demos (messy text, matching, classification, drafting) and in building the site.

## v1 scope
- **Home page, one scroll:** positioning → 4 proof metrics with animated counters → live demos → journey → writing → contact.
- **Only what is live renders.** A demo appears when its Markdown file says `status: live`. Writing posts appear once they have a title. The contact button appears once the form or LinkedIn link exists. The CV link appears once `public/cv.pdf` exists.
- **Pages:** "How I built this" (this PRD in short, architecture, costs, security, checks, decisions), Privacy, a 404 page, and a case-study page per live demo.
- **Polish:** custom social preview image, favicon set, sitemap, robots.txt, short URLs.

**Out of scope for v1:** a custom domain (it costs money), a blog engine, a chatbot, a light theme.

## Risks
| Risk | Mitigation |
|---|---|
| Site shared before any demo is live | It goes on the CV only once the price-parity demo is live |
| Cloudflare retires Pages and the URL changes | Low risk. Moving to Workers is a config change; the URL change would need a CV update |
| Email or phone number scraped | None on the site or the web CV; a build check fails if an email appears |
| Third-party scripts weaken security | Strict CSP. Only Cloudflare's analytics beacon is allowed |

## Launch criteria
All 26 code checks pass in CI, 4 of 5 people pass the 30-second test, securityheaders.com grades the live site A, and every link is checked in a private window. See [EVALS.md](EVALS.md).
