# Decision log

## 29 Dec 2026: v1, rules only

**Why an LLM and not a rule?**
Not yet. Everything in v1 has a right answer or a simple score. Free-text requests are the first job a rule can't do, and they come in v2, measured against this version.

**Failure types seen**
- Checking titles live against Open Library fails on well-known books. "The Psychology of Money" by Morgan Housel returned only an Urdu PDF record; the main record has the wrong title. The White Tiger has several records.
- Price search in India: one search for Shoe Dog mixed combos, translations, a young readers' edition and used copies.
- The first page draft would have used the wrong reader if someone switched source and then pressed Swap on the old plan. Fixed before release.

**What the product does when unsure**
- Says so: a missing author, a type that ran out, an unreadable file.
- Gives no "because you liked" reason unless a 4 or 5 star rating supports it.

**Decisions**
- **From "recommend a book" to "plan my year"** (Shubham's whiteboard, 29 Dec). A plan with a goal is easier to judge than a single pick.
- **A fixed list of 178 books** instead of any title. Invented titles become impossible by design; the cost is coverage.
- **No login.** The plan is saved in the browser. A signup would lose visitors, and there would be personal data to protect.
- **No prices.** Store links open a search, where the price is current.
- **0 stars means not rated.** Goodreads writes 0 for unrated books; reading it as a bad score would punish them.
- **The site's JavaScript limit went from 20 KB to 35 KB** for this page's planner. The 100 KB limit per page is unchanged.
