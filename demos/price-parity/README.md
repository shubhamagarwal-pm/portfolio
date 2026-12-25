# Price-parity checker, v1

Compares one adidas shoe across five channels by article code, finds prices below the approved limit, and drafts an alert for a person to approve. No AI, no API, no scraping.

**The channel prices, stock, sales and discount limits are made up.** Shoe names, codes and MRPs are public. Nothing here is adidas data or policy.

| File | What it does |
|---|---|
| `shoes.js` | 24 shoes: code, name, public MRP, made-up discount limit |
| `sample.js` | The made-up feed shown on the page |
| `match.js` | Ties a listing to a shoe by code, or says why it can't |
| `engine.js` | Reads prices, applies the rules, ranks, drafts the alert |
| `cases.js` | 30 test cases, committed before the rules |
| `evaluate.js`, `test.mjs` | Scores the rules and a spreadsheet-style baseline |
| `mutate.mjs` | Breaks each rule to check that the cases notice |

Run: `node test.mjs` and `node mutate.mjs`. The page is `src/pages/price-parity.astro`.

Security: edits stay in the browser, text is written with `textContent`, there is no upload, and nothing is stored or sent.

## Live agent (`agent/`, in progress)

A Claude skill: give it an article code and a size, and Claude finds the shoe, reads store pages and rejects lookalikes. `agent/scripts/parity.mjs` decides which prices count: the store's own page, a fresh read in the last 15 minutes, the right shoe, size and stock. Search-result prices and stored copies never count. Tests: `node agent/scripts/test.mjs`.
