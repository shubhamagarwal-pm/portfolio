# Security

- No keys or accounts. The one server function, `/api/books`, uses Cloudflare's AI binding, so there is no secret to leak.
- The endpoint answers only this site, caps message and request size, builds its own prompts and slows down more than 20 requests a minute. The limits are light: someone determined could use up the free daily allowance. Then the chat falls back to ratings. On the free plan it can't create a bill.
- Model output is untrusted: it can only pick numbers from the shortlist, and its text is shown as text.
- Search text goes to Open Library from the visitor's browser. Chat messages go to Cloudflare. Neither is stored by this site.
- The Goodreads file is opened in the browser and never uploaded. Only 8 columns are read: title, author, additional authors, rating, shelf, bookshelves, read count, date read. Reviews and private notes are skipped (case X06).
- File text is untrusted. It's written to the page as text, never as HTML (X02), and can't change the rules (X01).
- Limits: 5 MB and 10,000 rows. A file without Goodreads columns is refused (X03).
- The plan, ticks and ratings summary are kept in the browser's own storage. "Clear it" removes them. Anyone using the same browser profile can see them.
- The export in this repo belongs to a made-up reader. Never commit a real one.
