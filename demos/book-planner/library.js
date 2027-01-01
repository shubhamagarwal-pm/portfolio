// The book list, search, and finding books for the chat. Plain code, no AI.
// About 9,800 books come from public/books-data. Any other book comes live from Open Library.

export const TYPES = {
  business: 'Business', startups: 'Startups & product', money: 'Money', mind: 'Psychology & habits',
  history: 'History', science: 'Science', biography: 'Biography', ideas: 'Philosophy & faith', india: 'India',
  fiction: 'Fiction', classics: 'Classics', mystery: 'Crime & thrillers', scifi: 'Sci-fi & fantasy',
  romance: 'Romance', young: 'Young adult', comics: 'Comics', sport: 'Sport',
};
// Words in Goodreads shelves and Open Library subjects → our types
const TYPE_WORDS = { business: 'business', management: 'business', startup: 'startups', entrepreneur: 'startups', product: 'startups', finance: 'money', invest: 'money', econom: 'money', psycholog: 'mind', 'self-help': 'mind', habit: 'mind', histor: 'history', science: 'science', biograph: 'biography', memoir: 'biography', philosoph: 'ideas', religio: 'ideas', spiritual: 'ideas', india: 'india', classic: 'classics', thriller: 'mystery', crime: 'mystery', mystery: 'mystery', detective: 'mystery', fantasy: 'scifi', 'sci-fi': 'scifi', 'science fiction': 'scifi', 'science-fiction': 'scifi', romance: 'romance', 'young adult': 'young', 'young-adult': 'young', comic: 'comics', manga: 'comics', 'graphic novel': 'comics', sport: 'sport', cricket: 'sport', football: 'sport', fiction: 'fiction', novel: 'fiction' };
export function typesFrom(labels) {
  const out = [];
  for (const raw of labels.slice(0, 40)) {
    const l = raw.toLowerCase();
    for (const [w, t] of Object.entries(TYPE_WORDS)) {
      if (!l.includes(w) || out.includes(t)) continue;
      if (/non-?fiction/.test(l) && t === 'fiction') continue;
      if (/science[ -]fiction/.test(l) && (t === 'science' || t === 'fiction')) continue;
      if (w === 'cricket' && /crickets|insect/.test(l)) continue;
      if (/historical fiction/.test(l) && t === 'history') continue;
      out.push(t);
    }
  }
  return out.slice(0, 4);
}

// ---- Matching titles ----
const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’.]/g, '');
export const words = (s) => plain(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// "Dune (Dune, #1)" → "dune"; "Sapiens: A Brief History…" → "sapiens"
export const titleKey = (t) => words(t.replace(/\s*[([].*$/, '').replace(/^(.{3,}?)\s*(:|\s[-–—]\s).*$/, '$1')).replace(/^(the|a|an) /, '');
export const surname = (a) => words(a).replace(/ (jr|sr|ii|iii)$/, '').split(' ').pop() ?? '';
// "J.K. Rowling" and "JK Rowling" → "rowling j"
export const authorKey = (a) => `${surname(a)} ${words(a)[0] ?? ''}`;
const keysOf = (title, alias) => [title, alias].filter(Boolean).flatMap((t) => (t.includes(':') ? [titleKey(t), titleKey(t.replace(/^.*?:\s*/, ''))] : [titleKey(t)]));

export function book(b) {
  const surnames = b.authors.map(surname);
  return { pages: 0, types: [], year: 0, series: '', part: 0, alias: '', note: '', depth: '', ...b, surnames, keys: keysOf(b.title, b.alias), id: `${titleKey(b.title)}|${surnames[0]}` };
}

export function makeLibrary({ rated, books }) {
  const lib = { rated, books: [], byKey: new Map(), byTitle: new Map(), authors: new Map(), links: new Map() };
  books.forEach(([title, authors, pages = 0, types = '', year = 0, series = '', alias = '', note = '', depth = ''], i) => {
    const [name, part] = series.split(':');
    const b = book({ i, title, authors: authors.split(';'), pages, types: types ? types.split(',') : [], year, series: name, part: +part || 0, alias, note, depth });
    b.hay = ` ${words(title)} ${words(alias)} `;
    b.who = ` ${words(authors)} `;
    lib.books.push(b);
    for (const k of b.keys) {
      for (const s of b.surnames) if (!lib.byKey.has(`${k}|${s}`)) lib.byKey.set(`${k}|${s}`, b);
      if (!lib.byTitle.has(k)) lib.byTitle.set(k, b);
    }
    const ak = authorKey(b.authors[0]);
    if (!lib.authors.has(ak)) lib.authors.set(ak, { name: b.authors[0], key: ak, books: [] });
    lib.authors.get(ak).books.push(b);
  });
  return lib;
}
export const match = (lib, title, authors) => { const k = titleKey(title); for (const a of authors) { const b = lib.byKey.get(`${k}|${surname(a)}`); if (b) return b; } return null; };

// "Readers who loved X also loved Y", 100 books to a file. get(n) returns file n.
export async function loadLinks(lib, books, get) {
  const files = [...new Set(books.filter((b) => b?.i >= 0 && !lib.links.has(b.i)).map((b) => Math.floor(b.i / 100)))];
  await Promise.all(files.map(async (f) => (await get(f)).forEach((flat, k) => {
    const pairs = [];
    for (let j = 0; j < flat.length; j += 2) pairs.push([flat[j], flat[j + 1] / 1000]);
    lib.links.set(f * 100 + k, pairs);
  })));
}

// ---- Search as you type ----
export const MIN = 3;
const hits = (hay, tokens) => tokens.every((t) => hay.includes(` ${t}`));
export function searchBooks(lib, q, max = 6) {
  const w = words(q);
  if (w.length < MIN) return [];
  const tokens = w.split(' '), found = [];
  for (const b of lib.books) {
    if (!hits(b.hay + b.who, tokens)) continue;
    found.push([b.keys.some((k) => k.startsWith(w)) || b.hay.startsWith(` ${w}`) ? 0 : b.hay.includes(` ${w}`) ? 1 : 2, b]);
  }
  return found.sort((a, b) => a[0] - b[0] || a[1].i - b[1].i).slice(0, max).map((f) => f[1]);
}
export function searchAuthors(lib, q, max = 6) {
  const w = words(q);
  if (w.length < MIN) return [];
  const tokens = w.split(' ');
  return [...lib.authors.values()].filter((a) => hits(` ${words(a.name)} `, tokens)).slice(0, max);
}

// ---- Open Library: every other book ----
const OL = 'https://openlibrary.org';
const JUNK = /\b(summary|summaries|study guide|sparknotes|cliffs ?notes|workbook|analysis|companion to|box(ed)? set|books? set|collection set|notebook|journal|quotes|trivia|conversation starters|coloring)\b/i;
export function fromOpenLibrary(docs, lib) {
  const seen = new Set();
  return docs.flatMap((d) => {
    if (!d?.title || !d.author_name?.length || JUNK.test(d.title) || d.title.length > 160) return [];
    const b = book({ title: String(d.title), authors: d.author_name.slice(0, 2).map(String), pages: d.number_of_pages_median > 20 && d.number_of_pages_median < 2500 ? d.number_of_pages_median : 0, types: typesFrom((d.subject ?? []).map(String)), year: +d.first_publish_year || 0 });
    if (seen.has(b.id) || match(lib, b.title, b.authors)) return [];
    seen.add(b.id);
    b.child = (d.subject ?? []).some((s) => /juvenile|picture book|children's|board book/i.test(s)) || (b.pages > 0 && b.pages < 60);
    return [b];
  });
}
const ask = async (url, signal) => { const r = await fetch(url, { signal }); if (!r.ok) throw new Error(String(r.status)); return (await r.json()).docs ?? []; };
const FIELDS = 'title,author_name,first_publish_year,number_of_pages_median,subject';
// The * lets an unfinished word match: "atomic hab" → Atomic Habits
// Open Library also returns loose matches, so every typed word must start a word in the title or author.
// If some titles contain the whole phrase, only those are shown.
export const matching = (books, q) => { const w = words(q), ok = books.filter((b) => hits(` ${words(`${b.title} ${b.authors.join(' ')}`)} `, w.split(' '))); const exact = ok.filter((b) => ` ${words(b.title)}`.includes(` ${w}`)); return exact.length ? exact : ok; };
export const liveBooks = async (lib, q, signal, limit = 20) => matching(fromOpenLibrary(await ask(`${OL}/search.json?q=${encodeURIComponent(words(q))}*&fields=${FIELDS}&limit=${limit}`, signal), lib), q);
export const liveTopic = async (lib, topic) => (words(topic).length < MIN ? [] : fromOpenLibrary(await ask(`${OL}/search.json?q=${encodeURIComponent(words(topic))}&fields=${FIELDS}&limit=30`, AbortSignal.timeout(5000)), lib).filter((b) => !b.child && !/[^\u0000-\u024f\u2000-\u206f]/.test(b.title)));
export const liveByAuthor = async (lib, name) => fromOpenLibrary(await ask(`${OL}/search.json?author=${encodeURIComponent(name)}&sort=editions&fields=${FIELDS}&limit=20`, AbortSignal.timeout(8000)), lib).filter((b) => b.surnames.includes(surname(name)));
export const liveAuthors = async (lib, q, signal) => (await ask(`${OL}/search/authors.json?q=${encodeURIComponent(words(q))}*&limit=8`, signal)).filter((a) => a.name && a.work_count > 0 && !lib.authors.has(authorKey(a.name))).map((a) => ({ name: String(a.name), key: authorKey(a.name), books: [] }));

// ---- Finding books for the chat ----
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = row;
  }
  return prev[b.length];
}
// Spellings differ: Dostoevsky, Dostoyevsky, Dostoevskij.
export function findAuthor(lib, name) {
  const exact = lib.authors.get(authorKey(name));
  if (exact) return exact;
  const s = surname(name), first = words(name).includes(' ') ? words(name)[0] : '';
  if (s.length < 3) return null;
  const same = [...lib.authors.values()].filter((a) => (surname(a.name) === s || (s.length > 6 && distance(surname(a.name), s) <= (s.length > 9 ? 3 : 2))) && (!first || words(a.name)[0] === first));
  return same.sort((a, b) => a.books[0].i - b.books[0].i)[0] ?? null;
}
const findBook = (lib, { title, author }) => (author && match(lib, title, [author])) || (author ? null : lib.byTitle.get(titleKey(title))) || null;

// What the chat's request starts from. Load links for these before calling shortlist.
export function seedsFor(lib, want) {
  const named = want.books.map((b) => findBook(lib, b)).filter(Boolean);
  const authors = want.authors.map((a) => ({ asked: a, found: findAuthor(lib, a) }));
  const similar = want.similar.map((b) => findBook(lib, b)).filter((b) => b && !named.includes(b));
  for (const a of authors) if (a.found && !want.by && named.some((b) => authorKey(b.authors[0]) === a.found.key)) a.same = true; // the author of a book they named
  return { named, similar, authors: authors.flatMap((a) => (a.found && !a.same ? [a.found] : [])), missing: authors.filter((a) => !a.found).map((a) => a.asked), all: [...named, ...similar, ...authors.flatMap((a) => a.found?.books.slice(0, 5) ?? [])] };
}

export function shortlist(lib, want, seeds, taste, extra = [], max = 24) {
  const points = new Map();
  const add = (b, n) => points.set(b, (points.get(b) ?? 0) + n);
  const follow = (b, weight) => { for (const [j, s] of lib.links.get(b.i) ?? []) add(lib.books[j], s * weight); };
  const writers = new Set(seeds.authors.map((a) => a.key));
  const done = taste?.done ?? new Set();

  for (const b of seeds.named) follow(b, 1);
  for (const a of seeds.authors) { if (want.by) a.books.forEach((b, k) => add(b, 1 - k * 0.01)); else a.books.slice(0, 5).forEach((b) => follow(b, 0.6)); }
  for (const b of seeds.similar) { add(b, 0.14); follow(b, 0.3); }
  for (const [i, s] of taste?.cf ?? []) if (points.has(lib.books[i])) add(lib.books[i], (s / taste.cfMax) * 0.05);

  // Our own books about the topic, by title or note: "cricket" → Beyond a Boundary
  const topic = words(want.topic);
  if (topic) for (const b of lib.books) if (`${b.hay} ${words(b.note)} `.includes(` ${topic} `)) add(b, 0.3);

  const limit = Math.min(want.maxPages || Infinity, want.shorter && seeds.named.length ? Math.min(...seeds.named.map((b) => b.pages || Infinity)) - 1 : Infinity);
  const not = new Set((want.notBy ?? []).map((a) => authorKey(findAuthor(lib, a)?.name ?? a)));
  const allowed = (b) => !done.has(b.id) && !b.authors.some((a) => not.has(authorKey(a))) && !seeds.named.includes(b) && !b.types.some((t) => want.avoid.includes(t))
    && (limit === Infinity || (b.pages > 0 && b.pages <= limit)) && (!want.minPages || b.pages >= want.minPages)
    && (b.part < 2 || want.by || lib.books.some((c) => c.series === b.series && c.part === b.part - 1 && done.has(c.id)));
  const typed = (b) => !want.types.length || b.types.some((t) => want.types.includes(t));
  // Conditions first. If too few books are left, popular books of the right kind fill the list.
  let pool = [...points].filter(([b]) => allowed(b) && (want.by || typed(b)));
  if (pool.length < 12 && !want.by && (want.types.length || !seeds.all.length)) {
    const have = new Set(pool.map(([b]) => b));
    const fill = lib.books.filter((b) => !have.has(b) && allowed(b) && typed(b)).map((b) => [b, 0.05 - b.i / 1e6 + want.types.filter((t) => b.types.includes(t)).length * 0.01 + (want.types.includes(b.types[0]) ? 0.02 : 0)]);
    pool.push(...fill.sort((a, b) => b[1] - a[1]).slice(0, max));
  }
  const per = new Map(), out = [];
  for (const [b] of pool.sort((a, b) => b[1] - a[1])) {
    const k = authorKey(b.authors[0]), n = per.get(k) ?? 0;
    if (!want.by && n >= (writers.has(k) ? 1 : 2)) continue;
    per.set(k, n + 1);
    out.push(b);
    if (out.length === max) break;
  }
  const more = extra.filter((b) => allowed(b) && (want.by || typed(b)) && !out.some((o) => o.id === b.id)).slice(0, 6);
  return [...out.slice(0, max - more.length), ...more];
}

// When the AI is unavailable: look for known authors, titles and kinds in the message itself.
const SAID = { crime: 'mystery', thriller: 'mystery', mystery: 'mystery', detective: 'mystery', romance: 'romance', romantic: 'romance', business: 'business', startup: 'startups', product: 'startups', money: 'money', invest: 'money', history: 'history', science: 'science', biography: 'biography', memoir: 'biography', philosophy: 'ideas', india: 'india', indian: 'india', classic: 'classics', fantasy: 'scifi', scifi: 'scifi', psychology: 'mind', habit: 'mind', cricket: 'sport', sport: 'sport', comic: 'comics', manga: 'comics' };
export function guess(lib, message) {
  const w = ` ${words(message)} `, said = w.trim().split(' ');
  const authors = [...new Set(said.filter((x) => x.length > 4).flatMap((x) => { const a = [...lib.authors.values()].filter((v) => surname(v.name) === x || (x.length > 7 && distance(surname(v.name), x) <= 2)).sort((p, q) => p.books[0].i - q.books[0].i)[0]; return a && a.books[0].i < 6000 ? [a.name] : []; }))].slice(0, 2);
  const books = lib.books.slice(0, 5000).filter((b) => b.keys.some((k) => (k.includes(' ') || k.length > 6) && !(k in SAID) && w.includes(` ${k} `))).slice(0, 2).map((b) => ({ title: b.title, author: b.authors[0] }));
  const types = [...new Set(said.flatMap((x) => Object.entries(SAID).filter(([k]) => x.startsWith(k)).map(([, t]) => t)))];
  return { books, authors, by: false, similar: [], types, avoid: [], maxPages: /\b(short|small|quick|choti)\b/.test(w) ? 250 : 0, minPages: 0, shorter: / shorter /.test(w), topic: '', count: 0, busy: [], ask: '', offTopic: false };
}

// How the request was understood, in words, so the reader can spot a wrong guess.
export function understood(want, seeds) {
  const like = [...seeds.named.map((b) => b.title), ...(want.by ? [] : seeds.authors.map((a) => a.name))];
  return [
    want.by && seeds.authors.length ? `by ${seeds.authors.map((a) => a.name).join(' and ')}` : '',
    like.length ? `like ${like.join(' and ')}` : '',
    want.by && seeds.missing.length ? `by ${seeds.missing.join(' and ')}` : '',
    want.types.map((t) => TYPES[t]).join(', '),
    want.topic ? `about ${want.topic}` : '',
    want.shorter ? 'shorter' : '',
    want.maxPages ? `up to ${want.maxPages} pages` : '',
    want.minPages ? `at least ${want.minPages} pages` : '',
    want.notBy?.length ? `not by ${want.notBy.join(', ')}` : '',
    want.avoid.length ? `no ${want.avoid.map((t) => TYPES[t].toLowerCase()).join(', ')}` : '',
  ].filter(Boolean).join(' · ');
}
