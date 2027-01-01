# Live book prices

Type a book the way you'd say it, even misspelt. AI works out which book you mean. Code finds today's lowest price for a real English copy, and shows the cheaper listings that turned out to be something else.

**Why it exists:** in 15 of 29 tests, the cheapest listing with the right title was the wrong book: a Hindi or Punjabi edition, a study guide, or another author's book with the same name.

| | |
|---|---|
| One-page PRD | [docs/PRD.md](docs/PRD.md) |
| 30-case eval sheet | [docs/EVALS.md](docs/EVALS.md) |
| Decision log | [docs/DECISIONS.md](docs/DECISIONS.md) |

## How it runs
```
"nike founder ki book" ──► AI: Shoe Dog, Phil Knight
                                  │
                                  ▼
             code: two searches at Bookswagon (title + author, title)
                                  │
                                  ▼
             rules drop: other titles, guides, journals, translations, sets, no stock
                                  │
                                  ▼
             code opens the cheapest few pages: language? author? edition? stock?
                                  │
                                  ▼
             first real copy ──► same ISBN at BuyBooksIndia ──► page
```
The AI never sees a listing and never states a price.

## Files
| File | Job |
|---|---|
| `read.js` | The prompt, and the check on what comes back |
| `shop.js` | Reads Bookswagon's search and book pages |
| `second.js` | Finds the same ISBN at BuyBooksIndia |
| `match.js` | The rules that decide which listing is the book |
| `cases.js` | 30 test cases, labelled before the rules were written |
| `test.mjs` | Runs on every push: `node demos/book-prices/test.mjs` |
| `../../functions/api/book-prices.js` | The server side |

## Safety
- No keys and nothing stored. The server only ever contacts two fixed shops.
- Requests say who is asking, never retry, and are never disguised. One question opens at most 8 book pages.
- A visitor gets 16 requests a minute. The same book asked again within 10 minutes uses the first answer.
- Shop text and AI replies are untrusted: checked in code, shown as plain text, and links must point to the two shops.
