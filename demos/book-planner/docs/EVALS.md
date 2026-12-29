# Eval sheet: 30 cases

Cases were written before the planner. The same author (Claude) wrote both, so they aren't independent. Next honest test: real reading histories.

| Group | Cases | Pass mark | Result, 29 Dec 2026 |
|---|---|---|---|
| Code (C01–C12) | 12 | 12 | 12 |
| Hostile or awkward input (X01–X06) | 6 | 6 | 6 |
| Free-text requests (R01–R12) | 12 | 10 | Not run: needs the Claude version |

Full list with inputs and expected results: [cases.js](../cases.js). Run: `node demos/book-planner/test.mjs`.

**9 more rules run with them:** every reason is true; a swap changes one book and never brings one back; nothing already read appears in any plan, for 5 readers; every sample book is matched; the same input gives the same plan; odd CSV cells; the list is valid; store links are safe; 5 picks work without a file.

**In a browser, by script (29 Dec 2026):** 375 px and 1280 px wide; plan, swap, tick, reload, clear, bad file, hostile file, picks, and no JavaScript. All passed.

## The book list
All 178 titles and authors were matched to Open Library records in 16 requests.
- 171 matched on title and author. The other 7 were filed under an original-language or odd title and were matched by hand.
- Page counts: 147 are within 20% of Open Library's median. 21 differ by more, mostly because editions differ, and 10 had no figure to compare in the first check. All are shown as approximate.
- Types, depth and notes were written by Claude and have not been reviewed by a second person.
