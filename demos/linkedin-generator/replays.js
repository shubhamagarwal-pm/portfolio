// Saved examples, so visitors who aren't signed in to Claude still see the product work.
// Written by Claude in the build session from the same prompts, not captured from the live page.
// The number check, quote check and voice check on them run live in the browser.
import { GENERATION } from './cases.js';
const src = (id) => { const { title, beat, text } = GENERATION.find((g) => g.id === id); return { id, title, beat, text }; };

export const REPLAYS = [
  {
    ...src('G01'),
    india: 'Indian quick commerce competes on minutes. This is early evidence that many shoppers will trade speed for a free slot, and spend more when they do.',
    facts: [
      { claim: 'Fast delivery now costs money', quote: 'charging ₹29 for deliveries promised in under 10 minutes' },
      { claim: 'Most customers chose to wait', quote: 'In the first eight weeks, 62% of customers in Pune and Jaipur moved to the free slot' },
      { claim: 'Baskets grew', quote: 'Average order value in that group rose from ₹412 to ₹538' },
      { claim: 'Delivery got cheaper', quote: 'cut its cost per delivery by ₹17' },
      { claim: 'It was losing money per order', quote: 'The company lost ₹31 on every order last year' },
      { claim: 'The founder says speed was oversold', quote: 'We spent four years teaching people to expect ten minutes. Most of them never needed it' },
      { claim: 'The slower slot is 30 minutes', quote: 'made its 30-minute slot free' },
    ],
    angles: [
      { type: 'contrarian', title: 'Speed was never the product', description: 'Customers were trained to expect ten minutes, and most gave it up the moment it had a price.' },
      { type: 'strategic', title: 'Waiting is a margin lever', description: 'A slower slot lifts basket size and lowers rider cost together, which discounts could never do.' },
      { type: 'observation', title: 'People shop differently when nobody is rushing them', description: 'Give a household half an hour and the forgotten dahi, soap and batteries find their way in.' },
    ],
    drafts: [
      `A quick-commerce app put a price on 10 minutes. 62% of customers walked away from it.

They didn't leave the app. They left the speed.

Tokrio now charges ₹29 for a delivery in under 10 minutes. The 30-minute slot is free.

In eight weeks, 62% of its customers in Pune and Jaipur had moved to the free one.

Think about what that says.

For four years this category told us that speed was the reason we were there. Then someone asked us to pay for it, and most of us found we could wait.

The co-founder said it herself: most of them never needed it.

A feature people love for free and refuse at ₹29 is a habit someone else was paying for.

What would you give up tomorrow if your favourite app put ₹29 on it?

Save this for the next time someone calls speed a moat.

#QuickCommerce #Ecommerce #ConsumerBehaviour #IndianBusiness`,
      `Tokrio lost ₹31 on every order last year. Its fix was to slow down.

The app now charges ₹29 for delivery in under 10 minutes and gives the 30-minute slot away free.

Two things moved.

Average order value among customers who chose to wait went from ₹412 to ₹538.

Cost per delivery fell by ₹17, because a rider with time can carry more than one order.

Most growth levers trade one for the other. A discount lifts the basket and eats the margin. This one lifted the basket and cut the cost.

The cheapest thing a delivery company can sell you is patience.

If you run operations, which promise to customers is costing you the most, and has anyone checked whether they still want it?

Repost this if you think unit economics should be fixed in the warehouse and not in the pitch deck.

#QuickCommerce #UnitEconomics #Ecommerce #Operations`,
      `Give an Indian household 30 minutes and the basket grows by itself.

₹412 was the average order at Tokrio when customers were buying in a hurry.

₹538 is what the same group spends now that they've chosen the slower, free slot.

Same people. Same app. More time.

Ten-minute shopping is one thing you ran out of. Half an hour is the dahi, then the soap, then the batteries for the remote that has been dying since Diwali.

The industry spent years removing time from shopping. It turns out time was where the second item came from.

What do you always remember to add just after you've placed the order?

Tell me below. I suspect it's the same three things in every house.

#ConsumerBehaviour #QuickCommerce #Retail #India`,
    ],
  },
  {
    ...src('G02'),
    india: 'Cricket sponsorship is the default big-brand buy in India. This compares it with a small-town alternative on the same measure, recall.',
    facts: [
      { claim: 'The jersey deal it left', quote: 'worth ₹24 crore a season' },
      { claim: 'What it bought instead', quote: 'put ₹9 crore into repainting 340 public cricket grounds in small towns' },
      { claim: 'Recall with and without a ground', quote: 'unaided brand recall in towns with a repainted ground was 38%, against 21% in towns without one' },
      { claim: 'Dealer enquiries', quote: 'Dealer enquiries from those towns rose 2.4x' },
      { claim: 'Jersey recall faded', quote: 'The jersey had given the brand 71% recall during the tournament, but that fell to 26% within six weeks of the final' },
      { claim: 'The marketing head on the jersey', quote: 'renting attention for two months and paying for twelve' },
    ],
    angles: [
      { type: 'contrarian', title: 'The jersey is the most forgettable place in cricket', description: 'Peak recall looks impressive in the review deck and vanishes six weeks after the trophy.' },
      { type: 'strategic', title: 'Buy assets, stop renting audiences', description: 'A painted ground keeps working every evening, while sponsorship money ends with the season.' },
      { type: 'observation', title: 'Paint sells where people play', description: 'A sightscreen in a small town is seen by contractors, dealers and fathers who choose the colour at home.' },
    ],
    drafts: [
      `71% of people remembered the brand on the jersey. Six weeks after the final, 26% did.

Kesar Paints was paying ₹24 crore a season for that.

So it left.

It put ₹9 crore into repainting 340 public cricket grounds in small towns, with its name on every sightscreen.

After one season, recall in those towns was 38%. In towns without a painted ground it was 21%.

38% looks worse than 71% on a slide. It only looks worse if you stop counting on the night of the final.

The marketing head called the jersey "renting attention for two months and paying for twelve".

Peak recall is the number sponsors get shown. What is left after six weeks is the number they paid for.

Which jersey sponsor from last season can you name without looking it up?

Save this before your next sponsorship review.

#Cricket #SportsMarketing #BrandStrategy #Marketing #India`,
      `₹24 crore buys you a cricket jersey for a season. ₹9 crore buys you 340 cricket grounds.

Kesar Paints did that maths and gave up the jersey.

The grounds are public, in small towns, and freshly painted. The brand's name sits on the sightscreen, where every batter looks.

One season later, dealer enquiries from those towns were up 2.4x.

A jersey deal ends when the season does. You pay again next year to stand in the same place.

A painted ground is still there on a Tuesday evening in the off season, with a match on it.

One of these is a media buy. The other behaves like property.

Look at your own marketing budget. How much of it would still be working if you stopped paying tomorrow?

Repost if you think more brands should own something their customers use.

#BrandStrategy #SportsMarketing #Marketing #IndianBusiness`,
      `The best paint advert in India might be a sightscreen in a town you have never visited.

Kesar Paints repainted 340 public cricket grounds and put its name where the bowler runs in.

Think about who is standing there on a Sunday.

The contractor. The hardware dealer. The father who will be asked to pick a colour for the front room before the next wedding.

Dealer enquiries from those towns rose 2.4x.

Television reaches more people. The ground reaches the ones holding the brush.

Good placement is knowing where your buyer already stands and making that place better.

What is the most useful thing a brand has ever done in your town?

Tell me below. I want the ones that never made it to a case study.

#Marketing #Cricket #Retail #ConsumerBehaviour #India`,
    ],
  },
];
