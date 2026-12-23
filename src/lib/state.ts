// Build-time switches: what is live decides what renders.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection } from 'astro:content';
import { site, writing } from '../data/site';

export const hasCv = existsSync(join(process.cwd(), 'public', 'cv.pdf'));

export async function liveDemos() {
  const all = await getCollection('demos', ({ data }) => data.status === 'live');
  return all.sort((a, b) => a.data.order - b.data.order);
}

// "Try it" link: straight to a page on this site, or through /try/<demo> so an external click is counted as a page view.
export const tryHref = (id: string, url: string) => (url.startsWith('/') ? url : `/try/${id}`);

export const posts = writing.filter((p) => p.title.trim().length > 0);

// Where "Request a walkthrough" goes: the form if it exists, else LinkedIn, else nowhere (button hidden).
export const contactHref = site.links.form ? '/walkthrough' : site.links.linkedin || '';
export const contactLabel = site.links.form ? 'Request a walkthrough' : 'Message me on LinkedIn';

// Tally share link https://tally.so/r/<id> → embed URL for a plain iframe (no Tally script, so the CSP stays strict).
export function tallyEmbed(share: string) {
  const id = share.split('/').filter(Boolean).pop() ?? '';
  return `https://tally.so/embed/${id}?alignLeft=1&hideTitle=1&transparentBackground=1`;
}

export function compact(n: number) {
  if (n >= 100_000) return `${Math.round(n / 1000)}K`;
  if (n >= 1_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}

export function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
