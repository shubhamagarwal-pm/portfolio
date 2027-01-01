# Reading-year planner

Turns a Goodreads export (or a few books you loved) and a goal into a 12-month reading plan, with a true reason for every book. Live at [/books](https://shubhamagarwal-pm.pages.dev/books).

Plans are made by plain code. A chat on the same page uses a small AI model to read free-text requests and choose from a shortlist that code finds.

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

## The chat
```
message ──► AI reads it: authors, books, length, mood, what to avoid
                 │
                 ▼
        code finds up to 24 real books (reader ratings, then Open Library)
                 │
                 ▼
        AI picks 3 to 5 by number, with a reason ──► code checks every pick ──► page
```

## Files
| File | Job |
|---|---|
| `planner.js` | Reads the file, builds the taste profile, makes and changes the plan |
| `calendar.js` | The year's calendar at the reader's speed |
| `pdf.js` | The PDF download, written without a library |
| `library.js` | The book list, search, Open Library, and finding books for the chat |
| `combo.js` | The search box: nothing until 3 letters, then only matches |
| `chat.js` | The two prompts, and the checks on what the model returns |
| `../../functions/api/books.js` | The chat endpoint on Cloudflare |
| `build-data.py` | Makes `public/books-data` from the ratings, `catalogue.psv` and `kin.psv` |
| `sample-goodreads.csv` | A made-up reader, in the Goodreads export format |
| `cases.js`, `test.mjs` | The 30 cases, and the tests that run on every push |

## Data and licence
`public/books-data` is built from [goodbooks-10k](https://github.com/zygmuntz/goodbooks-10k) by Zygmunt Zając and its [extended version](https://github.com/malcolmosh/goodbooks-10k-extended), both CC BY-SA 4.0. Changes: cleaned, merged with our own list, and ratings turned into links between books. The files in that folder are shared under CC BY-SA 4.0 too. Book descriptions are not used.

```sh
node test.mjs   # no install needed
```
