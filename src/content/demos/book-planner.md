---
title: Reading-year planner
status: live
order: 3
tags: ['LLM + code checks', 'Recommendations', 'Retrieval']
summary: Ask for a book in your own words, or turn what you've read into a 12-month plan. AI reads the request; code finds real books from 6 million reader ratings.
user: Readers with a yearly goal who can't choose the next book
metric: Planned books kept without a swap
tryUrl: /books
evalScore: 28/30
repoUrl: https://github.com/shubhamagarwal-pm/portfolio/tree/main/demos/book-planner
---

## The problem
People set a goal of 12 books, then stall on choosing each one. Ratings show what they liked. They don't show what fits this year's goal, a busy March, or a mood like "Dostoevsky, but less bleak".

## What I built
Two things on one page. A chat takes a request in plain words and suggests real books. A planner takes a Goodreads file, or books and authors you add yourself, asks how fast you read, and lays your books out on a calendar of the year, with a reason for every book and a PDF to keep.

## The decision that mattered
I built it without AI first. Rules already remove read books, keep a series in order and give reasons that are true. AI came second, for the part rules can't do: understanding a request.

## Where the AI sits
AI reads the request and turns it into settings. Code finds up to 24 real books. AI picks 3 to 5 of them by number and says why. It can't add a book that doesn't exist, because it only returns numbers from the list.

## Where the books come from
About 9,800 books have links from 6 million reader ratings: people who loved one also loved the other. Any other book comes from a live Open Library search, so you can add it to your history or your plan.

## What the tests cover
I wrote 30 cases before building. The 18 that need no AI pass, and run on every change. The other 12 are free-text requests, asked on the live page. 10 pass, which was the pass mark I set before building. The first live run passed 8 of the 10 it covered, and I fixed what it found, so new questions are the next honest test.

The two that fail: "surprise me" leans on science fiction, and an author nobody has heard of gets a clear "can't find them" but no alternatives.

## What only the real model showed
Every test passed with a stand-in. Then the live chat read a misspelt "Dostoevsky" as "dystopian" and suggested Orwell. So each answer now shows how the request was understood, and a wrong guess is easy to spot.

## What it still misses
The ratings were collected in 2017, so newer books have weaker matches. Answers take 3 to 16 seconds. The chat uses a small free model with a daily limit; when it runs out, the page says so and answers from ratings alone.
