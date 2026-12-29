---
title: Reading-year planner
status: live
order: 3
tags: ['Rules baseline', 'Recommendations', 'Claude next']
summary: Turns a Goodreads history and a goal into a 12-month reading plan, with a true reason for every book. Rules only for now, as the baseline a Claude version has to beat.
user: Readers with a yearly goal who can't choose the next book
metric: Planned books kept without a swap
tryUrl: /books
evalScore: 18/18 code cases
repoUrl: https://github.com/shubhamagarwal-pm/portfolio/tree/main/demos/book-planner
---

## The problem
People set a goal of 12 books, then stall on choosing each one. Ratings show what they liked. They don't show what fits this year's goal, or a busy March.

## What I built
Bring a Goodreads file, pick a few books you loved, or use a made-up reader. Set a number, types, an author and any busy months. You get a plan for 12 months, with a reason for every book, a swap button, store links and a tick box for progress. It runs in the browser, so no reading history leaves the device.

## The decision that mattered
I built it without AI first. A recommender is an easy place to add a language model and hard to show it helped. Rules already remove read books, keep a series in order, spread the pages and give reasons that are true. So this version sets the baseline. Claude's job is the part rules can't do: requests like "like Sapiens, but shorter".

## Why a fixed list of books
A language model can invent titles, so I tested a live check against Open Library. A search for The Psychology of Money by title and author returned only an Urdu PDF record. A check like that would reject real books. The planner picks from 178 titles instead, all matched to an Open Library record. If you ask for an author it doesn't have, it says so.

## What the tests cover
I wrote 30 cases before the planner. The 18 that need no AI pass, and run on every change: US and UK titles, series names, unrated books, hidden instructions in a title, a file that isn't from Goodreads. The other 12 are free-text requests, kept as the pass mark for the Claude version. I wrote both the cases and the code, so real reading histories are the next honest test.

## What it still misses
Taste here means types and authors, not writing style. The list is small and leans towards business and India. Page counts vary by edition. There are no prices: a test search mixed in combos, translations and used copies, so the store links are more reliable.

## What's next
Add Claude for free-text requests, then rate both plans blind. Claude stays only if people keep clearly more of its books: 70% or more, and 15 points above the rules.
