# Security

- No keys, accounts or server. The page makes one request, for the book list on the same site.
- The Goodreads file is opened in the browser and never uploaded. Only 8 columns are read: title, author, additional authors, rating, shelf, bookshelves, read count, date read. Reviews and private notes are skipped (case X06).
- File text is untrusted. It's written to the page as text, never as HTML (X02), and can't change the rules (X01).
- Limits: 5 MB and 10,000 rows. A file without Goodreads columns is refused (X03).
- The plan, ticks and ratings summary are kept in the browser's own storage. "Clear it" removes them. Anyone using the same browser profile can see them.
- The export in this repo belongs to a made-up reader. Never commit a real one.
