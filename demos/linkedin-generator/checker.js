// The number check. Plain code, no AI: a model should not mark its own work.
// Used by the demo page and by test.mjs, so the page and the evals run the same code.

const SCALE = { thousand: 1e3, k: 1e3, lakh: 1e5, lac: 1e5, million: 1e6, mn: 1e6, m: 1e6, crore: 1e7, cr: 1e7, billion: 1e9, bn: 1e9, b: 1e9, trillion: 1e12, tn: 1e12, 'lakh crore': 1e12, 'lakh cr': 1e12 };
const WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const CUR = '(?:₹|Rs\\.?|INR|US\\$|\\$|USD|€|EUR|£)';
const SC = '(?:lakh crores?|lakh cr|crores?|cr|lakhs?|lacs?|million|mn|billion|bn|trillion|tn|thousand)';
const UNIT = '(?:%|per ?cent(?!age)\\b|percentage points?\\b|pp\\b|basis points?\\b|bps\\b|x\\b|times\\b)';
const DUR = '(?:seconds?|minutes?|mins?|hours?|days?|weeks?|months?|years?|decades?)(?!-on-)'; // "42.6% year-on-year" is a percentage, not a duration
const NUM = '\\d[\\d,]*(?:\\.\\d+)?';
const HEDGE = /\b(about|around|nearly|almost|roughly|approximately|close to|just under|less than|under|over|more than|just over)\s*$/i;

const curOf = (c) => (!c ? null : /₹|Rs|INR/i.test(c) ? 'INR' : /\$|USD/i.test(c) ? 'USD' : /€|EUR/i.test(c) ? 'EUR' : 'GBP');
const scaleOf = (s) => (s ? SCALE[s.toLowerCase().replace(/\s+/g, ' ').replace(/(crore|lakh|lac)s$/, '$1')] : 1);
const durOf = (d) => (d ? d.toLowerCase().replace(/s$/, '').replace(/^min$/, 'minute') : null);

function unitOf(u) {
  if (!u) return ['count', 1];
  const t = u.toLowerCase();
  if (t === '%' || /^per ?cent$/.test(t)) return ['percent', 1];
  if (/^b/.test(t)) return ['points', 0.01];
  if (/^p/.test(t)) return ['points', 1];
  return ['multiple', 1];
}

/** Every number in a text: {raw, start, end, kind, value, cur, dur, hedge}. */
export function extractNumbers(text) {
  const out = [];
  const taken = new Uint8Array(text.length);
  const add = (start, raw, props) => {
    const end = start + raw.length;
    for (let i = start; i < end; i++) if (taken[i]) return null;
    taken.fill(1, start, end);
    const hedge = text.slice(Math.max(0, start - 16), start).match(HEDGE);
    const n = { raw, start, end, cur: null, dur: null, hedge: hedge ? hedge[1].toLowerCase() : null, ...props };
    out.push(n);
    return n;
  };
  const scan = (src, flags, fn) => { for (const m of text.matchAll(new RegExp(src, flags))) fn(m); };
  const month = (s) => MONTHS.indexOf(s.slice(0, 3).toLowerCase()) + 1;

  // Dates, years, quarters and clock times first, so they aren't read as plain counts.
  scan(`\\b(\\d{1,2})(?:st|nd|rd|th)? (${MONTH})\\b`, 'gi', (m) => add(m.index, m[0], { kind: 'date', value: month(m[2]) * 100 + +m[1] }));
  scan(`\\b(${MONTH}) (\\d{1,2})(?:st|nd|rd|th)?\\b(?![\\d,]|\\.\\d)`, 'gi', (m) => add(m.index, m[0], { kind: 'date', value: month(m[1]) * 100 + +m[2] }));
  scan('\\bFY\\s?(?:20)?(\\d{2})\\b', 'g', (m) => add(m.index, m[0], { kind: 'fiscal year', value: +m[1] }));
  scan('\\bQ([1-4])\\b', 'g', (m) => add(m.index, m[0], { kind: 'quarter', value: +m[1] }));
  scan('\\b(\\d{1,2})(?::(\\d{2}))?\\s?(am|pm)\\b', 'gi', (m) => add(m.index, m[0], { kind: 'time', value: ((+m[1] % 12) + (/p/i.test(m[3]) ? 12 : 0)) * 60 + +(m[2] || 0) }));

  // Digits, with optional currency, scale, unit and duration.
  scan(`(?<![\\w.])(${CUR}\\s*)?(?<![A-Za-z]-)(${NUM})(?:(k|m|b)\\b|[\\s-]*(${SC})\\b)?(?:[\\s-]*(${UNIT}))?(?:[\\s-]+(${DUR})\\b)?(?:(st|nd|rd|th)\\b)?`, 'gi', (m) => {
    const digits = m[2].replace(/,+$/, '');
    const raw = m[2] === digits ? m[0] : m[0].slice(0, m[0].indexOf(m[2]) + digits.length);
    if (/[A-Za-z]/.test(text[m.index + raw.length] || '')) return; // 5G, 4K TV
    const n = parseFloat(digits.replace(/,/g, ''));
    const whole = m[2] === digits;
    const small = whole ? m[3] : null, sc = whole ? m[4] : null, u = whole ? m[5] : null, d = whole ? m[6] : null;
    if (!m[1] && !small && !sc && !u && !d && /^(19|20)\d{2}$/.test(digits)) return void add(m.index, raw, { kind: 'year', value: n });
    const [kind, mult] = m[1] ? ['money', 1] : m[7] && whole ? ['ordinal', 1] : unitOf(u);
    add(m.index, raw, { kind, value: n * scaleOf(small || sc) * mult, cur: curOf(m[1]?.trim()), dur: durOf(d), bare: !small && !sc && !u && !d, scaled: !!(small || sc) });
  });

  // Number words, only where they measure something: "three years", "fifty crore". "Two bets" is prose.
  scan(`\\b(${Object.keys(WORDS).join('|')})(?:-(${Object.keys(WORDS).slice(0, 8).join('|')}|one))?(?:[\\s-]+(${SC})\\b)?(?:[\\s-]+(${UNIT}))?(?:[\\s-]+(${DUR})\\b)?`, 'gi', (m) => {
    if (!m[3] && !m[4] && !m[5]) return;
    const [kind, mult] = unitOf(m[4]);
    add(m.index, m[0], { kind, value: (WORDS[m[1].toLowerCase()] + (m[2] ? WORDS[m[2].toLowerCase()] || 1 : 0)) * scaleOf(m[3]) * mult, dur: durOf(m[5]), scaled: !!m[3] });
  });
  scan('\\b(twice|doubled|doubling|tripled|halved)\\b', 'gi', (m) => add(m.index, m[0], { kind: 'multiple', value: { t: 2, d: 2, h: 0.5 }[m[1][0].toLowerCase()] * (/tripled/i.test(m[1]) ? 1.5 : 1) }));

  out.sort((a, b) => a.start - b.start);
  // Ranges: "19 to 20%" means 19% to 20%; "₹2 to ₹3 crore" means ₹2 crore.
  for (let i = 0; i < out.length - 1; i++) {
    const a = out[i], b = out[i + 1], gap = text.slice(a.end, b.start);
    const between = /\bbetween\s*$/i.test(text.slice(Math.max(0, a.start - 10), a.start));
    if (!a.bare || !(/^\s*(to|-|–)\s*$/.test(gap) || (between && /^\s*and\s*$/.test(gap)))) continue;
    if (!['count', 'money', 'percent', 'points', 'multiple'].includes(b.kind)) continue;
    if (a.kind === 'count') { a.kind = b.kind; a.cur = b.cur; a.dur = b.dur; }
    if (b.scaled && !a.scaled) a.value *= b.value / parseFloat(b.raw.replace(/[^\d.]/g, ''));
  }
  return out;
}

const near = (a, b) => Math.abs(a - b) <= Math.max(Math.abs(a), Math.abs(b)) * 1e-9;

/** Does a number in the draft say the same thing as a number in a quote? */
export function sameNumber(d, q) {
  if (d.kind !== q.kind || d.cur !== q.cur) return false;
  if (d.dur !== q.dur && (d.dur || q.dur)) return false;
  if (near(d.value, q.value)) return true;
  if (!d.hedge || !['money', 'count', 'percent', 'multiple'].includes(d.kind)) return false;
  // Rounding is allowed only when the draft says so ("about ₹2,800 crore"), within 5%, in the right direction.
  if (Math.abs(d.value - q.value) > Math.abs(q.value) * 0.05) return false;
  if (/over|more/.test(d.hedge)) return q.value > d.value;
  if (/under|less|nearly|almost/.test(d.hedge)) return q.value < d.value;
  return true;
}

export const normalise = (s) => String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();

/** Is this quote word for word in the source? Very short quotes prove nothing, so they fail. */
export function verifyQuote(quote, source) {
  const q = normalise(quote).replace(/^["']+|["']+$/g, '');
  return q.length >= 12 && normalise(source).includes(q);
}

/**
 * Check a draft. facts: [{claim, quote}]. source: article text, or null when we don't hold it (live search).
 * take: the writer's own line; numbers in it are theirs to vouch for.
 * status: 'verified' (quote is in the source) | 'quoted' (in a quote we can't confirm) | 'yours' | 'flagged'
 */
export function checkDraft(draft, facts, source = null, take = '') {
  const quotes = facts.map((f) => ({ quote: f.quote, ok: source === null ? null : verifyQuote(f.quote, source), nums: extractNumbers(f.quote) }));
  const mine = extractNumbers(take);
  const numbers = extractNumbers(draft).map((n) => {
    const hit = quotes.find((q) => q.ok !== false && q.nums.some((x) => sameNumber(n, x)));
    if (hit) return { ...n, status: hit.ok ? 'verified' : 'quoted', quote: hit.quote };
    if (mine.some((x) => sameNumber(n, x))) return { ...n, status: 'yours', quote: take };
    return { ...n, status: 'flagged', quote: null };
  });
  const flagged = numbers.filter((n) => n.status === 'flagged').length;
  return { numbers, flagged, total: numbers.length, grounded: numbers.length ? (numbers.length - flagged) / numbers.length : 1, badQuotes: quotes.filter((q) => q.ok === false).length };
}

// ---- Voice rules, from the author's anti-AI writing guide. Rules a regex can judge fairly; the rest live in the prompt. ----
const BANNED = ['delves?', 'underscor(?:e|es|ing)', 'vibrant', 'tapestry', 'interplay', 'intricate', 'garner(?:s|ed)?', 'pivotal', 'showcas(?:e|es|ing)', 'foster(?:s|ing)?', 'aligns? with', 'landscape', 'key (?:driver|factor|insight|takeaway|role|lesson)s?', 'leverag(?:e|es|ing)', 'encompass(?:es)?', 'facilitates?', 'utili[sz]ed?', 'commenced', 'subsequent to', 'prior to', 'in order to', 'serves as', 'stands as', 'testament to', 'plays an? (?:vital|significant|crucial|pivotal) role', 'breathtaking', 'must-visit', 'enduring legacy', 'lasting impact', 'indelible mark', "it's worth noting", "it's important to note", 'moreover', 'furthermore', 'in addition', 'setting the stage', 'marking a shift', 'broader trends', 'game[- ]changer', 'supercharge[sd]?', 'real (?:results|strategy|conversations)', 'highlighting the', 'in summary', 'in conclusion', 'changed everything', "(?:here's|here is) the kicker", 'the best part\\?', "if you're serious about", 'but rather', 'to your (?:success|freedom)', '(?:industry )?experts say', 'observers note', 'sources suggest', 'tends? to', 'seems? to', 'appears? to', 'likely', 'presumably', 'probably'];
const CONTRAST = [
  /\b(?:isn't|is not|not) (?:just |only |simply )?about [^.\n]{1,60}[.,;]\s*(?:it's|it is|but)\b/i,
  /\bnot (?:just|only) [^.\n]{1,60}, but\b/i,
  /\b(?:is|are|was|were)(?:n't| not| never) [^.\n]{1,60}[.,;]\s*(?:it|they|that|this)(?:'s|'re| is| are| was| were)\b/i,
  /\b(?:didn't|did not|don't|do not) [^.\n]{1,50}\.\s*They (?!did|do|had|have)\w+ed? /,
  /\brather than\b/i, /\bnot because [^.\n]{1,60}\.\s*(?:but )?because\b/i,
];

export function lintVoice(draft, take = '') {
  const issues = [];
  const t = draft.replace(/[‘’]/g, "'");
  const prose = t.replace(/"[^"]*"|“[^”]*”/g, '""'); // a quoted source may use any words it likes
  const hit = BANNED.map((w) => prose.match(new RegExp(`(?<!\\w)${w}(?!\\w)`, 'i'))?.[0].toLowerCase()).filter(Boolean);
  if (hit.length) issues.push(`Banned words: ${hit.join(', ')}`);
  if (/—/.test(prose)) issues.push('Em-dash');
  if (/^\s*I\b/.test(t)) issues.push('Opens with "I"');
  if (/\bNo [^.\n]{1,40}\.\s*No [^.\n]{1,40}\./.test(prose)) issues.push('"No X. No Y." hook');
  if (CONTRAST.some((r) => r.test(prose))) issues.push('"Not X, it\'s Y" contrast');
  if (/^\s*(?:[-*•]|\d+\.)\s/m.test(t)) issues.push('Bulleted list');
  if (/\b(here is the turn|here's the turn|the point is plain|so the numbers say this|the better picture|the frustration is|my position|the source (?:gives|says)|here is what (?:the|it|this))\b/i.test(t)) issues.push('Announces its own structure');
  if (!/\?/.test(t)) issues.push('No question for the reader');
  if (!/\b(save|repost|follow|share)\b/i.test(t.split('\n').filter((l) => l.trim() && !/^\s*#/.test(l)).slice(-2).join(' '))) issues.push('No ask to save, repost or follow at the end');
  if ((t.match(/#\w+/g) || []).length > 5) issues.push('More than 5 hashtags');
  if (!take.trim() && /\b(last (week|month|year) I|I (saw|watched|bought|visited|worked|launched|remember)|my (uncle|aunt|mother|father|friend|team|colleague))\b/i.test(t)) issues.push('Claims a personal story you didn\'t give it');
  return issues;
}

/** Share of words two angles have in common (0 to 1). A rough guard against 3 copies of one idea. */
export function overlap(a, b) {
  const set = (s) => new Set(normalise(s).match(/[a-z]{4,}/g) || []);
  const x = set(a), y = set(b);
  const both = [...x].filter((w) => y.has(w)).length;
  return both / Math.max(1, x.size + y.size - both);
}
export function anglesDistinct(angles) {
  if (angles.length !== 3 || new Set(angles.map((a) => a.type)).size !== 3) return false;
  const t = angles.map((a) => `${a.title} ${a.description}`);
  return overlap(t[0], t[1]) < 0.4 && overlap(t[0], t[2]) < 0.4 && overlap(t[1], t[2]) < 0.4;
}
