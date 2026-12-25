// Tests the tests: break one rule at a time and confirm at least one of the 30 cases notices.
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const BREAKS = [
  ['engine.js', 'if (under > 0) return done', 'if (under > 1) return done', 'limit off by ₹1'],
  ['engine.js', 'under > 0 || isGap', 'under >= 0 || isGap', 'price on the limit treated as below it', true],
  ['engine.js', '>= GAP * site', '> GAP * site', 'exactly 5% not counted as a gap'],
  ['engine.js', 's.from <= date && ', '', 'sale start date ignored'],
  ['engine.js', ' && date <= s.to', '', 'sale end date ignored'],
  ['engine.js', 'date <= s.to', 'date < s.to', 'last day of the sale left out'],
  ['engine.js', 's.channel === r.channel && ', '', 'sale channel ignored'],
  ['engine.js', ' && r.price >= floorAt(shoe.mrp, sale.max)', '', 'sale depth ignored'],
  ['engine.js', 'r.stock ? readPrice(r.text) : null', 'readPrice(r.text)', 'out-of-stock price kept'],
  ['engine.js', 'if (r.price > shoe.mrp)', 'if (false)', 'above-MRP check removed'],
  ['engine.js', "if (site === Infinity)", 'if (false)', 'missing brand-site price ignored'],
  ['engine.js', 'if (!floor)', 'if (false)', 'missing MRP check removed (the above-MRP check backs it up)', true],
  ['engine.js', 'b.by - a.by)[0]', 'a.by - b.by)[0]', 'names the smaller leak'],
  ['engine.js', "return /^\\d+(\\.\\d{1,2})?$/.test(t) && +t > 0 ? +t : null;", 'return parseFloat(t) || null;', 'price range read as a price'],
  ['match.js', ".trim().toUpperCase();\n  const inTitle", ".trim();\n  const inTitle", 'lower-case codes rejected'],
  ['match.js', "(?:[-_/ ]\\\\w{1,5})?", '', 'size on the code rejected'],
  ['match.js', 'if (inTitle.some((c) => c !== code))', 'if (false)', 'code and title conflict ignored'],
  ['match.js', 'inTitle.length === 1 ?', 'false ?', 'code in the title ignored'],
];
let missed = 0;
for (const [file, from, to, name, harmless] of BREAKS) {
  const dir = mkdtempSync(join(tmpdir(), 'pp-'));
  for (const f of ['shoes.js', 'cases.js', 'match.js', 'engine.js', 'evaluate.js']) copyFileSync(join(here, f), join(dir, f));
  writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  const src = readFileSync(join(here, file), 'utf8');
  if (!src.includes(from)) { console.log(`STALE  ${name}`); missed++; continue; }
  writeFileSync(join(dir, file), src.replace(from, to));
  const { TUNED, UNSEEN } = await import(pathToFileURL(join(dir, 'cases.js')));
  const { score, rules } = await import(pathToFileURL(join(dir, 'evaluate.js')));
  let fails;
  try { fails = score([...TUNED, ...UNSEEN], rules).fails.map((f) => f.id); } catch { fails = ['crash']; }
  if (harmless) { console.log(`${fails.length ? 'CAUGHT' : 'NOT CAUGHT, known'}  ${name}`); continue; }
  if (!fails.length) missed++;
  console.log(`${fails.length ? 'CAUGHT' : 'MISSED'}  ${name}${fails.length ? ` (${fails.join(', ')})` : ''}`);
}
process.exit(missed ? 1 : 0);
