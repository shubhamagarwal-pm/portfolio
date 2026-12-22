# v1, June to July 2026 (kept for reference, not maintained)

A Streamlit app that ranked stories from 17 RSS feeds with Claude Haiku and built a research pack. The four files are unchanged. Don't deploy them as they are.

| Problem in v1 | What v2 does |
|---|---|
| Needed a paid API key and a server | Neither. Runs on the visitor's Claude account |
| Ranking answers capped at 600 tokens. The saved ones are about 500 to 680 tokens, so some were probably cut off and failed on the first try | Short answers, shape checks, and a Try again button that keeps your text |
| No link between a number and its source | Every number is traced to a quote by code |
| Read a 2,000-character slice of the web page, often menus | Reads the text you paste |
| Model output written into the page as raw HTML | Text only |
| "Plum" matched "plumber" | Whole-word matching |
| App slept when idle | Static page with saved examples |
