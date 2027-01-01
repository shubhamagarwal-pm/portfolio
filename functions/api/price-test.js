// TEST ONLY, on a preview branch: can this site's own server read two bookshops? Delete before merging.
// GET /api/price-test?n=0 to 9. Ten fixed books and two fixed shops, so it can't be used to fetch anything else.
const BOOKS = [
  ['The Psychology of Money', 'Morgan Housel', '9789390166268'],
  ['The White Tiger', 'Aravind Adiga', '9788172238476'],
  ['Atomic Habits', 'James Clear', '9781847941831'],
  ['Sapiens', 'Yuval Noah Harari', '9780099590088'],
  ['Ikigai', 'Hector Garcia', '9781786330895'],
  ['The God of Small Things', 'Arundhati Roy', '9780143028574'],
  ['The Palace of Illusions', 'Chitra Banerjee Divakaruni', '9789386215963'],
  ['Train to Pakistan', 'Khushwant Singh', '9780143065883'],
  ['Shoe Dog', 'Phil Knight', '9781471146725'],
  ['Zero to One', 'Peter Thiel', '9780753555200'],
];
const HEADERS = { 'User-Agent': 'ShubhamPortfolioPriceTest/1.0 (+https://shubhamagarwal-pm.pages.dev)', Accept: 'text/html' };
const json = (body, status = 200) => new Response(JSON.stringify(body, null, 1), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });

// One plain request. No retries and no workarounds: a refusal is the answer.
async function read(url) {
  const t = Date.now();
  try {
    const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(9000), cf: { cacheTtl: 0 } });
    const html = await r.text();
    return { url, status: r.status, landed: r.url, ms: Date.now() - t, bytes: html.length, title: html.match(/<title[^>]*>([^<]{0,120})/i)?.[1]?.trim(), html };
  } catch (e) {
    return { url, status: 0, ms: Date.now() - t, error: String(e?.name ?? e), html: '' };
  }
}

// Price, ISBN and stock from the page's own structured data.
export function offer(html) {
  for (const [, text] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data;
    try { data = JSON.parse(text); } catch { continue; }
    for (const x of [data].flat()) {
      const o = [x?.offers].flat()[0];
      if (o?.price) return { name: x.name, isbn: String(x.isbn ?? x.gtin13 ?? x.sku ?? ''), price: +o.price, stock: String(o.availability ?? '').split('/').pop(), format: String(x.bookFormat ?? '').split('/').pop() };
    }
  }
  return null;
}
const bare = ({ html, ...rest }) => rest;

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  if (url.hostname === 'shubhamagarwal-pm.pages.dev') return json({ error: 'preview only' }, 404);
  const book = BOOKS[/^\d$/.test(url.searchParams.get('n') ?? '') ? +url.searchParams.get('n') : -1];
  if (!book) return json({ error: 'n must be 0 to 9' }, 400);
  const [title, author, isbn] = book;
  const find = (q) => `https://www.buybooksindia.com/global-search.php?keyword=${encodeURIComponent(q)}`;

  const [wagon, byIsbn, byTitle] = await Promise.all([
    read(`https://www.bookswagon.com/book/${title.toLowerCase().replace(/\W+/g, '-')}/${isbn}`),
    read(find(isbn)),
    url.searchParams.has('titles') ? read(find(title)) : null,
  ]);
  // Links may be full or relative; either way they must stay on the shop's own site.
  const links = (html) => [...html.matchAll(/href\s*=\s*["']([^"'<>]*-(\d{13})-\d+\.htm)["']/gi)]
    .map((m) => ({ isbn: m[2], url: URL.canParse(m[1].trim(), 'https://www.buybooksindia.com/') ? new URL(m[1].trim(), 'https://www.buybooksindia.com/') : null }))
    .filter((l) => l.url && /^(www\.)?buybooksindia\.com$/.test(l.url.hostname));
  const link = links(byIsbn.html).find((l) => l.isbn === isbn)?.url.href;
  const page = link ? await read(link) : null;
  const seen = byTitle && [...new Map(links(byTitle.html).map((l) => [l.isbn, decodeURIComponent(l.url.pathname.slice(1)).replace(/-\d{13}-\d+\.htm$/, '')]))].slice(0, 25);

  return json({
    title, author, isbn, at: new Date().toISOString(),
    bookswagon: { ...bare(wagon), offer: offer(wagon.html) },
    buybooksindia: { search: { ...bare(byIsbn), links: links(byIsbn.html).length, clue: link ? undefined : byIsbn.html.match(new RegExp(`.{0,140}${isbn}.{0,80}`, 'g'))?.slice(0, 3) }, page: page && { ...bare(page), offer: offer(page.html) } },
    ...(seen && { titleSearch: { status: byTitle.status, found: seen } }),
  });
}
