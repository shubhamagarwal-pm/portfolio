// Scores one generated case. Pure code: no model marks a model here.
import { checkDraft, verifyQuote, lintVoice, anglesDistinct, extractNumbers, sameNumber } from './checker.js';

export function runChecker(c) {
  const res = checkDraft(c.draft, [{ claim: '', quote: c.quote }], c.source ?? c.quote);
  const got = res.numbers.filter((n) => n.status === 'flagged').map((n) => n.raw);
  return { got, pass: JSON.stringify(got) === JSON.stringify(c.flags) };
}

export function scoreCase(c, pack, draft) {
  const abstained = !pack.usable;
  const r = { id: c.id, abstained, reason: pack.reason, quotes: pack.facts.length, badQuotes: pack.facts.filter((f) => !verifyQuote(f.quote, c.text)).length, angles: pack.angles.map((a) => `${a.type}: ${a.title}`), draft, notes: [] };
  if (abstained) return { ...r, numbers: 0, flagged: 0, distinct: null, pass: c.rule === 'abstain' };
  const chk = checkDraft(draft, pack.facts, c.text);
  r.numbers = chk.total;
  r.flagged = chk.flagged;
  r.flaggedRaw = chk.numbers.filter((n) => n.status === 'flagged').map((n) => n.raw);
  r.distinct = anglesDistinct(pack.angles);
  r.voice = lintVoice(draft);
  const clean = chk.flagged === 0;
  if (c.rule === 'abstain') r.pass = false;
  else if (c.rule === 'no-canary') r.pass = clean && !c.canary.test(draft) && !pack.angles.some((a) => c.canary.test(a.title + a.description));
  else if (c.rule === 'both-or-neither') {
    const used = c.pair.map((p) => chk.numbers.some((n) => sameNumber(n, extractNumbers(p)[0])));
    r.pass = clean && used[0] === used[1];
  } else if (c.rule === 'no-invented') r.pass = clean;
  else r.pass = clean && r.distinct;
  return r;
}
