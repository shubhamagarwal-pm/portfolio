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

## 26 Dec 2026: live agent, first build

**Why an LLM and not a rule?** Store pages often hide the adidas code, so someone has to find the listing and judge whether the model and colour match. That is reading, not maths. The maths, freshness and size checks stay in code.

**Failure types seen**
- A search result still showed full price for JQ8502 after adidas had cut it to half.
- One page reader returned a copy about 18 hours old. Reading a page is not proof that its price is live.
- Amazon disallows page reads, so it is recorded as missing.

**What the product does when unsure** It shows no gap, and says which store it couldn't confirm.

**Decisions**
- Shubham: live prices only.
- A Claude skill, not a Claude web page, because a web page can search but can't open a store link.
- The script stamps the read time, not Claude.
