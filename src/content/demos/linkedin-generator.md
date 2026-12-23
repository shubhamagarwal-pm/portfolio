---
title: LinkedIn content generator
status: draft
order: 2
tags: ['LLM + code checks', 'Grounding', '30-case eval']
summary: Finds the day's five stories worth an opinion, turns the one you pick into three angles with a post each, and traces every number to a quote.
user: Professionals who post about business every week
metric: Drafts worth posting, with no wrong numbers
tryUrl: https://claude.ai/artifact/49rKB2SQUtop7KkNNyXqoY
evalScore: 30/30
repoUrl: https://github.com/shubhamagarwal-pm/portfolio/tree/main/demos/linkedin-generator
---

## The problem
AI drafts quickly and invents numbers. For someone posting under their own name, one wrong figure costs more than a good post earns.

## What I built
It lists five business stories of the day, each with its link. Click one and Claude finds three different arguments, then writes a post for each in my voice. Code checks every number in every post against a quote. Anything it can't trace turns red.

## The decision that mattered
The demo can search the web, but it can't open an article. A quote from search could be invented along with its number, and the check would still pass. So numbers from search say "Quote not confirmed" until you paste the article's text. Then code checks each quote word for word.

## Where I didn't use AI
The number check, quote check, voice rules and keyword ranking are all plain code. They cost nothing, give the same answer every time, and can be tested on every change.

## What it replaced
My first version was a Streamlit app that needed a paid API key, slept when idle and had no number check. The new one has no key, no server and no running cost.

## What the evals changed
I ran the 16 AI cases several times. One prompt change made the posts better to read and the numbers worse: backed numbers fell from 97.7% to 93.7%, because livelier writing invited invented detail. So I added a repair step. Code flags the problem, Claude rewords those sentences once, and code checks again. The next run passed 30 of 30. The prompts were tuned on these cases, so the next honest test is a set of unseen stories.

## What it still misses
A correct number attached to the wrong company passes the check. That's why each number shows its quote, and why a person always does the posting.
