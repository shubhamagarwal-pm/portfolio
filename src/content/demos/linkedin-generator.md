---
title: LinkedIn content generator
status: live
order: 2
tags: ['LLM + code checks', 'Grounding', '30-case eval']
summary: Finds the day's five stories worth an opinion, turns the one you pick into three angles with a post each, and traces every number to a quote.
user: Professionals who post about business every week
metric: Drafts worth posting, with no wrong numbers
tryUrl: /linkedin
evalScore: 30/30
repoUrl: https://github.com/shubhamagarwal-pm/portfolio/tree/main/demos/linkedin-generator
---

## The problem
AI drafts quickly and invents numbers. For someone posting under their own name, one wrong figure costs more than a good post earns.

## What I built
It lists the day's top five business stories, each with its link. Don't like them? One button shows five more. Click a story for three different arguments and a post for each, written by Claude in my voice. Anyone can open it: no account, no waiting. Edit a post and code rechecks every number as you type. Anything it can't trace turns red.

## The decision that mattered
The first version ran live for each visitor, on their own Claude account. That kept my bill at zero and locked out every recruiter without one. So Claude now prepares each edition in advance and my site serves it to everyone. It also made the check stronger: with time to open each article, code confirms every number against the real text before anything is published. If one number fails, the edition isn't published. A scheduled run makes a new one each morning, and if it can't pass the check, yesterday's stays up with its date. The trade-off is that visitors can't run it on their own article here.

## Where I didn't use AI
The number check, quote check, voice rules and keyword ranking are all plain code. They cost nothing, give the same answer every time, and can be tested on every change.

## What it replaced
My first version was a Streamlit app that needed a paid API key, slept when idle and had no number check. The new one has no key, no server and nothing to pay per visitor.

## What the evals changed
I ran the 16 AI cases several times. One prompt change made the posts better to read and the numbers worse: backed numbers fell from 97.7% to 93.7%, because livelier writing invited invented detail. So I added a repair step. Code flags the problem, Claude rewords those sentences once, and code checks again. The next run passed 30 of 30. The prompts were tuned on these cases, so the next honest test is a set of unseen stories.

## What it still misses
A correct number attached to the wrong company passes the check. That's why each number shows its quote, and why a person always does the posting. New editions reach this page without my reading them first, so the page says the posts are written by AI.
