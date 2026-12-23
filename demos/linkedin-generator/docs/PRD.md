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

**Flow.** Get today's 5 stories with links → click one → 3 angles, each with a post → confirm the numbers, add a take, edit, copy.

**Two levels of trust.** The page can't open an article, so numbers from search show "Quote not confirmed". Paste the article's text and code checks each quote: "Confirmed in the source".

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

**Two ways to use it.** `/linkedin` on the site: a prepared edition for everyone, checked against the articles before publishing. The Claude version: live runs on any article, for visitors with a Claude account.

**Cost.** ₹0 extra to the owner; editions are prepared on an existing Claude plan. For the Claude version: Visitors use their own Claude limits: 1 call for the 5 stories, then 4 to 7 per story clicked (angles, 3 posts, and a repair for any post code flags). Stories and posts are kept for the day in the browser. The page can't see token counts, so cost per run is not measured.

**Rejecting the first five.** "Show me 5 more" opens a second set, prepared and checked at the same time, so it's instant. Visits to `/linkedin-more` divided by visits to `/linkedin` is the rejection rate: the signal for whether story choice needs work.

**Out of scope.** Auto-posting to LinkedIn, WhatsApp digest, post scoring, accounts.
