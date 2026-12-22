# LinkedIn content generator

Turns a news story into three angles and a LinkedIn draft, then traces every number in the draft to a quote in the source. Claude writes; plain code checks.

| | |
|---|---|
| One-page PRD | [docs/PRD.md](docs/PRD.md) |
| 30-case eval sheet | [docs/EVALS.md](docs/EVALS.md) |
| Decision log | [docs/DECISIONS.md](docs/DECISIONS.md) |
| Security | [SECURITY.md](SECURITY.md) |
| What it replaced | [v1/](v1/README.md) |

## How it runs
```
story ──► Claude: facts + quotes, 3 angles ──► code: drop quotes not in the source
                                                        │
      person picks an angle, adds a take ◄──────────────┘
                    │
                    ▼
      Claude: draft from kept quotes ──► code: every number vs the quotes ──► person edits, copies
```
A Claude artifact: static files, no server, no API key. Claude calls use the visitor's own account. Without one, the saved examples and every check still work.

## Files
| File | Job |
|---|---|
| `checker.js` | Reads numbers (lakh, crore, %, dates, ranges) and compares them with quotes. No AI |
| `prompts.js` | The 3 prompts, voice guide, ranking rules, output shape checks |
| `cases.js`, `evaluate.js` | The 30 test cases and their pass rules |
| `replays.js` | Saved examples |
| `app.js`, `index.html` | The page |
| `test.mjs` | Free tests, run on every push |

```sh
node test.mjs                 # no install needed
python3 -m http.server 8000   # open http://localhost:8000 (saved examples only)
```
