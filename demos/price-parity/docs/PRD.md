# PRD: price-parity checker, v1

**User:** a category or pricing manager who sells the same shoes on several channels.
**Job:** "Each morning, tell me which price to chase first, and prove it."
**Today:** open tabs, copy prices into a sheet, compare by eye. Approved sales get flagged and real leaks get missed.

## Metrics
- **Primary:** critical-leakage precision, 90% or more.
- **Guardrails:** no silently missed leak, at most 1 wrong match, prices right to the rupee in 95% of listings.
- **Usability:** 3 people each find the worst leak and its cause in under 2 minutes. Not tested yet.

## Scope
In: adidas shoes, 5 channels, listed price only, matching by article code, five labels, editable prices, an alert to approve, edit or reject.
Out: card offers, coupons, quick commerce, stock-based clearance, CSV upload, live prices, sending alerts.

## Labels
| Label | Rule |
|---|---|
| Critical leakage | Below the lowest approved price, no live sale covers it |
| Needs a person | Unreadable price, missing MRP, price above MRP, no brand-site price, or no safe code match |
| Price gap | Within the limit, but 5% or more below the brand site |
| Approved campaign | A low price that a sale covers: right shoe, channel, dates and depth |
| No action | Everything else |

## Why no AI
A code is an exact key and a price is a number. A model would add cost, delay and errors. AI earns a place in v2, for listings with no code and offers written as text, and only if it beats rules on the same cases.

## Failure modes
- Wrong code in the feed: caught only when the title names another listed shoe.
- A well-formed code that isn't on the list is left out of the comparison.
- The 5% gap and all discount limits are assumptions. A real team would set them.

## How real data would arrive
A brand's own seller reports and marketplace partner feeds give code, price and stock. The approved limits and sale calendar come from the pricing team. Load daily, reject rows without a code or price, and show the age of the data.

**Cost per run:** ₹0.
