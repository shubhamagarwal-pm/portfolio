# LinkedIn content generator

Lists the day's five stories with links. Click one for three angles and a LinkedIn post for each. Every number is traced to a quote. Claude writes; plain code checks.

| | |
|---|---|
| One-page PRD | [docs/PRD.md](docs/PRD.md) |
| 30-case eval sheet | [docs/EVALS.md](docs/EVALS.md) |
| Decision log | [docs/DECISIONS.md](docs/DECISIONS.md) |
| Security | [SECURITY.md](SECURITY.md) |
| What it replaced | [v1/](v1/README.md) |

## How it runs
```
Claude + web search: stories and quotes ──► code: keyword rules, duplicates ──► 5 stories with links
                                                                                    │ person clicks one
code: drop quotes not in the source ◄── Claude: facts + quotes, 3 angles ◄──────────┘
        │
        ▼
Claude: one post per angle ──► code: numbers and voice ──► Claude: one repair if flagged ──► code: recheck
                                                                                                  │
                                                            person confirms, edits, copies ◄──────┘
```
**For everyone:** `/linkedin` on the site shows a checked edition: 5 stories, 3 posts each. "Didn't like these? Show me 5 more" opens the second set at `/linkedin-more`. No account, no API call.

**With a Claude account:** the Claude version runs live on the visitor's own account and accepts any article.

## Publishing an edition
```sh
node build-edition.mjs draft.json articles/   # articles/<story id>.txt holds each article's text; never commit it
```
The gate checks the date, 10 stories (or 5 if a second set isn't good enough), different beats within each set, no story repeated from the previous edition, links, every number against the article, copied wording, 3 distinct angles and the voice rules. If anything fails it writes nothing. A scheduled task follows [EDITION.md](EDITION.md) each morning.

## Files
| File | Job |
|---|---|
| `checker.js` | Reads numbers (lakh, crore, %, dates, ranges) and compares them with quotes. No AI |
| `prompts.js` | The 3 prompts, voice guide, ranking rules, output shape checks |
| `cases.js`, `evaluate.js` | The 30 test cases and their pass rules |
| `edition.json`, `build-edition.mjs` | The published edition and the gate that checks it |
| `replays.js`, `edition.js` | Worked examples; a saved real run of the 5 stories |
| `app.js`, `index.html` | The page |
| `test.mjs` | Free tests, run on every push |

```sh
node test.mjs                 # no install needed
python3 -m http.server 8000   # open http://localhost:8000 (saved examples only)
```
