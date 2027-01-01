# Evals: live book prices

30 cases from real search results, collected on 1 January 2027. Claude wrote the cases, the labels and the code, in that order; the cases were committed first. 20 were used for tuning. 10 were kept back and run once, after a commit that froze the code.

| Test | Pass mark | Tuned | Unseen |
|---|---|---|---|
| AI reads the request correctly | 90% | 19/20 | 10/10 |
| Rules choose the right copy | 90% | 19/19 | 10/10 |
| Wrong book shown | 0 | 0 | 0 |
| For comparison: cheapest listing with the title | – | 8/19 | 6/10 |

One case has no single right copy, so matching has 29 cases.

**The one failure:** "elon musk biography" fits two well-known books. The AI should ask which one; it picks Walter Isaacson's. A prompt change didn't fix it, so it was taken out again. The page lists the other authors' books below the answer, so a wrong guess is visible.

## Live checks
The price step was run against the real shops on 11 of the 30 cases on 1 January, 10 of them starting from the visitor's words. The first run got one wrong: a single search missed a copy ₹25 cheaper. Now the page searches twice, and all 11 matched the labels when run again. The price step took 4 to 8 seconds.

Also tried on the page: a trick instruction asking for a fake price, and "best pizza in delhi". Both got "That doesn't look like a book."

## What these tests don't show
- The labels rest on what the shop's page says. A page that states the wrong language would fool both the label and the rules.
- 30 cases are mostly popular books. Rare ones will do worse.
- The kept-back cases were collected by the same author, so they're a fair check, not an independent one.
