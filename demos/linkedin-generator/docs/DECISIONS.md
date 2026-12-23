# Decision log

## 22 Dec 2026: v2 build

**Why an LLM and not a rule?** Finding an argument in a story and writing in a voice need judgement. Checking a number doesn't, so the check is code.

**Failure types seen**
- v1's first-try errors: the ranking answer was capped at 600 tokens, about the size of a normal answer. Inferred from saved answers, not from logs.
- The checker misses a wrong number that also appears elsewhere in the source (2 of 93 in the digit-change test).

**What the product does when unsure:** flags the number, drops the quote, or passes on the story. It never fills a gap.

**Decisions**
- **Pasted article is the provable mode.** An artifact can search but can't open a link, so a quote from search could be invented along with its number. Search results are labelled "not confirmed" and never shown as verified.
- **Rounding needs a hedge.** "About ₹2,800 crore" passes for ₹2,773 crore; "₹2,800 crore" is flagged. A false alarm costs seconds, a missed error costs credibility.
- **No calculated figures.** "A 50% jump" is flagged unless the source says it, even when the sum is right.
- **The person's take shapes the draft,** and without one the prompt bans invented personal stories. A code check looks for them too.
- **Voice** comes from the v1 style guide, minus personal details, plus the December 2026 posts. Where they disagree, the guide's bans win: some posts use em-dashes and "not X, it's Y".
- **No automatic retry.** The visitor decides whether to spend another call. Their text is kept.
- **v1 stays in `v1/`** as the before to this after.

## 23 Dec 2026: first live run, and prompt fixes

**Why an LLM and not a rule?** Unchanged.

**Failure types seen**
- **A true number with no evidence.** "Eight weeks" was in the story but not in any quote. It reached the draft through Claude's paraphrase, which the writer could also see. Fix: the writer sees quotes only.
- **Opinion stated as fact (G03).** "A small group of high-return buyers was" the problem: the story never says so. The case still passed, because there is no number in it. Fix: the prompt asks for reasoning to be worded as opinion. Still a known gap.
- **Prompt leaking into the post.** "Here is the turn", "The point is plain". Fix: prompt wording, plus a voice check.
- **Too many facts.** Drafts used up to 15 numbers. Fix: 3 to 6 facts an angle.

**What the product does when unsure:** unchanged.

**Decisions**
- **Fixed the prompt, not the pass mark.** Accepting any number found in the full article would have turned G01 green, and would also accept a number the writer never saw evidence for.
- **Stopped at 4 cases and restarted.** Scores from two prompt versions shouldn't be added together. Run 1 is kept.
- v1 is deleted and its API key revoked.

### Same day: voice rebuilt from the author's writing guide

- **Six-part shape restored:** hook, frustration, value, better picture, question, ask. The first build had dropped two parts, based on the December posts.
- **The writing guide wins over the samples.** One sample post used "X was never Y. It was Z", which the guide bans, so the prompt was teaching the habit it forbade. Samples are trimmed, and a test now checks them.
- **Voice checks grew** to cover the guide's banned words, two-sentence contrasts, bullets, a missing question and a missing ask. Rules a pattern can't judge fairly (groups of three, vague sentences) stay in the prompt.
- **No opinion hedging.** The guide bans "likely" and "seems to". The prompt now asks for a clear position and no guessing at causes.
- **No post scoring in the demo.** A 60-point score from a model is hard to test and would add a fourth call. Kept out of v2.
- **Kept out of this public repo:** the author's full tone-of-voice answers, which are personal.

### 23 Dec 2026, later: the flow changed to "5 stories first"

- **The author's intended flow is now the front door:** five stories with links, click one, three angles, a post for each. The first build led with examples and made the user pick an angle and press a button before seeing a post.
- **Cost of that choice:** 4 Claude calls per story instead of 2, and some posts nobody reads. Accepted, because comparing three finished posts is quicker than imagining them. Results are kept for the day, so a second click is free.
- **The two prompts under test did not change,** so eval run 3 stays valid. The story-search prompt did: last 24 hours first, more quotes per story.
- **First real run returned 1 story, not 5.** One broad search and a "return fewer" instruction were the likely causes. The prompt now searches five beats one by one, and the keyword rule orders stories without dropping them.
- **Second real run returned 5, but 4 were quick commerce.** Claude now labels each story's beat, and code takes the best one from each. Variety is a rule, so it isn't left to the model.
- **Claude's summary was passing as evidence.** On search stories, "quotes" could come from the summary Claude wrote. Now only the quotes search returned count.

### 23 Dec 2026, after eval runs 3 to 5: check, repair once, recheck

**Failure types seen:** sums the source never states, clock times invented for a scene, prompt wording leaking into posts.

- **A better prompt made the numbers worse** (97.7% to 93.7%). Livelier writing invites invented detail. Without the evals this would have shipped as an improvement.
- **Repair beats a stricter prompt.** Code names the exact problem, Claude rewords those sentences once, code checks again. If the repair fails or makes things worse, the original is kept with its flags showing.
- **Cost:** up to 7 calls for a story (1 for angles, 3 posts, up to 3 repairs).
- **Dates are a rule too.** A 30 November article came back as "today". Stories older than 8 days now go last.

## 23 Dec 2026: open to everyone

**Why an LLM and not a rule?** Unchanged. The change is when it runs.

**Failure types seen**
- **The demo locked out its own users.** Live runs needed a Claude account. Most recruiters don't have one, so they saw worked examples.
- **"42.6% year-on-year" was read as a duration.** Found by the publishing gate on its first run. Fixed in the checker.
- **An invented time.** A drafted post said "7:30". The gate refused it.

**What the product does when unsure:** publishes nothing. The last good edition stays up, with its date.

**Decisions**
- **Prepare in advance, serve to everyone.** Live runs need either an API key and an open bill, or an account from every visitor. An edition is made once and read by anyone, at no extra cost.
- **Free-tier models considered and left out.** A free hosted model could write live for visitors, but the evals measured Claude, and one busy day would use up the free quota.
- **Checked against the article, not against search quotes.** With time to open each article, every number in a claim must be in the article's own text. This is stricter than the live version.
- **Claims in our own words.** The gate refuses 12 or more words in a row copied from an article.
- **Trade-off:** visitors can't use their own article on the site. The Claude version still does that, for people with an account.
- **What the gate can't see:** a true number used unfairly, or a weak opinion.

## 23 Dec 2026: five more stories, and a morning run

**Why an LLM and not a rule?** Choosing and writing stay with Claude. The gate, the schedule and the button are plain code.

**Failure types seen**
- **"Slip in a wrong number" did nothing on 3 of the new posts.** Changing 20,000 to 20,001 passes as rounding, and one post has its only number in words. The button now changes the first digit, or the word.
- **A lazy reading of a true number.** A first draft praised Purplle for spending on stock. Its cost of materials grew quicker (71%) than its product sales (51%), so margins got thinner. Every number was right and the argument was wrong. The gate can't see that; a reread caught it.

**What the product does when unsure:** the morning run publishes nothing and the last edition stays up with its date. If only five stories are good enough, the button is hidden.

**Decisions**
- **The second set is written in advance.** Fetching new stories on click would need a paid key or the visitor's account, and a wait of minutes.
- **A separate page, not more on the same one.** Ten stories on one page would break the 100 KB budget. It also makes the rejection rate a simple page count.
- **Published without a person reading it (Shubham's choice).** It keeps the page fresh at no effort. The risk is a poor opinion under his name. Reduced by the gate, by labelling the posts as AI-written, and by the run being allowed to change only `edition.json`.
