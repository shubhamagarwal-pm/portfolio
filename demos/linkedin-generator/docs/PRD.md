# PRD: LinkedIn content generator v2

**Problem.** People who post weekly about Indian business have opinions but little research time. Chatbots draft quickly and invent numbers. One wrong figure costs more credibility than a good post earns.

**User.** A business professional who posts weekly. User one is the author.

**Job.** "Give me a story worth an opinion, and a draft I can post without fear of a wrong number."

**Success metric.** Drafts the user would post after minor edits, with no wrong numbers: 60% of the first 20. Measured by the Yes/No rating under each draft. The 60% is a starting guess, not a benchmark.

**Guardrails.** Numbers backed by a quote ≥95%. Three distinct angles in every run. No hidden instruction followed. Angles and draft in under 60 seconds from a pasted article.

**Why an LLM, and where not**
| Job | Choice | Reason |
|---|---|---|
| Relevance, duplicates | Rules | v1's 92-keyword list does it |
| Choosing stories, angles, draft | LLM | Judgement and writing |
| Number, quote and voice checks | Rules | Exact, testable, free. A model shouldn't mark its own work |
| Learned ranking | Not used | No labelled data yet; ratings could become it |

**Two levels of trust.** With a pasted article, code confirms each quote is in the text: "Confirmed in the source". With live search the page can't open the article, so numbers show "Quote not confirmed".

**Model.** Claude's default tier in artifacts. The fast tier is meant for tagging, not writing.

**When it fails**
| Failure | What the user sees |
|---|---|
| Number not in any quote | Red, "Not in any quote", and the button says "Copy anyway" |
| Quote not in the source | Dropped before writing, with a count |
| Story too thin | Claude passes on it and says why |
| Incomplete answer or lost connection | A plain message and Try again; text is kept |
| No Claude account | Saved examples |

**Known gaps.** A correct number attached to the wrong company passes. So does a wrong number that appears elsewhere in the source. Fractions in words ("half") are not read. An opinion stated as fact has no number, so no check sees it; the prompt asks for it to be worded as opinion. The quote beside each number is there so a person can catch these.

**Cost.** ₹0 to the owner. Visitors use their own Claude limits: 2 calls per post, 3 with search. The page can't see token counts, so cost per run is not measured.

**Out of scope.** Auto-posting, schedules, WhatsApp digest, post scoring, accounts.
