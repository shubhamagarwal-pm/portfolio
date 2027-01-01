# Decision log

## 1 Jan 2027: reading speed, one calendar year, and a separate list
- **The chat fills a list, not the calendar** (Shubham's call, after a saved plan filled up with a chat book). A calendar appears only after Make my plan. A plan asked for in the chat sets the form, then waits for books.
- **Five reading speeds,** from Weekend dipper (5 pages a day) to Super reader (70). Speed sets how many days a book takes. If the books don't fit, the planner first looks for shorter ones (never under 90 pages), then plans fewer and says how many fit.
- **This calendar year only, from the current month.** Unread books from past months move to now; read ones go. In January the next year starts clean.
- **The speeds are round numbers chosen by us,** not measured reading speeds. A book with no page count is treated as 320 pages.
- Failure seen: 12 books in December came out as picture books. Hence the 90-page minimum.

## 1 Jan 2027: no calendar before a plan, PDF download, genres
- **The example plan is gone** (Shubham's call). It looked like a result nobody had asked for. A returning reader sees "You have a saved plan" and opens it themselves.
- **The PDF is written by our own code** (pdf.js, about 7 KB, loaded on click) instead of a library of several hundred KB. Nothing is uploaded. Limit: it uses the standard PDF fonts, so titles in other scripts, such as Hindi, are added as pictures and can't be searched in the file.
- **Genres** come from Goodreads shelves. Where the extended file had the wrong book, they now come from the original file's reader tags.

## 1 Jan 2027: the plan as a calendar
- **Twelve month tiles instead of a long list** (Shubham's call). Each tile is the real month, and shaded days show how long its books take, so heavy and light months are visible at a glance. No AI: it's page counts and dates.
- **One pace for the whole year:** 30 pages a day, or more if the fullest month needs it. A pace per month would make every month look the same.
- **Details moved into a small window:** reason, Read, Swap and store links. The cost is one more click.

## 1 Jan 2027: v2, any book and an AI chat

**Why an LLM and not a rule?**
For two jobs only. Reading a request ("like Dostoevsky, but less bleak", in English, Hindi or Hinglish) and choosing from a shortlist with a reason. Code finds the books in between, so the model can't add one that doesn't exist.

**Failure types seen**
- The extended dataset credited 177 books to the wrong person (an Elon Musk biography was 28 pages by a picture-book author). The original file now decides, and the page count and types are dropped on a clash.
- Making a new plan dropped books added from the chat. They now stay under "Books you already want to read".

- On the first live question the model read a misspelt Dostoevsky as "dystopian". The prompt now matches names by sound, and each answer shows "I read that as…".
- Open Library returns loose matches. The search box now keeps only titles and authors that contain what was typed.
- "Cricket" found books about the insect. Topics now carry a kind, and children's books are left out of topic searches.

**What the product does when unsure**
- The AI is down or its daily allowance is used up: it says so, and answers from reader ratings alone.
- The request contradicts itself: it asks one question.
- A number in the AI's reason: the sentence is removed, because the number would come from its memory.

**Decisions**
- **Ratings before AI.** 6 million ratings from goodbooks-10k give "readers who loved X also loved Y" for about 9,700 books. That is the engine for both the plan and the chat.
- **Books newer than 2017 have no ratings there.** Our 62 newer books mostly borrow links from 3 older books each, chosen by hand (kin.psv). Their reasons say "Close to X", never "Readers who loved X".
- **Every other book comes live from Open Library**, called from the visitor's browser. Such a book can be added, excluded as read, and used for its author and type, but it has no reader links.
- **Cloudflare Workers AI, not Claude,** so visitors need no account. It is a smaller model; the 12 request cases decide whether it is good enough.
- **Two ways in, not three.** The sample reader is now an example plan and a downloadable file.

## 29 Dec 2026: v1, rules only

**Why an LLM and not a rule?**
Not yet. Everything in v1 has a right answer or a simple score. Free-text requests are the first job a rule can't do, and they come in v2, measured against this version.

**Failure types seen**
- Checking titles live against Open Library fails on well-known books. "The Psychology of Money" by Morgan Housel returned only an Urdu PDF record; the main record has the wrong title. The White Tiger has several records.
- Price search in India: one search for Shoe Dog mixed combos, translations, a young readers' edition and used copies.
- The first page draft would have used the wrong reader if someone switched source and then pressed Swap on the old plan. Fixed before release.

**What the product does when unsure**
- Says so: a missing author, a type that ran out, an unreadable file.
- Gives no "because you liked" reason unless a 4 or 5 star rating supports it.

**Decisions**
- **From "recommend a book" to "plan my year"** (Shubham's whiteboard, 29 Dec). A plan with a goal is easier to judge than a single pick.
- **A fixed list of 178 books** instead of any title. Invented titles become impossible by design; the cost is coverage.
- **No login.** The plan is saved in the browser. A signup would lose visitors, and there would be personal data to protect.
- **No prices.** Store links open a search, where the price is current.
- **0 stars means not rated.** Goodreads writes 0 for unrated books; reading it as a bad score would punish them.
- **The site's JavaScript limit went from 20 KB to 35 KB** for this page's planner. The 100 KB limit per page is unchanged.
