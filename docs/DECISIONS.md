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
- LinkedIn generator went live on 23 Dec 2026, after its public link and 30 of 30 eval cases.

## 1 Jan 2027: light theme and a toggle on every page

**Why an LLM and not a rule?**
Neither. The theme is a saved choice, or the visitor's system setting if they never chose.

**Failure types seen**
- The light theme's orange label on a selected story card scored 4.49:1 against the 4.5:1 minimum. The axe scan caught it; the selected background is now lighter.
- The extra styles pushed the LinkedIn page past the 100 KB budget (100.1 KB). The daily edition stops publishing if that check fails, so the budget stayed and bytes were cut:
  - Only Latin fonts now ship. 11 font declarations became 3; Cyrillic and Vietnamese were never used.
  - A single icon for the toggle.
  - No HTML comment in each page.
  - Result: 96.5 KB, against 96.0 KB before the theme.

**What the product does when unsure**
With no saved choice, the site follows the visitor's system setting and keeps following it if that changes. With JavaScript off it shows dark, the original design, and the toggle stays hidden.

**Decisions**
- Light palette: warm off-white with the same greys. The orange is darker in light mode (#c2410c), because #ff7a45 on white fails contrast.
- No flash on load: a 1-line inline script sets the theme before the page draws. It's allowed by its SHA-256 hash in the CSP, so there's still no `'unsafe-inline'`. Check P3 fails if the script changes and the hash doesn't.
- The toggle is in the shared header, so every page has it (check A3). The /try hop page has no header and just follows the system setting.
- Checked with axe in both themes on all 10 pages: 0 violations.
- Risk to watch: editions have grown from about 46 KB to 60 KB of content in a week. The LinkedIn page has about 3.5 KB of headroom left, whatever the theme.
