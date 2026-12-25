# Evals: 26 Dec 2026

30 cases, 20 tuned and 10 unseen. All were committed (f556bfc) before any pricing code. The code was frozen (2534d90) before the unseen cases first ran.

| Measure | Pass mark | Tuned | Unseen |
|---|---|---|---|
| Cases fully right | – | 20/20 | 10/10 |
| Match precision | at most 1 wrong / 0 wrong | 40/40 | 21/21 |
| Price read correctly | 95% | 43/43 | 22/22 |
| Critical precision | 90% | 7/7 | 4/4 |
| Critical recall | – | 7/7 | 4/4 |
| Leaks silently missed | 0 | 0 | 0 |
| False critical alerts | at most 1 / 0 | 0 | 0 |
| Baseline: spreadsheet lookup, cases right | – | 11/20 | 4/10 |

| Label | Precision | Recall |
|---|---|---|
| Critical leakage | 11/11 | 11/11 |
| Needs a person | 7/7 | 7/7 |
| Price gap | 3/3 | 3/3 |
| Approved campaign | 3/3 | 3/3 |
| No action | 6/6 | 6/6 |

**Testing the tests:** 16 deliberate rule breaks, 16 caught. Two more are known to go unnoticed: a price exactly on the limit during a sale (no case covers it), and removing the missing-MRP check (another check gives the same label).

**Speed:** an edit updates in about 10 ms (95th percentile) in Chrome with the processor slowed 6 times.

## What this score does not prove
- The same author wrote the cases and the code, so "unseen" means not run, not independent.
- The cases are clean and invented. They show the rules do what was specified, not that real feeds look like this.
- Counts are small. One error in the unseen set would move it by 10 points.
- Next honest test: 10 cases written by someone else, or a hand-collected set of real listings.
