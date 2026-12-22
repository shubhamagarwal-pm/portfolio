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

## 22 Dec 2026: writing section v2 and walkthrough form

**Why an LLM and not a rule?**
Neither: sorting posts by date or by impressions is a plain rule, done with a few lines of script.

**Failure types seen**
- The iframe used `width="100%"`, which isn't valid HTML. html-validate caught it in a test build that had a form link filled in, before it ever shipped. Width now comes from CSS.

**What the product does when unsure**
- The Latest / Most popular tabs appear only when the script runs. Without JavaScript, the posts show in Latest order.
- The walkthrough button points to LinkedIn until the Tally link exists.

**Decisions**
- **No live fetch from LinkedIn.** Reading a member's posts needs LinkedIn's restricted `r_member_social` permission, given only to approved partners. Post impressions are visible only to the author. Scraping breaks LinkedIn's terms and would need my login cookie, which is a secret. So stats are copied by hand with an "as of" date, and the tabs sort that data.
- **Post images** are my own post graphics, cropped from LinkedIn and served as WebP. The Spider-Man post gets a text cover instead: its image is a brand's campaign photo of a Marvel character, not mine to republish.
- **The form** is Tally (free: self email notifications and a reCAPTCHA block), embedded as a plain iframe with no Tally script, on a noindex `/walkthrough` page.

**Update, same day (after review):** the post images and the Latest / Most popular tabs are removed. Shubham reviewed them live: with only 3 posts and no live data, the tabs added little and the images made the section look busy. The cards are back to text, keeping the impressions, reactions and comments with an "as of" date. The walkthrough form is now live (Tally link set).

## 22 Dec 2026: demos live in this repo

- Demo code moves from one repo per demo to `demos/<name>/` here: one place to read, one CI run. Supersedes "each demo has its own repo".
- LinkedIn generator added as `status: draft`. It stays off the site until its public link and its 16 Claude eval cases are done.
