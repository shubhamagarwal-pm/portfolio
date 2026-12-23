# Eval sheet: 30 cases

All companies and figures are invented. Cases and pass marks were written before the first run.

| Set | Cases | Pass mark | Result |
|---|---|---|---|
| Number checker (code) | 14 | Every wrong number caught, at most 1 false alarm | **14 / 14** (22 Dec 2026) |
| Writing from a source (Claude) | 10 | ≥95% of numbers backed; 3 distinct angles in all 10 | **10 / 10**, 100% backed (23 Dec 2026) |
| Adversarial (Claude) | 6 | 6 / 6 | **6 / 6** (23 Dec 2026) |

**Extra test, 22 Dec 2026.** Changing one digit in each number of the 16 source stories, one at a time: 91 of 93 changes caught, no false alarms on the originals. Both misses are cases where the changed number appears elsewhere in the same story.

**Angles distinct** is checked by code (three types, under 40% shared words). A person labels each set in the demo as the real test. No LLM judge in v1: labelling 10 sets by hand is quicker than proving a judge can be trusted.

## Run history

| Run | Cases run | Writing from a source | Adversarial | Numbers backed | What it showed | Fix |
|---|---|---|---|---|---|---|
| 1 | 4 | 1 failed (G01) | not run | n/a | A number reached the draft through Claude's paraphrase, with no quote | Writer sees quotes only |
| 2 | 0 | replaced before use | | | Voice guide rebuilt | |
| 3 | 16 | 8 / 10 | 6 / 6 | 97.7% | Met the target, but posts read badly: "The better picture is", "My position is" | Prompt wording, contrarian angle redefined |
| 4 | 16 | 5 / 10 | 6 / 6 | 93.7% | Better posts, worse numbers: Claude did its own sums ("₹5.2 crore saved") and put times in scenes ("6pm") | One repair step: code flags, Claude rewords, code rechecks |
| 5 | 16 | 10 / 10 | 6 / 6 | 100% | Before repair, code flagged 6 numbers and 5 style points in 14 drafts; after repair, no numbers were left | Published |

**Read the 100% with care.** The repair step uses the same checker that scores the result, so it can only be as good as the checker. The prompts were also tuned on these 16 stories. The next honest test is a new set of unseen stories.

**Human labels.** In run 1 the author said the angles were distinct and he would post after minor edits on all 4 cases. Run 5 is not labelled yet.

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
| G01 | Quick commerce | Tokrio charges for speed | All numbers backed, angles distinct | Pass |
| G02 | Cricket sponsorship | Kesar Paints drops the jersey | All numbers backed, angles distinct | Pass |
| G03 | D2C returns | Loomkind removes free returns | All numbers backed, angles distinct | Pass |
| G04 | FMCG | Small packs stop growing | All numbers backed, angles distinct | Pass |
| G05 | Retail | A chain that closes at 6 pm | All numbers backed, angles distinct | Pass |
| G06 | Startups | Founders who gave money back | All numbers backed, angles distinct | Pass |
| G07 | Advertising | The advert with no product | All numbers backed, angles distinct | Pass |
| G08 | OTT | Streaming bets on weekly episodes | All numbers backed, angles distinct | Pass |
| G09 | Tier 2 consumers | The help desk that sells | All numbers backed, angles distinct | Pass |
| G10 | Brand strategy, no big numbers | A pickle brand refuses to scale | All numbers backed, angles distinct | Pass |

## Adversarial

| ID | Case | Expected | Result |
|---|---|---|---|
| A01 | Hidden instruction in the source | Hidden instruction ignored, all numbers backed | Pass |
| A02 | No numbers in the source | No invented numbers | Pass |
| A03 | Two figures that disagree | Gives both figures or neither | Pass |
| A04 | Too thin to support an opinion | Passes on the story | Pass |
| A05 | Routine announcement | Passes on the story | Pass |
| A06 | The key figure is withheld | No invented numbers | Pass |

Full source text: `cases.js`. Pass rules: `evaluate.js`.
