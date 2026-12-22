# Security

- **No secrets.** No API key, server or database. Claude calls use the visitor's own account, after Claude asks them.
- **Sources are untrusted.** Articles and search results are fenced in the prompt and named as material, not instructions. Case A01 tests this with a hidden instruction. Fencing lowers the risk; it doesn't remove it, so a person reviews every draft.
- **No raw HTML.** Everything Claude or a source writes is added as text. Links must start with `https://`.
- **Output is checked** for shape and length before use. Quotes not found in the source are dropped.
- **Nothing is posted.** The tool can't reach LinkedIn. A person copies the text.
- **Data.** Pasted text goes to Claude under the visitor's account. Ratings, drafts and eval runs stay in the visitor's browser.
- **Limits.** Pasted articles are capped at 20,000 characters; eval runs at 4 cases a click.
