#!/usr/bin/env node
// The gate. Claude finds and reads pages; this decides which prices count and does all the maths.
//   node parity.mjs start RUN.json JQ8502 8 [max % off]
//   node parity.mjs add RUN.json < listing.json      (stamps the read time itself; run it right after reading the page)
//   node parity.mjs report RUN.json
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const MAX_AGE_MIN = 15, GAP = 5, MAX_PAGES = 8;
const SITES = { adidas: 'adidas.co.in', Flipkart: 'flipkart.com', Myntra: 'myntra.com', AJIO: 'ajio.com', Amazon: 'amazon.in' };
const BRAND = 'adidas';
const CODE = /^([A-Z]{2}\d{4}|[A-Z]\d{5})$/;

const num = (t) => { const s = String(t ?? '').replace(/₹|rs\.?|inr/gi, '').replace(/\/-\s*$/, '').replace(/[,\s]/g, ''); return /^\d+(\.\d{1,2})?$/.test(s) && +s > 0 ? +s : null; };
const rupees = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const ist = (t) => new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) + ' IST';
// Whole numbers in a quote: "₹8 249.00" and "8,249" both count as 8249; "8,249" doesn't contain 249.
const numbersIn = (q) => (String(q ?? '').match(/\d{1,3}(?:[,\s]\d{2,3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?/g) ?? []).map((x) => +x.replace(/[,\s]/g, ''));
const onSite = (l) => { try { const u = new URL(l.url); const d = SITES[l.channel]; return u.protocol === 'https:' && !!d && (u.hostname === d || u.hostname.endsWith('.' + d)); } catch { return false; } };

function judge(l, run, now) {
  const is = (status, why) => ({ ...l, status, why, value: num(l.price) });
  if (!onSite(l)) return is('wrong site', "Not the store's own page");
  const code = String(l.code ?? '').trim().toUpperCase();
  if (code && code !== run.code) return is('different shoe', `Page says ${code}`);
  if (!code && l.colourMatch === false) return is('different shoe', 'Different colour');
  if (!code && l.colourMatch !== true) return is('needs a person', "No code, and the colour wasn't checked");
  const age = (now - Date.parse(l.readAt)) / 60000;
  if (l.copy !== 'fresh') return is('not live', l.copy === 'stored' ? 'The page read was a stored copy' : "Can't confirm the page read was fresh");
  if (!(age >= -1 && age <= MAX_AGE_MIN)) return is('not live', `Not read in the last ${MAX_AGE_MIN} minutes`);
  const price = num(l.price), mrp = num(l.mrp);
  if (!price || !numbersIn(l.quote).includes(price)) return is('needs a person', "The price isn't in the quoted page text");
  if (mrp && price > mrp) return is('needs a person', 'Above MRP. Often an import seller');
  if (l.stock === 'out') return is('out of stock', "Can't be bought");
  if (l.size !== 'all' && String(l.size) !== String(run.size)) return is('other size', `Price shown is for size ${l.size}`);
  if (l.stock !== 'in') return is('needs a person', "Stock isn't stated");
  return is('live', code ? 'Same code' : 'Same model and colour, no code shown');
}

export function report(run, now = Date.now()) {
  const listings = run.listings.map((l) => judge(l, run, now));
  const live = listings.filter((l) => l.status === 'live');
  const site = live.filter((l) => l.channel === BRAND).sort((a, b) => a.value - b.value)[0];
  const others = live.filter((l) => l.channel !== BRAND).sort((a, b) => a.value - b.value);
  const mrp = num(site?.mrp);
  const floor = run.maxOff != null && mrp ? Math.floor((mrp * (100 - run.maxOff)) / 100) : null;
  let verdict = 'not enough live prices', line = 'I need a live price from adidas and at least one other store. No gap is shown.';
  if (site && others.length) {
    const low = others[0], diff = site.value - low.value;
    const under = floor ? live.filter((l) => l.value < floor) : [];
    if (under.length) { verdict = 'below limit'; line = under.map((l) => `${l.channel} is ${rupees(floor - l.value)} below your limit of ${rupees(floor)}`).join('. ') + '.'; }
    else if (diff * 100 >= GAP * site.value) { verdict = 'gap'; line = `${low.channel} is ${rupees(diff)} (${((diff / site.value) * 100).toFixed(1)}%) below adidas.`; }
    else { verdict = 'no gap'; line = diff > 0 ? `${low.channel} is ${rupees(diff)} below adidas, under the ${GAP}% mark.` : diff < 0 ? `adidas is the cheapest, by ${rupees(-diff)}.` : 'The lowest prices are the same.'; }
  }
  return { verdict, line, listings };
}

function print(run) {
  const r = report(run);
  const cell = (t) => String(t ?? '').replace(/[|\n\r<>]/g, ' ');
  console.log(`**${cell(run.shoe?.name ?? run.code)}** (${run.code}), size ${run.size}\n\nResult: ${r.verdict}. ${r.line}\n`);
  console.log('| Store | Price | Read at | Status | Why |\n|---|---|---|---|---|');
  for (const l of r.listings) console.log(`| [${cell(l.channel)}](${onSite(l) ? encodeURI(l.url) : '#'}) | ${l.status === 'live' ? rupees(l.value) : 'not used'} | ${ist(l.readAt)} | ${l.status} | ${cell(l.why)} |`);
  for (const [c, why] of Object.entries(run.missing ?? {})) console.log(`| ${cell(c)} | none | | not found | ${cell(why)} |`);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, file, ...a] = process.argv.slice(2);
  const fail = (m) => { console.error(m); process.exit(1); };
  if (!file || !['start', 'add', 'missing', 'report'].includes(cmd)) fail('Use: start | add | missing | report, then the run file');
  if (cmd === 'start') {
    const code = String(a[0] ?? '').trim().toUpperCase();
    if (!CODE.test(code)) fail(`"${a[0]}" isn't a valid adidas article code, such as JQ8502 or B75807`);
    if (!/^\d{1,2}(\.5)?$/.test(a[1] ?? '')) fail('Give a UK size, such as 8');
    const maxOff = a[2] === undefined ? null : +a[2];
    if (maxOff !== null && !(maxOff >= 0 && maxOff < 100)) fail('The limit must be a % from 0 to 99');
    writeFileSync(file, JSON.stringify({ code, size: a[1], maxOff, startedAt: new Date().toISOString(), listings: [], missing: {} }, null, 1));
    console.log(`Started ${code}, size ${a[1]}`);
  } else {
    const run = JSON.parse(readFileSync(file, 'utf8'));
    if (cmd === 'report') print(run);
    if (cmd === 'missing') { run.missing[a[0]] = a.slice(1).join(' ') || 'No matching listing'; writeFileSync(file, JSON.stringify(run, null, 1)); }
    if (cmd === 'add') {
      if (run.listings.length >= MAX_PAGES) fail(`Stop: ${MAX_PAGES} pages is the limit for one run`);
      const l = JSON.parse(readFileSync(0, 'utf8'));
      l.readAt = new Date().toISOString(); // never trust a time written by the model
      if (l.shoe) { run.shoe = l.shoe; delete l.shoe; }
      run.listings.push(l);
      writeFileSync(file, JSON.stringify(run, null, 1));
      const j = judge(l, run, Date.now());
      console.log(`${l.channel}: ${j.status}. ${j.why}. ${MAX_PAGES - run.listings.length} pages left`);
    }
  }
}
