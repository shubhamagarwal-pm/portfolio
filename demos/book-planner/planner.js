// The planner: plain code, no AI. Same input, same plan, every time.
// readExport → buildTaste → makePlan → swap. Used by the page, the build and test.mjs.

export const TYPES = {
  business: 'Business', startups: 'Startups & product', money: 'Money', mind: 'Psychology & habits',
  history: 'History', science: 'Science', biography: 'Biography', india: 'India',
  fiction: 'Fiction', mystery: 'Crime & thrillers', scifi: 'Sci-fi & fantasy', sport: 'Sport',
};
const SHELF_WORDS = { finance: 'money', invest: 'money', econom: 'money', psycholog: 'mind', 'self-help': 'mind', habit: 'mind', memoir: 'biography', autobio: 'biography', thriller: 'mystery', crime: 'mystery', fantasy: 'scifi', 'sci-fi': 'scifi', 'science-fiction': 'scifi', cricket: 'sport', novel: 'fiction', product: 'startups', entrepreneur: 'startups' };
export const LIMITS = { bytes: 5_000_000, rows: 10_000, books: 52 };

// ---- Matching titles ----
const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’.]/g, '');
const words = (s) => plain(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// "Dune (Dune, #1)" → "dune"; "Sapiens: A Brief History…" → "sapiens"
export const titleKey = (t) => words(t.replace(/\s*[([].*$/, '').replace(/(.{3,}?)\s*(:|\s[-–—]\s).*$/, '$1')).replace(/^(the|a|an) /, '');
export const surname = (a) => words(a).replace(/ (jr|sr|ii|iii)$/, '').split(' ').pop() ?? '';
const keysOf = (b) => [b.title, ...(b.alias ? [b.alias] : [])].flatMap((t) => [titleKey(t), titleKey(t.replace(/^.*?:\s*/, ''))]);
const sameBook = (book, row) => row.surnames.some((s) => book.surnames.includes(s)) && book.keys.includes(row.key);

// ---- Reading CSV ----
export function parseCsv(text, sep = ',') {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  return rows;
}

export function readCatalogue(text) {
  const [head, ...rows] = text.trim().split('\n').map((l) => l.split('|'));
  return rows.map((r) => {
    const o = Object.fromEntries(head.map((h, i) => [h, r[i] ?? '']));
    const [series, part] = o.series ? o.series.split(':') : [];
    return prepare({ id: words(o.title).replace(/ /g, '-'), title: o.title, authors: o.authors.split(';'), pages: +o.pages, types: o.types.split(','), depth: o.depth, note: o.note, alias: o.alias, series, part: +part || 0 });
  });
}
const prepare = (b) => ({ ...b, keys: keysOf(b), surnames: b.authors.map(surname) });

// Reads only the columns named here. Reviews and private notes are never touched.
export function readExport(text) {
  if (text.length > LIMITS.bytes) return { error: 'This file is over 5 MB. A Goodreads export is much smaller, so please check the file.' };
  const [head = [], ...rows] = parseCsv(text);
  const col = Object.fromEntries(head.map((h, i) => [h.trim(), i]));
  const missing = ['Title', 'Author', 'My Rating', 'Exclusive Shelf'].filter((c) => !(c in col));
  if (missing.length) return { error: `This doesn’t look like a Goodreads export. Missing column${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.` };
  if (rows.length > LIMITS.rows) return { error: `This file has more than ${LIMITS.rows.toLocaleString('en-IN')} books, which is more than this page can read.` };
  const get = (r, c) => (c in col ? (r[col[c]] ?? '').trim() : '');
  const books = rows.filter((r) => get(r, 'Title')).map((r) => {
    const rating = Math.min(5, Math.max(0, parseInt(get(r, 'My Rating'), 10) || 0));
    const shelf = get(r, 'Exclusive Shelf').toLowerCase();
    const want = shelf === 'to-read' && !rating && !get(r, 'Date Read') && !(+get(r, 'Read Count') > 0);
    return row(get(r, 'Title'), [get(r, 'Author'), ...get(r, 'Additional Authors').split(',')], rating, want, get(r, 'Bookshelves').toLowerCase());
  });
  return { books };
}
const row = (title, authors, rating, want, shelves = '') => ({ title: title.replace(/\s*\([^)]*#[^)]*\)\s*$/, ''), key: titleKey(title), surnames: authors.map(surname).filter(Boolean), rating, want, shelves });

// "Pick books you loved" instead of a file: each pick counts as read and rated 5.
export const fromPicks = (picks) => picks.map((b) => row(b.title, b.authors, 5, false));

// ---- Taste ----
export function buildTaste(books, catalogue) {
  const typeSum = {}, typeN = {}, author = {}, loved = [], done = new Set(), wanted = new Set();
  for (const r of books) {
    const match = catalogue.find((b) => sameBook(b, r));
    if (match) (r.want ? wanted : done).add(match.id);
    if (!r.rating) continue; // 0 means "not rated", not "hated"
    const types = match?.types ?? Object.keys(TYPES).filter((t) => r.shelves.split(/,\s*/).some((s) => s === t || Object.entries(SHELF_WORDS).some(([w, to]) => to === t && s.includes(w))));
    for (const t of types) { typeSum[t] = (typeSum[t] ?? 0) + r.rating - 3; typeN[t] = (typeN[t] ?? 0) + 1; }
    if (r.surnames[0]) author[r.surnames[0]] = (author[r.surnames[0]] ?? 0) + r.rating - 3;
    if (r.rating >= 4) loved.push({ title: match?.title ?? r.title, surname: r.surnames[0], rating: r.rating, types });
  }
  for (const id of done) wanted.delete(id);
  // Divide by n + 2, so one 5-star book doesn't outweigh a habit.
  const type = Object.fromEntries(Object.keys(typeSum).map((t) => [t, typeSum[t] / (typeN[t] + 2)]));
  return { type, author, loved, done, wanted, count: books.filter((b) => !b.want).length };
}

// ---- Choosing ----
const WEIGHT = { L: 0.8, M: 1, H: 1.35 };
export const effort = (b) => b.pages * WEIGHT[b.depth];
const shared = (a, b) => a.types.filter((t) => b.types.includes(t)).length;

function score(b, taste, goal, chosen) {
  const wantedTypes = goal.types.filter((t) => b.types.includes(t)).length;
  let s = b.types.reduce((n, t) => n + (taste.type[t] ?? 0), 0) / b.types.length;
  s += b.surnames.reduce((n, a) => n + Math.max(-1, Math.min(1, (taste.author[a] ?? 0) / 2)), 0) * 0.6;
  if (taste.wanted.has(b.id)) s += 0.8;
  s += Math.max(0, ...taste.loved.map((l) => shared(l, b) / Math.max(l.types.length, b.types.length))) * 0.5;
  if (goal.types.length) s += wantedTypes * 0.15;
  if (goal.types.length && !goal.types.includes(b.types[0])) s -= 0.2; // prefer books mainly about a chosen type
  // Variety: each earlier book of the same main type, or by the same author, makes the next one less likely.
  s -= chosen.filter((c) => c.types[0] === b.types[0]).length * 0.18;
  s -= chosen.filter((c) => c.surnames[0] === b.surnames[0] && c.series !== b.series).length * 0.7;
  return s - (b.depth === 'H' ? 0.1 : 0);
}

const askedAuthor = (name, catalogue) => {
  const w = words(name);
  if (!w) return [];
  return catalogue.filter((b) => b.authors.some((a) => { const n = words(a); return n === w || n.split(' ').pop() === w || (w.includes(' ') && surname(name) === surname(a) && n[0] === w[0]); }));
};

// A later book in a series needs the earlier one read or already in the plan.
const ready = (b, taste, chosen, catalogue) => {
  if (b.part < 2) return true;
  const before = catalogue.find((c) => c.series === b.series && c.part === b.part - 1);
  return !before || taste.done.has(before.id) || chosen.some((c) => c.id === before.id);
};

function best(pool, taste, goal, chosen, catalogue) {
  let top = null, topScore = -Infinity;
  for (const b of pool) {
    if (chosen.some((c) => c.id === b.id) || !ready(b, taste, chosen, catalogue)) continue;
    const s = score(b, taste, goal, chosen);
    if (s > topScore) { top = b; topScore = s; } // ties go to the earlier book in the list, so the plan never changes by itself
  }
  return top;
}

export function cleanGoal(g = {}) {
  return {
    count: Math.min(LIMITS.books, Math.max(1, Math.round(+g.count) || 12)),
    types: (g.types ?? []).filter((t) => t in TYPES),
    author: String(g.author ?? '').trim().slice(0, 60),
    busy: [...new Set(g.busy ?? [])].filter((m) => m >= 0 && m < 12),
  };
}

export function makePlan(catalogue, taste, rawGoal, rejected = []) {
  const goal = cleanGoal(rawGoal);
  const notes = [];
  const open = catalogue.filter((b) => !taste.done.has(b.id) && !rejected.includes(b.id));
  const chosen = [];
  if (goal.author) {
    const held = askedAuthor(goal.author, catalogue);
    const theirs = held.filter((b) => open.includes(b));
    if (!held.length) notes.push(`We don’t have any books by “${goal.author}” in this list, so none are in the plan.`);
    else if (!theirs.length) notes.push(`You’ve already read every book we have by ${goal.author}.`);
    // Up to a quarter of the plan, and at least one.
    const most = Math.max(1, Math.round(goal.count / 4));
    while (chosen.length < Math.min(most, goal.count)) { const b = best(theirs, taste, goal, chosen, catalogue); if (!b) break; chosen.push(b); }
  }
  const typed = goal.types.length ? open.filter((b) => b.types.some((t) => goal.types.includes(t))) : open;
  while (chosen.length < goal.count) { const b = best(typed, taste, goal, chosen, catalogue); if (!b) break; chosen.push(b); }
  const short = goal.count - chosen.length;
  if (short > 0) {
    while (chosen.length < goal.count) { const b = best(open, taste, goal, chosen, catalogue); if (!b) break; chosen.push(b); }
    notes.push(`We ran out of unread books in the types you chose, so ${short === 1 ? '1 book comes' : `${short} books come`} from other types.`);
  }
  return { goal, notes, months: schedule(chosen, goal), books: chosen };
}

// ---- Spreading across the year ----
function schedule(chosen, goal) {
  const n = chosen.length;
  // Evenly spaced slots; with few books, move a slot out of a busy month when the next one is free.
  const slots = chosen.map((_, i) => Math.floor((i * 12) / n));
  slots.forEach((m, i) => { if (goal.busy.includes(m)) for (const to of [m + 1, m - 1]) if (to >= 0 && to < 12 && !goal.busy.includes(to) && !slots.includes(to)) { slots[i] = to; break; } });
  slots.sort((a, b) => a - b);
  const months = Array.from({ length: 12 }, () => []);
  const left = [...chosen];
  // Busy months take the lightest books first.
  const light = [...chosen].sort((a, b) => effort(a) - effort(b));
  for (const m of slots.filter((x) => goal.busy.includes(x))) { const b = light.shift(); months[m].push(b); left.splice(left.indexOf(b), 1); }
  // The rest go in order of fit, avoiding the same main type twice running.
  let last = null;
  for (const m of slots.filter((x) => !goal.busy.includes(x))) {
    const at = Math.max(0, left.findIndex((b) => b.types[0] !== last));
    const [b] = left.splice(at, 1);
    months[m].push(b); last = b.types[0];
  }
  return fixSeries(months);
}

// Put each series back in order without changing which slots it uses.
function fixSeries(months) {
  const flat = months.flatMap((list, m) => list.map((b, i) => ({ b, m, i })));
  for (const name of new Set(flat.map((x) => x.b.series).filter(Boolean))) {
    const spots = flat.filter((x) => x.b.series === name);
    const inOrder = spots.map((x) => x.b).sort((a, b) => a.part - b.part);
    spots.forEach((x, k) => { months[x.m][x.i] = inOrder[k]; });
  }
  return months;
}

// Replace one book, keep the rest where they are.
export function swap(plan, id, catalogue, taste, rejected) {
  const chosen = plan.months.flat();
  const old = chosen.find((b) => b.id === id);
  const later = chosen.filter((b) => old.series && b.series === old.series && b.part > old.part);
  const others = chosen.filter((b) => b.id !== id);
  const open = catalogue.filter((b) => !taste.done.has(b.id) && !rejected.includes(b.id) && b.id !== id && !(old.series && b.series === old.series));
  const near = open.filter((b) => b.types[0] === old.types[0]);
  const wanted = plan.goal.types.length ? open.filter((b) => b.types.some((t) => plan.goal.types.includes(t))) : open;
  const next = best(near, taste, plan.goal, others, catalogue) ?? best(wanted, taste, plan.goal, others, catalogue) ?? best(open, taste, plan.goal, others, catalogue);
  if (!next) return plan;
  let out = { ...plan, months: fixSeries(plan.months.map((l) => l.map((b) => (b.id === id ? next : b)))) };
  // Without book 1, book 2 has to go too.
  if (later.length) out = swap(out, later[0].id, catalogue, taste, [...rejected, id]);
  return out;
}

// ---- Why this book ---- Only facts the code can prove.
export function reason(b, taste, goal) {
  if (taste.wanted.has(b.id)) return 'It’s already on your Want to Read shelf.';
  const by = taste.loved.find((l) => b.surnames.includes(l.surname));
  if (by) return `You gave ${by.title}, by the same author, ${by.rating} stars.`;
  if (goal.author && askedAuthor(goal.author, [b]).length) return `You asked for ${b.authors[0]}.`;
  const like = taste.loved.map((l) => ({ l, n: shared(l, b) / Math.max(1, l.types.length, b.types.length) + (l.types[0] === b.types[0] ? 0.1 : 0) + l.rating / 100 })).filter((x) => shared(x.l, b)).sort((x, y) => y.n - x.n)[0];
  if (like) return `You gave ${like.l.title} ${like.l.rating} stars. This is ${b.types.filter((t) => like.l.types.includes(t)).map((t) => TYPES[t].toLowerCase().replace('india', 'India')).join(' and ')} too.`;
  const asked = b.types.find((t) => goal.types.includes(t));
  if (asked) return `You asked for ${TYPES[asked].toLowerCase().replace('india', 'India')}.`;
  return 'A change from your usual reading.';
}

export const pagesIn = (list) => list.reduce((n, b) => n + b.pages, 0);
const query = (b) => encodeURIComponent(`${b.title} ${b.authors[0]}`);
export const links = (b) => ({ amazon: `https://www.amazon.in/s?k=${query(b)}&i=stripbooks`, flipkart: `https://www.flipkart.com/search?q=${query(b)}` });
