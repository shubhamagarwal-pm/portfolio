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
