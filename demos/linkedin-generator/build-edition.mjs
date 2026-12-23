// The gate between a drafted edition and the public site. Plain code, no AI.
//   node build-edition.mjs draft.json articles/   checks a draft against the articles, then writes edition.json
//   node build-edition.mjs --check                rechecks the published edition.json (run on every push)
// articles/ holds one <story id>.txt per story: the article's own text. It is never committed.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractNumbers, sameNumber, checkDraft, lintVoice, anglesDistinct } from './checker.js';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, 'edition.json');

export function problems(edition, articleOf = null, today = null, previous = null) {
  const out = [];
  const bad = (where, what) => out.push(`${where}: ${what}`);
  const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d));
  if (!isDate(edition.date)) bad('edition', 'date must be YYYY-MM-DD');
  if (today && edition.date !== today) bad('edition', `date is ${edition.date}, today is ${today}`);
  const S = edition.stories || [];
  // The first 5 stories are the main set. The next 5, if present, sit behind "Show me 5 more".
  if (S.length !== 5 && S.length !== 10) bad('edition', `${S.length} stories, needs 5 or 10`);
  for (const k of ['id', 'url', 'title']) if (new Set(S.map((s) => s[k])).size !== S.length) bad('edition', `two stories share a ${k}`);
  for (const set of [S.slice(0, 5), S.slice(5)]) if (new Set(set.map((s) => s.beat)).size !== set.length) bad('edition', 'two stories in one set share a beat');
  if (previous && previous.date !== edition.date) {
    const old = new Set(previous.stories.map((s) => s.url));
    for (const s of S) if (old.has(s.url)) bad(s.id, 'was in the previous edition');
  }

  for (const s of S) {
    if (!/^[a-z0-9-]{3,40}$/.test(s.id || '')) bad(s.id, 'id must be lower-case letters, digits and hyphens');
    if (!/^https:\/\/[^\s"<>]+$/.test(s.url || '')) bad(s.id, 'needs an https link');
    for (const k of ['title', 'source', 'why', 'beat']) if (!s[k] || s[k].length > 200) bad(s.id, `${k} is missing or too long`);
    const age = (Date.parse(edition.date) - Date.parse(s.date)) / 864e5;
    if (!isDate(s.date) || !(age >= 0 && age <= 8)) bad(s.id, `article date ${s.date} is not within 8 days of the edition`);
    if (!(s.claims?.length >= 3)) bad(s.id, 'needs at least 3 claims');

    if (articleOf) {
      const text = articleOf(s.id);
      if (!text || text.length < 600) { bad(s.id, 'article text is missing or too short to check against'); continue; }
      const inArticle = extractNumbers(text);
      for (const c of s.claims) for (const n of extractNumbers(c)) if (!inArticle.some((q) => sameNumber(n, q))) bad(s.id, `"${n.raw}" is not in the article (claim: ${c})`);
      // Claims are our own words. A long run copied from the article is not.
      const norm = (t) => t.toLowerCase().replace(/[^a-z0-9.% ]+/g, ' ').replace(/\s+/g, ' ').trim();
      const body = norm(text);
      for (const c of [...s.claims, ...s.angles.map((a) => a.post)]) {
        const w = norm(c).split(' ');
        for (let i = 0; i + 12 <= w.length; i++) if (body.includes(w.slice(i, i + 12).join(' '))) { bad(s.id, `copies 12 words from the article: "${w.slice(i, i + 12).join(' ')}"`); break; }
      }
    }

    if (!anglesDistinct(s.angles || [])) bad(s.id, 'needs 3 angles of different types that do not repeat each other');
    (s.angles || []).forEach((a, i) => {
      const where = `${s.id} post ${i + 1}`;
      const r = checkDraft(a.post || '', (s.claims || []).map((quote) => ({ quote })), null);
      for (const n of r.numbers) if (n.status === 'flagged') bad(where, `"${n.raw}" is not in the claims`);
      for (const v of lintVoice(a.post || '')) bad(where, v);
      const words = (a.post || '').replace(/#\w+/g, '').trim().split(/\s+/).length;
      if (words < 90 || words > 240) bad(where, `${words} words, needs 90 to 240`);
      if (/[<>]/.test(a.post)) bad(where, 'contains < or >');
    });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, dir] = process.argv.slice(2);
  const checkOnly = file === '--check';
  const edition = JSON.parse(readFileSync(checkOnly ? OUT : file, 'utf8'));
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const read = (id) => { try { return readFileSync(join(dir, `${id}.txt`), 'utf8'); } catch { return ''; } };
  if (!checkOnly && !dir) { console.error('Usage: node build-edition.mjs draft.json articles/'); process.exit(2); }
  let previous = null;
  try { previous = JSON.parse(readFileSync(OUT, 'utf8')); } catch { /* first edition */ }
  const found = problems(edition, checkOnly ? null : read, checkOnly ? null : today, checkOnly ? null : previous);
  if (found.length) { console.error(found.map((p) => `FAIL  ${p}`).join('\n')); console.error(`\n${found.length} problems. Nothing written.`); process.exit(1); }
  const numbers = edition.stories.flatMap((s) => s.angles).reduce((n, a) => n + extractNumbers(a.post).length, 0);
  if (!checkOnly) writeFileSync(OUT, `${JSON.stringify({ ...edition, checked: { numbers, posts: edition.stories.length * 3 } }, null, 1)}\n`);
  console.log(`OK  ${edition.date}: ${edition.stories.length} stories, ${edition.stories.length * 3} posts, ${numbers} numbers traced${checkOnly ? '' : ' to the articles. Wrote edition.json'}`);
}
