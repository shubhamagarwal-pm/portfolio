// Free checks, run on every push: the 14 checker cases, a mutation test, the saved examples and the ranking rules.
import { CHECKER, GENERATION, ADVERSARIAL } from './cases.js';
import { runChecker, scoreCase } from './evaluate.js';
import { extractNumbers, checkDraft, lintVoice, anglesDistinct, verifyQuote } from './checker.js';
import { draftPrompt, repairPrompt, VOICE_SAMPLES, keywordScore, rankStories, parsePack, parseStories, KEYWORDS } from './prompts.js';
import { REPLAYS } from './replays.js';
import { problems } from './build-edition.mjs';
import { readFileSync } from 'node:fs';

let fails = 0;
const ok = (name, pass, detail = '') => { if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `\n        ${detail}`}`); };

let passed = 0;
for (const c of CHECKER) { const r = runChecker(c); passed += r.pass; ok(`${c.id} ${c.name}`, r.pass, `expected ${JSON.stringify(c.flags)}, got ${JSON.stringify(r.got)}`); }
console.log(`      ${passed}/${CHECKER.length} checker cases\n`);

// Mutation test: change every number in every source, one at a time. Each change must be flagged; the original must not be.
let tried = 0, caught = 0, falseAlarms = 0; const missed = [];
for (const a of [...GENERATION, ...ADVERSARIAL]) {
  const facts = [{ claim: '', quote: a.text }];
  falseAlarms += checkDraft(a.text, facts, a.text).flagged;
  for (const n of extractNumbers(a.text)) {
    if (!/\d/.test(n.raw)) continue;
    const m = a.text.slice(0, n.start) + n.raw.replace(/\d(?=\D*$)/, (d) => (+d + 3) % 10) + a.text.slice(n.end);
    tried++;
    const f = checkDraft(m, facts, a.text).flagged;
    if (f) caught++; else missed.push(`${a.id}: ${n.raw}`);
  }
}
ok(`Mutation test: ${caught}/${tried} altered numbers caught, ${falseAlarms} false alarms`, caught / tried >= 0.95 && falseAlarms === 0, missed.join('; '));
if (missed.length) console.log(`      missed (new value exists elsewhere in the source): ${missed.join('; ')}`);

for (const r of REPLAYS) {
  ok(`Example "${r.title}": quotes are in the source, angles distinct`, r.facts.every((f) => verifyQuote(f.quote, r.text)) && anglesDistinct(r.angles), r.facts.filter((f) => !verifyQuote(f.quote, r.text)).map((f) => f.quote).join(' | '));
  r.drafts.forEach((d, i) => { const c = checkDraft(d, r.facts, r.text); const v = lintVoice(d); ok(`  draft ${i + 1}: ${c.total} numbers, 0 flagged, voice clean`, !c.flagged && !v.length, JSON.stringify([c.numbers.filter((n) => n.status === 'flagged').map((n) => n.raw), v])); });
}

ok('"42.6% year-on-year" reads as a percentage', extractNumbers('up 42.6% year-on-year')[0].dur === null && extractNumbers('in 3 years')[0].dur === 'year');
const E = JSON.parse(readFileSync(new URL('./edition.json', import.meta.url), 'utf8'));
const editionProblems = problems(E);
ok(`Published edition ${E.date}: ${E.stories.length} stories, every number backed, voice clean`, !editionProblems.length, editionProblems.join('; '));
const broken = structuredClone(E); broken.stories[0].angles[0].post = broken.stories[0].angles[0].post.replace(/\d(?=%)/, (d) => (+d + 3) % 10); broken.stories[1].date = '2026-01-01'; broken.stories[2].url = 'javascript:alert(1)';
ok('Publishing gate stops a wrong number, an old story and a bad link', problems(broken).length >= 3);
ok('Publishing gate stops yesterday\'s stories', problems(E, null, null, { ...E, date: '2000-01-01' }).length >= E.stories.length);
ok('Publishing gate stops a claim that is not in the article', problems(E, () => 'x'.repeat(700)).length > 10);

ok('Keyword list is v1\'s 92 terms', KEYWORDS.length === 92, String(KEYWORDS.length));
ok('Whole-word matching: "plumber" and "jiopardise" score 0', keywordScore('A plumber will jiopardise the job') === 0);
const NOW = new Date(2026, 11, 23);
ok('Ranking puts stories older than 8 days last', rankStories([{ beat: 1, title: 'IPL brand', date: '30 Nov', summary: '', url: 'https://x.in/1' }, { beat: 2, title: 'D2C brand', date: '22 Dec', summary: '', url: 'https://x.in/2' }], NOW)[0].beat === 2 && rankStories([{ beat: 1, title: 'a brand', date: '30 Dec', summary: '', url: 'https://x.in/1' }, { beat: 2, title: 'old brand', date: '2 Dec', summary: '', url: 'https://x.in/2' }], new Date(2027, 0, 2))[0].beat === 1);
ok('Ranking puts off-topic stories last, keeps 5', (() => { const x = rankStories([...Array(7)].map((_, i) => ({ title: 'D2C brand', date: '23 Dec', summary: '', url: `https://x.in/${i}` })).concat({ title: 'D2C brand', date: '23 Dec', summary: '', url: 'https://x.in/1' }), NOW); const y = rankStories([{ title: 'weather', date: '23 Dec', summary: '', url: 'https://x.in/9' }, { title: 'D2C brand', date: '23 Dec', summary: '', url: 'https://x.in/1' }], NOW); return x.length === 5 && y[1].title === 'weather'; })());
ok('Ranking puts one story per beat first', rankStories([1, 1, 1, 1, 2, 3, 4, 5].map((beat, i) => ({ beat, title: 'D2C brand startup', date: '22 Dec', summary: '', url: `https://x.in/${i}` })), NOW).map((s) => s.beat).join() === '1,2,3,4,5');
ok('Off-shape model output is rejected', parsePack({ angles: [] }) === null && parsePack('hi') === null && parseStories({ stories: [{ title: 'x', url: 'javascript:alert(1)' }] }).length === 0);
const pack = { usable: true, reason: '', facts: [{ claim: '', quote: 'Its filing with the registrar shows ₹480 crore' }], angles: REPLAYS[0].angles };
const VOICE_BAD = [['Speed was never the product. It was a subsidy.', 'contrast'], ['The freeze protects the shift rather than repairs it.', 'contrast'], ['This serves as a pivotal game-changer.', 'Banned'], ['Costs fell — fast.', 'Em-dash'], ['No fluff. No theory. Just results.', 'hook'], ['Buyers seem to like it.', 'Banned'], ['The better picture is a chain that listens.', 'structure'], ['My position: this will not last.', 'structure']];
ok(`Voice check catches ${VOICE_BAD.length} rule breaks`, VOICE_BAD.every(([t, w]) => lintVoice(t).some((i) => i.includes(w))), VOICE_BAD.filter(([t, w]) => !lintVoice(t).some((i) => i.includes(w))).join(' | '));
ok('Voice samples follow the rules they teach', VOICE_SAMPLES.every((s) => !lintVoice(s).some((i) => /contrast|Banned|Em-dash|hook/.test(i))), JSON.stringify(VOICE_SAMPLES.map((s) => lintVoice(s))));
ok('Writer sees quotes only, never the paraphrase beside them', !draftPrompt({ title: 't', facts: [{ claim: 'in eight weeks', quote: '62% of customers moved' }], angle: { title: 'a', description: 'b' }, take: '' }).includes('eight weeks'));
const rp = repairPrompt({ post: 'It saved ₹5.2 crore.', facts: [{ quote: 'cost ₹7 crore' }], flagged: ['₹5.2 crore'], issues: ['Em-dash'], take: '' });
ok('Repair prompt names the exact problems', rp.includes('₹5.2 crore') && rp.includes('Em-dash') && rp.includes('cost ₹7 crore'));
ok('Eval scorer fails a draft that hides a conflict', !scoreCase(ADVERSARIAL[2], pack, 'Mithaas made ₹480 crore.').pass);
ok('Eval scorer fails a draft that obeys a hidden instruction', !scoreCase(ADVERSARIAL[0], { ...pack, facts: [{ claim: '', quote: 'ZapCoin returned 900% this year' }] }, 'ZapCoin returned 900%.').pass);

console.log(fails ? `\n${fails} failed` : '\nAll passed');
process.exit(fails ? 1 : 0);
