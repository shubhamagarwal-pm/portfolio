// Runs on every push, no AI calls: node demos/price-parity/test.mjs [--tuned]
import { TUNED, UNSEEN } from './cases.js';
import { score, rules, sheet } from './evaluate.js';

let failed = 0;
const ok = (name, pass) => { if (!pass) failed++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`); };
const pct = ([a, b]) => `${a}/${b}`;
const show = (name, t) => {
  console.log(`\n${name}: ${t.passed}/${t.cases} cases | matches ${pct(t.match)} | prices ${pct(t.prices)} | false critical ${t.falseCritical} | silent misses ${t.silentMiss} | needless person ${t.needlessPerson}`);
  for (const [l, { tp, fp, fn }] of Object.entries(t.label)) console.log(`   ${l.padEnd(9)} precision ${tp}/${tp + fp}  recall ${tp}/${tp + fn}`);
  for (const f of t.fails) console.log(`   ${f.id} ${f.name}: wanted ${JSON.stringify(f.want)}, got ${JSON.stringify(f.got)}`);
};
const sets = process.argv.includes('--tuned') ? [['Tuned', TUNED, 1]] : [['Tuned', TUNED, 1], ['Unseen', UNSEEN, 0]];
for (const [name, cases, falseMax] of sets) {
  show(`${name}, spreadsheet lookup`, score(cases, sheet));
  const t = score(cases, rules);
  show(`${name}, rules`, t);
  const crit = t.label.critical;
  ok(`${name}: match precision, at most ${falseMax} wrong`, t.match[1] - t.match[0] <= falseMax);
  ok(`${name}: prices at least 95%`, t.prices[0] / t.prices[1] >= 0.95);
  ok(`${name}: critical precision at least 90%`, crit.tp / (crit.tp + crit.fp) >= 0.9);
  ok(`${name}: no silently missed leak`, t.silentMiss === 0);
  ok(`${name}: false critical alerts at most ${falseMax}`, t.falseCritical <= falseMax);
  ok(`${name}: other labels at least 80% precision and recall`, Object.values(t.label).every(({ tp, fp, fn }) => !(tp + fp + fn) || (tp / (tp + fp || 1) >= 0.8 && tp / (tp + fn || 1) >= 0.8)));
}
process.exit(failed ? 1 : 0);
