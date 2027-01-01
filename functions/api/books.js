// POST /api/books: the two AI calls behind the chat on /books. Runs on Cloudflare Workers AI's free daily allowance.
// No key: the AI binding comes from wrangler.toml. Nothing is stored or logged.
import { CAPS, MODEL, checkPick, checkRead, cleanTurns, pickMessages, readMessages } from '../../demos/book-planner/chat.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

// A light brake per visitor. Each Cloudflare server keeps its own count, so this slows abuse rather than stopping it.
// The real ceiling is the free daily allowance: past it, calls fail and the page answers without AI.
const recent = new Map();
function tooMany(ip) {
  const now = Date.now(), hits = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  if (recent.size > 2000) recent.clear();
  recent.set(ip, hits);
  return hits.length > 20;
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== new URL(request.url).host) return json({ error: 'forbidden' }, 403);
  if (tooMany(request.headers.get('CF-Connecting-IP') ?? '')) return json({ error: 'slow-down' }, 429);
  if (!env.AI) return json({ error: 'no-ai' }, 503);

  const raw = await request.text();
  if (raw.length > 12_000) return json({ error: 'too-long' }, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: 'bad-request' }, 400); }
  const turns = cleanTurns(body?.turns);
  if (!turns.length) return json({ error: 'bad-request' }, 400);

  const picking = body.step === 'pick';
  const candidates = Array.isArray(body.candidates) ? body.candidates.slice(0, CAPS.candidates) : [];
  if (picking && !candidates.length) return json({ error: 'bad-request' }, 400);
  const messages = picking ? pickMessages(turns, candidates, body.loved) : readMessages(turns, body.loved);

  // One retry, because a small model sometimes returns broken JSON.
  for (let go = 0; go < 2; go++) {
    let out;
    try {
      out = await env.AI.run(MODEL, { messages, max_tokens: 700, temperature: picking ? 0.4 : 0.1, response_format: { type: 'json_object' }, chat_template_kwargs: { enable_thinking: false } });
    } catch (e) {
      return json({ error: /neuron|allocation|4006|429/i.test(String(e?.message)) ? 'limit' : 'ai-failed' }, 503);
    }
    const said = out?.response ?? out?.choices?.[0]?.message?.content;
    const good = picking ? checkPick(said, candidates.length) : checkRead(said);
    if (good) return json(good);
  }
  return json({ error: 'ai-failed' }, 503);
}
