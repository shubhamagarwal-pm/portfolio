import { SHOES } from './shoes.js';
import { matchCode } from './match.js';
import { judge, readPrice, floorAt } from './engine.js';

const setup = (c) => c.shoes.map((s) => (typeof s === 'string' ? SHOES.find((x) => x.code === s) : s));
export const saleRow = ([channel, code, max, from, to]) => ({ channel, code, max, from, to });

// Full rules: match every listing to a shoe, then judge each shoe.
export function rules(c) {
  const shoes = setup(c);
  const known = new Set([...SHOES, ...shoes].map((s) => s.code));
  const onList = new Set(shoes.map((s) => s.code));
  const found = c.listings.map((l) => matchCode(l[1], l[2], known));
  const got = { labels: {}, rows: [], prices: [], worst: undefined, tied: found.map((m) => onList.has(m.code)) };
  found.forEach((m, i) => { if (!onList.has(m.code)) { got.rows[i] = m.person ? 'person' : 'other'; got.prices[i] = null; } });
  for (const shoe of shoes) {
    const at = found.flatMap((m, i) => (m.code === shoe.code ? [i] : []));
    const r = judge(shoe, at.map((i) => ({ channel: c.listings[i][0], text: c.listings[i][3], stock: !!c.listings[i][4] })), c.sales.map(saleRow), c.date);
    got.labels[shoe.code] = r.label;
    r.rows.forEach((x, k) => { got.rows[at[k]] = x.status; got.prices[at[k]] = x.price; });
    if (['critical', 'gap'].includes(r.label)) got.worst = r.worst.channel;
  }
  return got;
}

// Baseline: a spreadsheet lookup. Exact code, one discount limit, nothing else.
export function sheet(c) {
  const got = { labels: {}, rows: [], prices: [], worst: undefined, tied: [] };
  const shoes = setup(c);
  for (const s of shoes) got.labels[s.code] = 'none';
  c.listings.forEach(([channel, code, , text], i) => {
    const s = shoes.find((x) => x.code === code);
    const price = s ? readPrice(text) : null;
    const bad = s && price && s.mrp && price < floorAt(s.mrp, s.cap);
    got.rows[i] = !s ? 'other' : bad ? 'critical' : 'none';
    got.prices[i] = price;
    got.tied[i] = !!s;
    if (bad) { got.labels[s.code] = 'critical'; got.worst = channel; }
  });
  return got;
}

// The listings that must not be tied to a shoe on the list (case id: position). All others should be.
const UNTIED = { T15: 1, T16: 1, T17: 1, U10: 2 };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const RANK = ['critical', 'person', 'gap', 'approved', 'none'];

export function score(cases, method) {
  const t = { cases: cases.length, passed: 0, fails: [], prices: [0, 0], match: [0, 0], label: {}, falseCritical: 0, silentMiss: 0, needlessPerson: 0 };
  for (const l of RANK) t.label[l] = { tp: 0, fp: 0, fn: 0 };
  for (const c of cases) {
    const g = method(c);
    // The case label is the worst thing the user is shown, including listings that couldn't be matched.
    const top = (x) => RANK.find((l) => Object.values(x.labels).includes(l) || (l === 'person' && x.rows.includes('person')));
    const want = top(c.want), got = top(g);
    if (want === got) t.label[want].tp++; else { t.label[got].fp++; t.label[want].fn++; }
    if (got === 'critical' && want !== 'critical') t.falseCritical++;
    if (want === 'critical' && !['critical', 'person'].includes(got)) t.silentMiss++;
    if (got === 'person' && want !== 'person') t.needlessPerson++;
    c.want.prices.forEach((p, i) => { t.prices[1]++; if (p === (g.prices[i] ?? null)) t.prices[0]++; });
    // Match precision: of the listings tied to a shoe, how many belonged to it?
    c.listings.forEach((_, i) => { if (g.tied[i]) { t.match[1]++; if (UNTIED[c.id] !== i) t.match[0]++; } });
    const ok = same(g.labels, c.want.labels) && same(g.rows, c.want.rows) && same(g.prices.map((p) => p ?? null), c.want.prices) && (!c.want.worst || c.want.worst === g.worst);
    if (ok) t.passed++; else t.fails.push({ id: c.id, name: c.name, want: { l: c.want.labels, r: c.want.rows, p: c.want.prices, w: c.want.worst }, got: { l: g.labels, r: g.rows, p: g.prices, w: g.worst } });
  }
  return t;
}
