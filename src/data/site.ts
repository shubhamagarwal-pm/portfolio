// Single source of truth for the site's copy and links.
// Sections only render when their data exists ("only show what is live").

export const site = {
  name: 'Shubham Agarwal',
  role: 'AI product manager, e-commerce',
  url: 'https://shubhamagarwal-pm.pages.dev',
  description:
    'AI products for e-commerce, tested before they ship. Ex-Infosys engineer, MDI Gurgaon MBA, adidas e-commerce: pricing, promos and ops across India, SEA and Pacific.',
  availability: 'Open to AI PM roles · Delhi or remote',
  links: {
    github: 'https://github.com/shubhamagarwal-pm',
    repo: 'https://github.com/shubhamagarwal-pm/portfolio',
    // Fill these in to switch the contact buttons on. Empty = hidden.
    linkedin: '', // e.g. https://www.linkedin.com/in/<handle>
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

export const proof: Proof[] = [
  {
    label: 'Ship-from-store · Philippines',
    note: 'Cancellations cut. About €290K a month recovered.',
    featured: true,
    before: '14% → ',
    from: 14,
    to: 0.5,
    decimals: 1,
    suffix: '%',
  },
  { label: 'Private sale', note: 'Per cycle from the first one. Model adopted across markets.', prefix: '€', from: 0, to: 70, decimals: 0, suffix: 'K' },
  { label: 'Category cards', note: 'Conversion lift on web and app.', prefix: '+', from: 0, to: 0.2, decimals: 2, suffix: 'pp' },
  { label: 'Promotions', note: 'Promo portfolio across 100+ campaigns.', prefix: '€', from: 0, to: 10, decimals: 0, suffix: 'M+' },
];

export const journey = [
  { step: '01', org: 'Infosys', text: 'Software engineer. B.Tech in Computer Science, Delhi University.' },
  { step: '02', org: 'MDI Gurgaon', text: 'PGDM. Ran a mentoring club that supported about 200 students.' },
  { step: '03', org: 'adidas', text: 'E-commerce across India, SEA and Pacific: campaign ops, merchandising, pricing and promos.' },
  { step: 'Now', org: 'AI product management', text: 'Building AI copilots with PRDs and evals. Product Faculty AI PM course.', current: true },
];

// A post shows only once it has a title.
export const writing = [
  { url: 'https://www.linkedin.com/feed/update/urn:li:activity:7497868385679110145/', date: '2026-08-25', title: '', topic: '' },
  { url: 'https://www.linkedin.com/feed/update/urn:li:activity:7490247650919944192/', date: '2026-08-04', title: '', topic: '' },
  { url: 'https://www.linkedin.com/feed/update/urn:li:activity:7486301665625788416/', date: '2026-07-24', title: '', topic: '' },
];
