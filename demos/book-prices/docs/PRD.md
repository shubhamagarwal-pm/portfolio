# PRD: live book prices

**User:** someone in India about to buy a specific book.

**Problem:** the cheapest search result is often not the book. In our 29 tests, picking the cheapest listing with the title in its name failed 15 times. Nothing in the search result says "Punjabi edition"; only the book's own page does.

**Goal:** the lowest price for the right book, in under 15 seconds, with a reason for every cheaper listing left out.

**Success:** share of checks that end in a click to a shop. Guardrail: wrong-book rate, which must stay at zero in the tests.

**In V1:** English print copies; Bookswagon, then the same ISBN at BuyBooksIndia; misspelt, Hinglish and described requests; a link from the reading planner.

**Not in V1:** card offers, delivery charges, e-books, used copies, other languages, price alerts, Amazon and Flipkart prices.

| Job | Who | Why |
|---|---|---|
| Work out which book is meant | AI | "nike founder ki book" has no title in it |
| Decide whether a listing is that book | Rules | 29 of 29 right, free, and every "no" has a reason |
| Prices, stock, language | Code | Read from the page, so they can't be invented |
| Buy | The visitor | Always on the shop's own site |

**Risks:** a shop changes its page (the answer becomes "couldn't read", never a guess); a shop asks us to stop (we remove it); a shop's own record is wrong (we skip it when its link names another book).
