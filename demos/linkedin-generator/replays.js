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
      `A quick-commerce app put a price on 10 minutes. 62% of its customers in two cities chose to wait.

You know the feeling. The rider is at the gate before you've found your slippers, and the thing you ordered could have come after dinner.

Tokrio now charges ₹29 for a delivery in under 10 minutes. The 30-minute slot is free.

Within eight weeks, 62% of customers in Pune and Jaipur had moved to the free one.

For four years this category trained us to expect speed. Then someone asked us to pay for it, and most of us found we could wait.

I reckon a feature people love for free and refuse at ₹29 is a habit somebody else was paying for.

Picture an app that asks when you need it, and charges only the person whose guests are already on the sofa.

What have you ordered in 10 minutes that could easily have waited an hour?

Save this for the next time someone calls speed a moat.

#QuickCommerce #Ecommerce #ConsumerBehaviour #IndianBusiness`,
      `Tokrio lost ₹31 on every order last year. Its fix was to slow down.

Anyone who has run delivery operations knows the trap. A discount fills the basket and empties the margin. Cut the discount and the basket shrinks again.

Tokrio put ₹29 on delivery in under 10 minutes and made the 30-minute slot free.

Average order value among customers who chose to wait went from ₹412 to ₹538.

Cost per delivery fell by ₹17.

One change moved both numbers the right way. The cheapest thing a delivery company can sell you is patience.

Now imagine the weekly review where basket size and delivery cost improve on the same slide, and nobody had to ask marketing for a coupon.

Which promise to your customers costs you the most, and when did someone last check whether they still want it?

Repost this if you think unit economics gets fixed in the warehouse.

#QuickCommerce #UnitEconomics #Ecommerce #Operations`,
      `Give an Indian household 30 minutes and the basket grows by itself.

You place the order. You put the phone down. Then you remember the dahi.

At Tokrio, customers who moved to the slower, free slot went from spending ₹412 an order to ₹538.

Same people. Same app. More time.

Ten-minute shopping is one thing you ran out of. Half an hour is the dahi, then the soap, then the batteries for the remote that has been dying since Diwali.

The industry spent years removing time from shopping. Time was where the second item came from.

The app that gets this right will feel like the kirana uncle who asks "aur kuch?" and then waits for the answer.

What do you always remember just after you've placed the order?

Repost this if your answer is dahi.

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

If you have ever sat through a sponsorship review, you have seen the first number on a slide. You had to ask for the second.

Kesar Paints was paying ₹24 crore a season for that jersey. It walked away.

It put ₹9 crore into repainting 340 public cricket grounds in small towns, with its name on every sightscreen.

After one season, recall in those towns was 38%. In towns without a painted ground it was 21%.

The marketing head called the jersey "renting attention for two months and paying for twelve".

Peak recall is what sponsors get shown. What is left after six weeks is what they paid for.

Imagine a sponsorship deck that opens with the number from the quiet months.

Which jersey sponsor from last season can you name without looking it up?

Save this before your next sponsorship review.

#Cricket #SportsMarketing #BrandStrategy #Marketing #India`,
      `₹24 crore buys you a cricket jersey for a season. ₹9 crore buys you 340 cricket grounds.

Every marketer knows the feeling in the week after a campaign ends. The money is gone and so is the brand.

Kesar Paints gave up the jersey and repainted public grounds in small towns. Its name sits on the sightscreen, where every batter looks.

One season later, dealer enquiries from those towns were up 2.4x.

A jersey deal ends when the season does. A painted ground is still there on a Tuesday evening in the off season, with a match on it.

The jersey is a media buy. The ground behaves like property.

Picture a marketing budget where half the spend is still working in the month you stop paying.

What has your brand paid for that people would miss if you took it away?

Repost this if you think more brands should own something their customers use.

#BrandStrategy #SportsMarketing #Marketing #IndianBusiness`,
      `The best paint advert in India might be a sightscreen in a town you have never visited.

Small-town dealers have watched big brands spend on stars for years, and then waited for the phone to ring.

Kesar Paints repainted 340 public cricket grounds and put its name where the bowler runs in.

Think about who is standing there on a Sunday.

The contractor. The hardware dealer. The father who will be asked to pick a colour for the front room before the next wedding.

Dealer enquiries from those towns rose 2.4x.

Television reaches more people. The ground reaches the ones holding the brush.

When a brand gets this right, the dealer brings it up before the salesman does.

What is the most useful thing a brand has ever done in your town?

Follow along if you like marketing you can stand on.

#Marketing #Cricket #Retail #ConsumerBehaviour #India`,
    ],
  },
];
