# Decision log

## 26 Dec 2026: v1, prices only

**Why an LLM and not a rule?** Neither step needs one. Article codes match exactly and prices are numbers.

**Failure types seen**
- The spreadsheet baseline flagged an approved sale and an out-of-stock item as leaks, and missed a leak whose code was in lower case.
- One digit apart is another colour (B75806 and B75807), so near-matches are never guessed.
- The page first came to 118 KB. Fixed by removing repeated markup, not by raising the 100 KB budget.

**What the product does when unsure** It says "Needs a person" and gives the reason.

**Decisions**
- Shubham: v1 covers listed prices only, for adidas shoes, matched by code.
- Real public names, codes and MRPs; made-up prices, limits and sales, with a notice above the results.
- Five channels. Quick commerce dropped for v1.
- "Clearance opportunity" needs stock data, so it is replaced by "Price gap", which prices alone can show.
- Precision before recall for critical alerts: a missed leak still shows in the list, but false alarms make people stop reading.
