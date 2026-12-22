---
title: LinkedIn content generator
status: draft
order: 2
tags: ['LLM + code checks', 'Grounding', '30-case eval']
summary: Turns a news story into three angles and a draft in my voice, then traces every number to a quote in the source. Claude writes; plain code does the checking.
user: Professionals who post about business every week
metric: Drafts worth posting, with no wrong numbers
repoUrl: https://github.com/shubhamagarwal-pm/portfolio/tree/main/demos/linkedin-generator
---

## The problem
AI drafts quickly and invents numbers. For someone posting under their own name, one wrong figure costs more than a good post earns.

## What I built
Paste an article and Claude pulls out quotes and three different arguments. You pick one and add your take. Claude drafts from the confirmed quotes only, and code checks every number in the draft. Anything it can't trace turns red.

## The decision that mattered
The demo can search the web, but it can't open an article. A quote from search could be invented along with its number, and the check would still pass. So only pasted articles earn "Confirmed in the source". Search results say "Quote not confirmed".

## Where I didn't use AI
The number check, quote check, voice rules and keyword ranking are all plain code. They cost nothing, give the same answer every time, and can be tested on every change.

## What it replaced
My first version was a Streamlit app that needed a paid API key, slept when idle and had no number check. The new one has no key, no server and no running cost.

## What it still misses
A correct number attached to the wrong company passes the check. That's why each number shows its quote, and why a person always does the posting.
