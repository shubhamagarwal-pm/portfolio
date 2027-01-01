// TEST ONLY, for the preview branch: runs the AI step on the test questions. Delete before merging.
// GET /api/book-prices-eval?set=T&from=0 reads five questions. Add &live=1 to also check prices at the shops, one book at a time.
import { CASES } from '../../demos/book-prices/cases.js';
import { prices, readAsk } from './book-prices.js';
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  if (url.hostname === 'shubhamagarwal-pm.pages.dev') return new Response('preview only', { status: 404 });
  const q = url.searchParams, set = CASES.filter((c) => c.id.startsWith(q.get('set') === 'U' ? 'U' : 'T')), from = Math.max(0, parseInt(q.get('from')) || 0);
  const one = async (c) => {
    const r = await readAsk(env, c.says);
    const line = [c.id, c.says, r.error ?? (r.notBook ? 'not a book' : r.options?.length ? `ask: ${r.options.map((o) => `${o.title} / ${o.author}`).join(' | ')}` : `${r.title} / ${r.author}`)];
    if (!q.get('live') || !r.title || !r.author) return line;
    const t = Date.now(), p = await prices(r.title, r.author);
    return [...line, p.error ?? (p.pick ? `${p.pick.isbn} ${p.pick.price}` : 'none'), c.answer, p.second?.state, p.second?.price, Date.now() - t];
  };
  const out = q.get('live') ? [await one(set[from % set.length])] : await Promise.all(set.slice(from, from + 5).map(one));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
