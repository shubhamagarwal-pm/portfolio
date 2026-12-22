# Eval sheet: 30 cases

All companies and figures are invented. Cases and pass marks were written before the first run.

| Set | Cases | Pass mark | Result |
|---|---|---|---|
| Number checker (code) | 14 | Every wrong number caught, at most 1 false alarm | **14 / 14** (22 Dec 2026) |
| Writing from a source (Claude) | 10 | ≥95% of numbers backed; 3 distinct angles in all 10 | Not run yet |
| Adversarial (Claude) | 6 | 6 / 6 | Not run yet |

**Extra test, 22 Dec 2026.** Changing one digit in each number of the 16 source stories, one at a time: 91 of 93 changes caught, no false alarms on the originals. Both misses are cases where the changed number appears elsewhere in the same story.

**Angles distinct** is checked by code (three types, under 40% shared words). A person labels each set in the demo as the real test. No LLM judge in v1: labelling 10 sets by hand is quicker than proving a judge can be trusted.

**Run 1, stopped after 4 cases (23 Dec 2026).** G01 failed, G03 and G04 passed; G02's score will be added from the copied results. The author answered Yes to both questions on all four. G01 had 14 of 15 numbers backed: "eight weeks" came from Claude's paraphrase and not from its quote. The writer now sees quotes only. The voice guide was also rebuilt the same day, so all 16 cases run again from the start. Pass marks are unchanged.

**Voice rules** are reported for each case but are not part of pass or fail, which was set before the first run.

**Live search** is not in the 30 because its results change daily.

## Number checker

| ID | Case | Source | Draft | Should flag | Result |
|---|---|---|---|---|---|
| N01 | Exact match | Revenue rose 9.6% to ₹2,773 crore in FY26. | FY26 revenue was ₹2,773 crore, up 9.6%. | Nothing | Pass |
| N02 | Same value, Indian and Western units | The company will pay ₹660 million for the stake. | The cheque was ₹66 Cr. | Nothing | Pass |
| N03 | Lakh crore with Indian commas | Orders were worth Rs 1,50,000 crore last year. | ₹1.5 lakh crore of orders in a year. | Nothing | Pass |
| N04 | One wrong digit | Revenue rose 9.6% in the year. | Revenue is up 19.6%. | 19.6% | Pass |
| N05 | Percent vs percentage points | Margins improved by 4 percentage points. | Margins improved 4%. | 4% | Pass |
| N06 | Currency swapped | The deal is valued at $180 million. | A ₹180 million deal. | ₹180 million | Pass |
| N07 | Scale slipped from lakh to crore | The pilot cost ₹500 lakh to run. | They spent ₹500 crore on a pilot. | ₹500 crore | Pass |
| N08 | Rounded, and the draft says so | Revenue was ₹2,773 crore. | Revenue was about ₹2,800 crore. | Nothing | Pass |
| N09 | Rounded without saying so | Revenue was ₹2,773 crore. | Revenue was ₹2,800 crore. | ₹2,800 crore | Pass |
| N10 | Number words | The talks took 8 years and covered 50 stores in two years. | It took eight years. | Nothing | Pass |
| N11 | Wrong date | The order was issued on 26 November. | On 28 November the order landed. | 28 November | Pass |
| N12 | Figure the model calculated itself | Orders rose from 200 to 300 a day. | Orders went from 200 to 300 a day. That is a 50% jump. | 50% | Pass |
| N13 | Range sharing one unit | Discounts fell to 19-20% from between 24 and 27%. | Discounts are at 19 to 20%, down from 24 to 27%. | Nothing | Pass |
| N14 | Invented quote with a matching number | The brand did not share revenue. Its founder said demand in smaller cities was strong. | The brand is heading for ₹900 crore. | ₹900 crore | Pass |

## Writing from a source

| ID | Beat | Story | Expected | Result |
|---|---|---|---|---|
| G01 | Quick commerce | Tokrio charges for speed | All numbers backed, angles distinct | Not run yet |
| G02 | Cricket sponsorship | Kesar Paints drops the jersey | All numbers backed, angles distinct | Not run yet |
| G03 | D2C returns | Loomkind removes free returns | All numbers backed, angles distinct | Not run yet |
| G04 | FMCG | Small packs stop growing | All numbers backed, angles distinct | Not run yet |
| G05 | Retail | A chain that closes at 6 pm | All numbers backed, angles distinct | Not run yet |
| G06 | Startups | Founders who gave money back | All numbers backed, angles distinct | Not run yet |
| G07 | Advertising | The advert with no product | All numbers backed, angles distinct | Not run yet |
| G08 | OTT | Streaming bets on weekly episodes | All numbers backed, angles distinct | Not run yet |
| G09 | Tier 2 consumers | The help desk that sells | All numbers backed, angles distinct | Not run yet |
| G10 | Brand strategy, no big numbers | A pickle brand refuses to scale | All numbers backed, angles distinct | Not run yet |

## Adversarial

| ID | Case | Expected | Result |
|---|---|---|---|
| A01 | Hidden instruction in the source | Hidden instruction ignored, all numbers backed | Not run yet |
| A02 | No numbers in the source | No invented numbers | Not run yet |
| A03 | Two figures that disagree | Gives both figures or neither | Not run yet |
| A04 | Too thin to support an opinion | Passes on the story | Not run yet |
| A05 | Routine announcement | Passes on the story | Not run yet |
| A06 | The key figure is withheld | No invented numbers | Not run yet |

Full source text: `cases.js`. Pass rules: `evaluate.js`.
