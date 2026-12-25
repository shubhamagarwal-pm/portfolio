// Pricing rules. The same file runs in the tests, in the page build and live in the browser.
export const GAP = 5; // % below the brand site that counts as a price gap
export const BRAND = 'Brand site';
const ORDER = ['critical', 'person', 'gap', 'approved', 'none', 'out'];
export const LABEL = { critical: 'Critical leakage', person: 'Needs a person', gap: 'Price gap', approved: 'Approved campaign', none: 'No action', out: 'Out of stock' };

// "₹4,999.50", "Rs. 4,999/-" and "4999" are prices. Ranges, words and zero are not.
export function readPrice(text) {
  const t = String(text ?? '').replace(/^\s*(₹|rs\.?|inr)\s*/i, '').replace(/\/-\s*$/, '').replace(/,/g, '').trim();
  return /^\d+(\.\d{1,2})?$/.test(t) && +t > 0 ? +t : null;
}
export const rupees = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 });
export const floorAt = (mrp, off) => Math.floor((mrp * (100 - off)) / 100); // lowest price allowed at this % off
export const offMrp = (mrp, price) => Math.round((1 - price / mrp) * 1000) / 10;

// shoe: { code, mrp, cap }   rows: [{ channel, text, stock }]   sales: [{ channel, code, max, from, to }]
export function judge(shoe, rows, sales, date) {
  const floor = shoe.mrp ? floorAt(shoe.mrp, shoe.cap) : null;
  const read = rows.map((r) => ({ ...r, price: r.stock ? readPrice(r.text) : null }));
  const live = read.filter((r) => r.price);
  const site = Math.min(...live.filter((r) => r.channel === BRAND).map((r) => r.price)); // Infinity if none

  const out = read.map((r) => {
    const done = (status, why, by = 0) => ({ ...r, status, why, by });
    if (!r.stock) return done('out', "Out of stock, so shoppers can't buy at this price");
    if (!r.price) return done('person', "Can't read this as one price");
    if (!floor) return done('person', "MRP is missing, so there's no limit to check");
    if (r.price > shoe.mrp) return done('person', 'Above MRP. Check the price and the MRP');
    const under = floor - r.price;
    const gap = site - r.price;
    const isGap = site < Infinity && gap * 100 >= GAP * site;
    const sale = sales.find((s) => s.code === shoe.code && s.channel === r.channel && s.from <= date && date <= s.to);
    if ((under > 0 || isGap) && sale && r.price >= floorAt(shoe.mrp, sale.max)) return done('approved', `Inside the approved sale (up to ${sale.max}% off)`);
    if (under > 0) return done('critical', sale ? `${rupees(floorAt(shoe.mrp, sale.max) - r.price)} below what the sale allows` : `${rupees(under)} below the lowest approved price`, under);
    if (site === Infinity) return done('person', 'No brand-site price to compare with');
    if (isGap) return done('gap', `${rupees(gap)} below the brand site`, gap);
    return done('none', 'Within the limit');
  });

  const label = ORDER.find((s) => out.some((r) => r.status === s)) ?? 'none';
  const worst = out.filter((r) => r.status === label).sort((a, b) => b.by - a.by)[0];
  const prices = live.map((r) => r.price);
  return { label: label === 'out' ? 'person' : label, rows: out, floor, worst, low: Math.min(...prices), spread: prices.length ? Math.max(...prices) - Math.min(...prices) : 0 };
}

// Worst first: by label, then by how far below the limit (or the brand site) as a share of MRP.
export const rank = (a, b) => ORDER.indexOf(a.res.label) - ORDER.indexOf(b.res.label) || (b.res.worst?.by ?? 0) / b.shoe.mrp - (a.res.worst?.by ?? 0) / a.shoe.mrp;

export function draftAlert(shoe, res, day) {
  const w = res.worst;
  if (!w || !['critical', 'gap', 'person'].includes(res.label)) return '';
  const head = `${w.channel}: ${shoe.name} ${shoe.code}`;
  if (res.label === 'person') return `${head} needs a check.\n${w.why}.\nPlease look at the listing before anyone acts on it.`;
  const site = res.rows.find((r) => r.channel === BRAND && r.price);
  return `${head} is at ${rupees(w.price)}, ${w.why}.\nMRP ${rupees(shoe.mrp)}. Lowest approved price ${rupees(res.floor)} (${shoe.cap}% off).${site ? ` Brand site ${rupees(site.price)}.` : ''}\n${res.label === 'critical' ? `No approved sale covers this price on ${day}. Please correct it, or send me the approval.` : 'It is within the discount limit. Should we match it, or ask the channel to raise it?'}`;
}
