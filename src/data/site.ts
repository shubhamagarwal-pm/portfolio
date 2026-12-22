// Single source of truth for the site's copy and links.
// Sections only render when their data exists ("only show what is live").

export const site = {
  name: 'Shubham Agarwal',
  role: 'AI product manager, e-commerce',
  url: 'https://shubhamagarwal-pm.pages.dev',
  description:
    'AI products for e-commerce, tested before they ship. Ex-Infosys engineer, MDI Gurgaon MBA, adidas e-commerce: web and app consumer journeys across 9 markets in India, SEA and Pacific.',
  availability: 'Open to AI PM roles · Delhi or remote',
  links: {
    github: 'https://github.com/shubhamagarwal-pm',
    repo: 'https://github.com/shubhamagarwal-pm/portfolio',
    // Fill these in to switch the contact buttons on. Empty = hidden.
    linkedin: 'https://www.linkedin.com/in/shubham-agarwal04/',
    form: '', // Tally share link for "Request a walkthrough", e.g. https://tally.so/r/<id>
  },
};

export type Proof = {
  label: string;
  note: string;
  featured?: boolean;
  // Rendered as: prefix + animated number + suffix. `before` is static text shown first (e.g. "14% → ").
  before?: string;
  prefix?: string;
  from: number;
  to: number;
  decimals: number;
  suffix?: string;
};

// Same figures, in the same currency, as the product CV.
export const proof: Proof[] = [
  {
    label: 'Cancellations · Philippines',
    note: 'Store-shipped orders, fixed at the root cause. About ₹2.7 Cr a month in demand leakage addressed.',
    featured: true,
    before: '14% → ',
    from: 14,
    to: 0.5,
    decimals: 1,
    suffix: '%',
  },
  { label: 'New category journey', note: 'Category sales in two months, from unmet demand spotted in site search.', prefix: '₹', from: 0, to: 5, decimals: 0, suffix: ' Cr' },
  { label: 'Cart recommendations A/B test', note: 'Average order value, plus 10.3% more multi-unit orders.', prefix: '+', from: 0, to: 1.3, decimals: 1, suffix: '%' },
  { label: 'Voucher platform migration', note: 'Coupons and ~1,000 campaigns moved in 14 days with zero downtime.', from: 0, to: 10, decimals: 0, suffix: 'M' },
];

export const journey = [
  { step: '01', org: 'Infosys', text: 'Senior systems engineer. Reporting and dashboard integrations for a Singapore telecom client. B.Tech in Computer Science, Delhi University.' },
  { step: '02', org: 'MDI Gurgaon', text: 'PGDM in Marketing and Information Management. Ran a mentoring club that supported about 200 students.' },
  { step: '03', org: 'adidas', text: 'Management trainee, then assistant manager: post-order ops and analytics in SEA, then web and app consumer journeys across 9 markets.' },
  { step: 'Now', org: 'AI product management', text: 'Building AI copilots with PRDs and evals. Product Faculty AI PM course.', current: true },
];

// A post shows only once it has a title. Stats are copied by hand from LinkedIn analytics:
// LinkedIn gives no public or personal API for a member's post impressions.
export const postStatsAsOf = '2026-12-22';

export type Post = {
  url: string;
  date: string;
  title: string;
  topic: string;
  image?: 'q-commerce' | 'zomato-now'; // files in src/assets/writing/
  imageAlt?: string;
  cover?: string; // text cover when there's no image of mine to show
  impressions: number;
  reactions: number;
  comments: number;
};

export const writing: Post[] = [
  {
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7497868385679110145/',
    date: '2026-08-25',
    title: 'Zomato’s new bet: don’t deliver at all',
    topic: 'Food delivery',
    image: 'zomato-now',
    imageAlt: 'Post graphic: a Zomato Now vending machine in an office, captioned “Zomato’s new bet: don’t deliver at all. Put the food in your office first.”',
    impressions: 214064,
    reactions: 372,
    comments: 23,
  },
  {
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7490247650919944192/',
    date: '2026-08-04',
    title: 'Spider-Man just out-marketed India’s celebrity endorsements',
    topic: 'Brand marketing',
    cover: 'Hollywood just became India’s most powerful FMCG marketing tool.',
    impressions: 6364,
    reactions: 154,
    comments: 11,
  },
  {
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7486301665625788416/',
    date: '2026-07-24',
    title: 'The Q-commerce war has begun: Amazon and Flipkart take on Blinkit and Swiggy',
    topic: 'Quick commerce',
    image: 'q-commerce',
    imageAlt: 'Post graphic: Flipkart Minutes and Amazon Now logos side by side, captioned “$15 billion wiped off. The Q-commerce war has begun.”',
    impressions: 215139,
    reactions: 187,
    comments: 26,
  },
];
