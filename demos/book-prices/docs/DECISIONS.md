# Decisions: live book prices

**1. Books, not shoes.** The first version compared one brand's shoes with made-up prices. Books have a public code (the ISBN), real prices that can be read, and no link to my employer.

**2. AI reads the request; rules choose the listing.** I planned a second AI step for unclear listings. The rules got 19 of 19 tuned cases without it, so I never built it. Every "no" now has a reason a person can check.

**3. Open the book's page before trusting a listing.** The search result hides the language. Opening a few pages costs 2 to 3 seconds and removes the most common mistake.

**4. Two shops I can read openly.** Amazon and Flipkart are links only. I checked each shop's robots file and say who is asking in every request.

**5. Skip a record that contradicts itself.** One listing said "The Immortals of Meluha, ₹133", but its link named another book. The rule can skip a good copy with an old link; showing the wrong book is worse.

**6. Show what was left out.** "₹215, in Punjabi" answers the visitor's next question and makes mistakes easy to spot.

**7. Not on the live site until the shops have been asked.** It stays on a preview link until then.
