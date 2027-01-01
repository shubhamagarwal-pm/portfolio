// Reads the shop's own pages. Code only: every price, stock line and language on the page comes from here, never from the AI.
export const SHOP = { name: 'Bookswagon', home: 'https://www.bookswagon.com' };
export const searchUrl = (words) => `${SHOP.home}/search-books/${encodeURIComponent(words)}`;
export const bookUrl = (isbn) => `${SHOP.home}/book/x/${isbn}`;

// The shop sends its data as quoted text inside scripts, sometimes cut in the middle of a word. Unquote each piece, then join them.
function join(html) {
  let text = '';
  for (const [, piece] of String(html ?? '').matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\[\s\S])*")\]\)/g)) { try { text += JSON.parse(piece); } catch { /* skip a broken piece */ } }
  return text;
}
const clean = (s, max = 200) => String(s ?? '').replace(/["\\]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// One object from its opening brace. Strings are skipped, so a brace in a title can't end it early.
function object(text, at) {
  let depth = 0, quoted = false;
  for (let i = at; i < text.length && i < at + 40_000; i++) {
    const c = text[i];
    if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; continue; }
    if (c === '"') quoted = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) { try { return JSON.parse(text.slice(at, i + 1)); } catch { return null; } }
  }
  return null;
}
const isIsbn = (s) => /^97[89]\d{10}$/.test(String(s ?? ''));
const money = (x) => { const n = Number(x); return Number.isFinite(n) && n > 0 && n < 100_000 ? Math.round(n) : 0; };

// The search page: up to 40 listings with title, one author, price, format and stock.
export function parseSearch(html) {
  const text = join(html), seen = new Set(), rows = [];
  for (let at = text.indexOf('{"iD_Product"'); at >= 0 && rows.length < 40; at = text.indexOf('{"iD_Product"', at + 1)) {
    const r = object(text, at);
    if (!r || !isIsbn(r.iSBN13) || seen.has(r.iSBN13)) continue;
    seen.add(r.iSBN13);
    rows.push({ isbn: r.iSBN13, title: clean(r.product_Title), author: clean(r.authorName1, 80), slug: clean(r.product_TitleURl, 120), format: clean(r.binding, 40), stock: clean(r.availability, 40), price: money(r.product_SalePrice) });
  }
  return rows;
}

// The book's own page adds what the search leaves out: language, every author, the subtitle and the live price.
export function parseBook(html) {
  const text = join(html);
  const at = text.search(/\{"productId":\d+,"productTitle"/);
  const r = at < 0 ? null : object(text, at);
  if (!r || !isIsbn(r.iSBN13)) return null;
  return {
    isbn: r.iSBN13, title: clean(r.productTitle), subtitle: clean(r.subtitle), slug: clean(r.productTitleUrl, 120),
    authors: [r.authorName1, r.authorName2, r.authorName3, r.authorName4, r.authorName5].map((a) => clean(a, 80)).filter(Boolean),
    publisher: clean(r.publisherName, 80), language: clean(r.language, 30), format: clean(r.binding, 40),
    stock: r.isInStock === 1 && !/out of stock/i.test(r.availability ?? ''), price: money(r.actualPrice), days: clean(r.shippingTime, 12),
  };
}
