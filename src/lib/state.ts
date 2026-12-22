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

export const posts = writing.filter((p) => p.title.trim().length > 0);

// Where "Request a walkthrough" goes: the form if it exists, else LinkedIn, else nowhere (button hidden).
export const contactHref = site.links.form || site.links.linkedin || '';
export const contactLabel = site.links.form ? 'Request a walkthrough' : 'Message me on LinkedIn';

export function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
