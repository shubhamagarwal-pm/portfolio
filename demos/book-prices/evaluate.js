import { CASES, PAGES } from './cases.js';
import { findCopy, simple } from './match.js';
export const listing = ([isbn, title, author, slug, format, stock, rank]) => ({ isbn, title, author, slug, format, stock: stock ? 'Available' : 'Out Of Stock', price: rank });
const opener = (rows, missed) => async (isbn) => {
  const row = rows.find((r) => r.isbn === isbn), page = PAGES[isbn];
  if (!page) { missed.push(isbn); return null; }
  return { isbn, title: row.title, subtitle: page[2] ?? '', slug: row.slug, authors: [row.author, ...(page[1] ?? [])].filter(Boolean), language: page[0], format: row.format, stock: true, price: row.price };
};
// Scores the matching on its own: the title and author are given. Reading the visitor's words is a separate test.
export async function scoreMatch(set) {
  const out = [];
  for (const c of CASES.filter((x) => (!set || x.id.startsWith(set)) && x.answer !== 'ask')) {
    const rows = c.rows.map(listing), missed = [];
    const r = await findCopy(rows, c, opener(rows, missed));
    const got = r.pick?.isbn ?? 'none', base = simple(rows, c)?.isbn ?? 'none';
    out.push({ id: c.id, title: c.title, want: c.answer, got, pass: got === c.answer, base, basePass: base === c.answer, opened: r.opened, missed, left: r.left });
  }
  return out;
}
