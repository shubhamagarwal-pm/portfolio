# Decision log

Each session adds one entry. Every entry has the same three headings, plus the decisions taken.

## 22 Dec 2026: portfolio site v1

**Why an LLM and not a rule?**
Neither: the site uses no AI at runtime. The content is fixed and every answer is known, so plain code is right. A chatbot was rejected because it could invent a metric about me, the worst failure a CV site can have.

**Failure types seen**
- A local registry hiccup (missing `@shikijs/themes` 4.8.2 tarball). Pinned shiki to 4.8.1 with `overrides`.
- A 1-second meta refresh on the `/try` hop page failed the HTML accessibility check, because timed refreshes are an accessibility problem. Replaced it with a small script that forwards once the page has loaded, plus an instant `<noscript>` refresh.
- On phones, headings broke "e-commerce" at the hyphen. Kept the word on one line.

**What the product does when unsure**
There's no model to be unsure. The equivalent rule: a section renders only when its data exists. No demo is live, so no demo card shows; posts without a title don't show; no form link means no contact button. Nothing says "coming soon".

**Decisions**
- Static Astro + Tailwind over Next.js: no JavaScript by default, and each demo is one Markdown file.
- Cloudflare Pages over GitHub Pages: only Pages can set the CSP and HSTS headers. Over Vercel Hobby: the account already existed and analytics is built in.
- Subdomain `shubhamagarwal-pm.pages.dev` (`shubhamagarwal.pages.dev` is taken), matching the GitHub handle.
- Look: Direction C, which is Direction A's layout, Geist type and wording in Direction B's warm black and orange.
- Fonts self-hosted, CSS inlined, scripts never inlined: fast first paint, plus a CSP with no `'unsafe-inline'` scripts.
- The site goes on the CV only once the price-parity demo is live.
- Proof metrics and journey copy match the product CV exactly, in rupees (cancellations, new category journey, cart A/B test, voucher migration). A hiring manager who compares the CV with the site sees the same numbers.
- The web CV is the product CV with the phone number and email removed from the PDF itself (not covered over) and the metadata cleaned; LinkedIn is the contact route until the walkthrough form exists.
- Build order: site → price-parity copilot → LinkedIn generator (reusing the existing prompts, feeds and voice samples) → book recommender.
