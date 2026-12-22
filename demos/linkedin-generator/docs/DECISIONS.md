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
