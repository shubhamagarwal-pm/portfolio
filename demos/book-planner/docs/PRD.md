# PRD: Reading-year planner

**Problem.** Readers set a yearly goal, then stall on choosing each book. Ratings show what they liked, not what fits this year's goal or a busy month.

**User.** Someone with a reading goal and a history: about 20 or more books on Goodreads, or 5 they can name.

**v2, 1 Jan 2027.** Adds a chat for free-text requests (Cloudflare Workers AI, free daily allowance) and any-book search. Where this page says "Claude", v2 uses Gemma 4 26B, so visitors need no account. The fixed list of 178 books is now about 9,800 plus Open Library.

**Job.** "Tell me what to read this year, and why each one is for me."

**Success metric.** Books kept without a swap: 70% or more. The page shows the count after a swap; it isn't collected, so v1 is measured by asking people. The 70% is a starting guess, not a benchmark.

**Guardrails.** 0 books already read. 0 invented titles. Every reason true. Works with no account.

**Why an LLM, and where not**
| Job | Choice | Reason |
|---|---|---|
| Read the file, match titles, remove read books | Rules | Has a right answer |
| Score, vary, keep series order, spread pages | Rules | Testable, free, same result each time |
| Reasons from ratings | Rules | A fact can be looked up; a model could make one up |
| "Like Sapiens, but shorter" | LLM, v2 | Messy text; rules would need a rule for every phrasing |
| Learned ranking | Not used | No data on what people keep yet |

**v2 test.** The same people rate rule plans and Claude plans, mixed and unlabelled. Claude stays if it reaches 70% kept and beats rules by 15 points.

**When it fails**
| Failure | What the user sees |
|---|---|
| Not a Goodreads file | Which columns are missing |
| Author not in the list | A plain message; no made-up book |
| Not enough unread books of a type | How many came from other types |
| No history | A full plan, with no claim about ratings |
| No script | The sample plan, without controls |

**Known gaps.** Taste means types and authors, not style. 178 books, leaning towards business and India. A translated title in the reader's file may not match. Page counts are approximate. Someone who read a book but never logged it will see it suggested.

**Left out.** Login, Goodreads sync (no new API keys since December 2020), Flipkart and Amazon purchase history, prices, voice.

**Cost.** ₹0 per visitor.
