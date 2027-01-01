// TEST ONLY, on a preview branch: reads a fixed list of product pages, to label the 30 test cases. Delete before merging.
import { parseBook, bookUrl } from './shop-test.js';
const IDS = ["9781847941831", "9780593189641", "9780735211292", "9780007281435", "9780307268198", "9788184306330", "9781786330895", "9781947783775", "9781524763145", "9781501135910", "9781534401198", "9781534401181", "9781398536418", "9781398527492", "9780061339202", "9780374275631", "9781476733500", "9781846041242", "9781846042843", "9781844132393", "9780807092156", "9788183860697", "9780198826736", "9789815266887", "9789815202120", "9781802063059", "9788124800195", "9781472105875", "9789356296374", "9789391629311"];
export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  if (url.hostname === 'shubhamagarwal-pm.pages.dev') return new Response('preview only', { status: 404 });
  const i = Math.max(0, Math.min(99, parseInt(url.searchParams.get('i')) || 0)) * 5;
  const out = await Promise.all(IDS.slice(i, i + 5).map(async (id) => {
    try {
      const r = await fetch(bookUrl(id), { headers: { 'User-Agent': 'ShubhamPortfolioPriceTest/1.0 (+https://shubhamagarwal-pm.pages.dev)', Accept: 'text/html' }, signal: AbortSignal.timeout(9000), cf: { cacheTtl: 0 } });
      const b = parseBook(await r.text());
      return b ? Object.values(b) : [id, r.status, 'not read'];
    } catch (e) { return [id, 0, String(e)]; }
  }));
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
