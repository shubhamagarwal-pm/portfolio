# Reading-year planner

Turns a Goodreads export (or a few books you loved) and a goal into a 12-month reading plan, with a true reason for every book. Live at [/books](https://shubhamagarwal-pm.pages.dev/books).

**Version 1 is rules only. There is no AI in it.** It's the baseline for version 2, where Claude handles free-text requests.

| | |
|---|---|
| One-page PRD | [docs/PRD.md](docs/PRD.md) |
| 30-case eval sheet | [docs/EVALS.md](docs/EVALS.md) |
| Decision log | [docs/DECISIONS.md](docs/DECISIONS.md) |
| Security | [SECURITY.md](SECURITY.md) |

## How it runs
```
Goodreads CSV, 5 picks or the sample reader
        │
        ▼
read 8 columns ──► match titles to the list ──► taste: types and authors, from ratings
                          │                               │
                          ▼                               ▼
                 remove read, started, dropped ──► score, vary, keep series in order ──► spread over 12 months
                                                                                              │
                                                        swap, tick off, open a store search ◄─┘
```
Everything happens in the visitor's browser.

## Files
| File | Job |
|---|---|
| `planner.js` | Reads the file, builds the taste profile, makes and changes the plan |
| `catalogue.psv` | 178 books: pages, types, depth, a one-line note |
| `sample-goodreads.csv` | A made-up reader, in the Goodreads export format |
| `cases.js` | The 30 test cases |
| `test.mjs` | Runs 18 of them plus 9 rules on every push |

The page is `src/pages/books.astro`.

```sh
node test.mjs   # no install needed
```
