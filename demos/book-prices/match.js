// Which listing is the book the visitor asked for? Rules only. The AI never sees this step.
// Two passes: the search listing (cheap to check), then the book's own page (language, every author, subtitle).

export const norm = (s) => String(s ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/&/g, ' and ').replace(/['’‘`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const core = (s) => norm(s).replace(/^((the|a|an) )+/, '').replace(/ (the|a|an)$/, '');
const words = (s) => norm(s).split(' ').filter((w) => w.length > 2);

// Indian languages only. “The Japanese secret to a long life” is a subtitle, not a translation; the book's own page states the language anyway.
const LANGS = 'hindi|marathi|tamil|telugu|malayalam|kannada|punjabi|panjabi|gujarati|bengali|bangla|assamese|odia|oriya|urdu|nepali';
const FOREIGN = new RegExp(`\\b(${LANGS}|edicion|memorias|anuvad|anuwad)\\b`);
// Words in the rest of a title or in a subtitle that mean "not the full book". First match gives the reason.
const OTHER = [
  [/\b(summary|summaries|analysis|study guide|guide to|york notes|cliffs?notes|sparknotes|companion|critique|understanding|resume)\b/, 'a guide or summary'],
  [/\b(workbook|journal|diary guiada|planner|calendar|colou?ring|sticker|jigsaw|notebook|flashcards?)\b/, 'a workbook or journal'],
  [/\b(graphic|comics?|manga|picture book)\b/, 'a comic version'],
  [/\b(young (adult|readers?)|younger readers?|for (teens|kids|children)|adapted|abridged|retold|graded reader|readers level|illustrated classics|junior)\b/, 'a shortened or young readers’ version'],
  [/\b(play ?script|modern plays?|screenplay|musical)\b/, 'a play'],
  [/\b(box ?set|boxed set|set of|books? set|combo|bundle|collection of|trilogy set|\d+ books?)\b/, 'a set of books'],
  [/\blarge print\b/, 'a large print copy'],
];
const PRINT = /^(paperback|hardback|hardcover|perfect|book|hb|pb|sc|mass market.*|board book|flexibound|unknownbinding|library binding)?$/i;
// Series names that publishers put in front of a title.
const SERIES = /^(the |penguin |select |classics? |originals? |original |puffin |macmillan |collectors |library |modern |vintage |rupa |harper |fingerprint |wordsworth |oxford |worlds |everymans |signature |edition |premium |pocket |deluxe |paperback |hardcover )*$/;

// What is left of a title once the wanted title is taken out. null = the wanted title isn't the main title.
export function rest(title, want) {
  const w = core(want), t = core(title);
  if (!w || !t) return null;
  if (t === w) return '';
  const at = ` ${t} `.indexOf(` ${w} `);
  if (at < 0) return null;
  const before = t.slice(0, at), after = t.slice(at + w.length).trim();
  if (before && !SERIES.test(before)) return null;
  if (!after) return before;
  // After the title, only punctuation may start more words: "Open: An Autobiography" is Open, "Flow in Sports" is not Flow.
  const raw = String(title).normalize('NFKD').replace(/\p{M}/gu, '');
  const parts = w.split(' ').map((x) => [...x].join("['’‘`]?")).join('[^\\p{L}\\p{N}]+(?:and[^\\p{L}\\p{N}]+)?');
  const next = raw.replace(/&/g, 'and').match(new RegExp(`${parts}\\s*([^\\p{L}\\p{N}\\s])`, 'iu'))?.[1];
  return next && next !== '#' ? `${before} ${after}`.trim() : null;
}

const people = (author) => String(author ?? '').split(/,? and |&|;/i).map((p) => words(p)).filter((p) => p.length);
// A surname match is enough: shops write "Agassi, Andre", "Carol S Dweck" and "F. Scott. Fitzgerald".
const byAuthor = (names, author) => { const all = new Set(names.flatMap(words)); return people(author).some((p) => all.has(p.at(-1)) || (p.length > 1 && p.every((w) => all.has(w)))); };

const no = (why) => ({ ok: false, why });
const kind = (text) => { const t = norm(text); return OTHER.find(([re]) => re.test(t))?.[1] ?? ''; };
const translation = (text) => { const l = norm(text).match(FOREIGN)?.[1]; return l ? inLang(l) : ''; };
const inLang = (l) => (new RegExp(`^(${LANGS})$`, 'i').test(l) || /^[A-Z]/.test(l) ? `in ${l.toLowerCase() === 'panjabi' ? 'Punjabi' : l[0].toUpperCase() + l.slice(1).toLowerCase()}` : 'a translation');
const extra = (text) => translation(text) || kind(text);

// Pass 1, the search listing. ok means "worth opening", not "this is the book".
export function checkListing(row, want) {
  const left = rest(row.title, want.title);
  if (left === null) return { ...no('a different title'), far: true };
  if (!row.price || /out of stock|not available/i.test(row.stock)) return no('out of stock');
  if (!PRINT.test(row.format)) return no('not a printed book');
  const more = extra(left);
  if (more) return no(more);
  const link = words(row.slug), known = new Set([...words(row.title), ...words(row.author), ...words(want.author)]);
  if (translation(link.join(' '))) return no(translation(link.join(' ')));
  if (link.length && !link.some((w) => known.has(w))) return no('the shop’s record is mixed up: its link names another book');
  return { ok: true };
}

// Pass 2, the book's own page.
export function checkPage(row, page, want) {
  if (!page || page.isbn !== row.isbn) return no('its page could not be read');
  if (!page.stock || !page.price) return no('out of stock');
  if (!page.language) return no('its page doesn’t state the language');
  if (!/^english/i.test(page.language)) return no(inLang(page.language));
  if (rest(page.title, want.title) === null) return no('a different title');
  const more = extra(rest(page.title, want.title)) || kind(page.subtitle);
  if (more) return no(more);
  const names = [row.author, ...page.authors].filter(Boolean);
  if (byAuthor(names, want.author) || byAuthor([page.slug.replace(/-/g, ' ')], want.author)) return { ok: true };
  return no(names.length ? `by a different author: ${names[0]}` : 'its page doesn’t name the author');
}

// Cheapest first. Opens pages in small groups and stops at the first real copy, so the shop gets as few requests as possible.
export const GROUP = 4, MOST = 8;
export async function findCopy(rows, want, open) {
  const left = [], tries = [];
  for (const row of [...rows].sort((a, b) => a.price - b.price)) {
    const c = checkListing(row, want);
    if (c.ok) tries.push(row); else if (!c.far) left.push({ ...row, why: c.why });
  }
  let opened = 0;
  while (opened < Math.min(tries.length, MOST)) {
    const group = tries.slice(opened, Math.min(opened + GROUP, MOST));
    opened += group.length;
    const pages = await Promise.all(group.map((r) => open(r.isbn).catch(() => null)));
    const good = [];
    group.forEach((row, i) => { const c = checkPage(row, pages[i], want); if (c.ok) good.push({ ...row, ...pages[i] }); else left.push({ ...row, why: c.why }); });
    if (good.length) {
      good.sort((a, b) => a.price - b.price);
      return { pick: good[0], more: good.slice(1), left: cheaper(left, good[0].price), opened };
    }
  }
  return { pick: null, more: [], left: cheaper(left, Infinity), opened };
}
// Only the cheaper copies matter to the visitor: they answer "why isn't it the ₹215 one?"
const cheaper = (left, price) => left.filter((r) => r.price && r.price < price && r.why !== 'out of stock').sort((a, b) => a.price - b.price);

// The simple way, for comparison: the cheapest listing in stock with the title in its name.
export const simple = (rows, want) => rows.filter((r) => !/out of/i.test(r.stock) && ` ${norm(r.title)} `.includes(` ${core(want.title)} `)).sort((a, b) => a.price - b.price)[0] ?? null;
