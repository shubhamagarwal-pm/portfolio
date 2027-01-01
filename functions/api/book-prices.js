// POST /api/book-prices: the two steps behind /book-prices.
// 1. read: one AI call works out which book the visitor means. 2. prices: code reads two bookshops' public pages.
// No keys. Nothing about the visitor is stored or logged.
import { MODEL, checkRead, cleanAsk, messages } from '../../demos/book-prices/read.js';
import { SHOP, bookUrl, parseBook, parseSearch, searchUrl } from '../../demos/book-prices/shop.js';
import { SECOND, parseSecond, secondUrl } from '../../demos/book-prices/second.js';
import { findCopy } from '../../demos/book-prices/match.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

// A light brake per visitor, and one for all visitors on this server so that the shops are never flooded.
const recent = new Map();
function tooMany(key, limit) {
  const now = Date.now(), hits = (recent.get(key) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  if (recent.size > 2000) recent.clear();
  recent.set(key, hits);
  return hits.length > limit;
}

// One plain request that says who is asking. No retries and no workarounds: if a shop says no, the answer is no.
const HEADERS = { 'User-Agent': 'ShubhamPortfolioBookPrices/1.0 (+https://shubhamagarwal-pm.pages.dev/book-prices)', Accept: 'text/html' };
async function read(url) {
  const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(9000), cf: { cacheTtl: 0 } });
  if (!r.ok) throw new Error(String(r.status));
  return r.text();
}

// The same book asked again within 10 minutes gets the same answer, with the time it was checked.
const kept = new Map();
const FRESH = 10 * 60_000;

export async function prices(title, author) {
  const key = `${title}|${author}`.toLowerCase(), old = kept.get(key);
  if (old && Date.now() - old.ms < FRESH) return old.body;
  // Two searches, because each misses copies the other finds: title with author, and title alone.
  const found = await Promise.allSettled([`${title} ${author.split(/ and |,/)[0]}`, title].map(async (q) => parseSearch(await read(searchUrl(q)))));
  if (found.every((f) => f.status === 'rejected')) return { error: 'shop' };
  const rows = [...new Map(found.flatMap((f) => f.value ?? []).map((r) => [r.isbn, r])).values()];
  const { pick, left } = await findCopy(rows, { title, author }, async (isbn) => parseBook(await read(bookUrl(isbn))));
  const body = { at: new Date().toISOString(), title, author, listings: rows.length, pick: null, second: null, left: left.slice(0, 6).map((r) => ({ title: r.title, author: r.author, price: r.price, why: r.why, url: bookUrl(r.isbn) })) };
  if (pick) {
    const url = secondUrl(pick.isbn);
    let second = { shop: SECOND.name, state: url ? 'unread' : 'unknown' };
    if (url) { try { const s = parseSecond(await read(url), pick.isbn); second = s ? { shop: SECOND.name, state: s.stock ? 'ok' : 'out', price: s.price, url } : second; } catch { /* stays unread */ } }
    body.pick = { shop: SHOP.name, isbn: pick.isbn, title: pick.title, subtitle: pick.subtitle.replace(/\(english\)/i, '').trim(), publisher: pick.publisher, format: pick.format, language: 'English', price: pick.price, days: pick.days, url: bookUrl(pick.isbn) };
    body.second = second;
  }
  if (kept.size > 300) kept.clear();
  kept.set(key, { ms: Date.now(), body });
  return body;
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== new URL(request.url).host) return json({ error: 'forbidden' }, 403);
  if (tooMany(request.headers.get('CF-Connecting-IP') ?? '', 16) || tooMany('everyone', 60)) return json({ error: 'slow-down' }, 429);
  const raw = await request.text();
  if (raw.length > 2000) return json({ error: 'too-long' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'bad-request' }, 400); }

  if (body?.step === 'prices') {
    const title = cleanAsk(body.title), author = cleanAsk(body.author);
    if (!title || !author) return json({ error: 'bad-request' }, 400);
    const out = await prices(title, author);
    return json(out, out.error ? 502 : 200);
  }

  const ask = cleanAsk(body?.ask);
  if (!ask) return json({ error: 'bad-request' }, 400);
  if (!env.AI) return json({ error: 'no-ai' }, 503);
  const out = await readAsk(env, ask);
  return json(out, out.error ? 503 : 200);
}

export async function readAsk(env, ask) {
  for (let go = 0; go < 2; go++) { // one retry, because a small model sometimes returns broken JSON
    try {
      const out = await env.AI.run(MODEL, { messages: messages(ask), max_tokens: 300, temperature: 0, response_format: { type: 'json_object' }, chat_template_kwargs: { enable_thinking: false } });
      const good = checkRead(out?.response ?? out?.choices?.[0]?.message?.content);
      if (good) return good;
    } catch (e) { return { error: /neuron|allocation|4006|429/i.test(String(e?.message)) ? 'limit' : 'ai-failed' }; }
  }
  return { error: 'ai-failed' };
}
