// The planner: plain code, no AI. Same input, same plan, every time.
// readExport or fromPicks → buildTaste → makePlan → swap. Used by the page, the build and test.mjs.
import { TYPES, authorKey, book, match, surname, titleKey, typesFrom, words } from './library.js';

export const LIMITS = { bytes: 5_000_000, rows: 10_000, books: 52 };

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
    const want = get(r, 'Exclusive Shelf').toLowerCase() === 'to-read' && !rating && !get(r, 'Date Read') && !(+get(r, 'Read Count') > 0);
    return { title: get(r, 'Title').replace(/\s*\([^)]*#[^)]*\)\s*$/, ''), authors: [get(r, 'Author'), ...get(r, 'Additional Authors').split(',')].map((a) => a.replace(/\s+/g, ' ').trim()).filter(Boolean), rating, want, labels: get(r, 'Bookshelves').split(',') };
  });
  return { books };
}
// Books added by hand count as read and rated 5.
export const fromPicks = (books) => books.map((b) => ({ title: b.title, authors: b.authors, rating: 5, want: false, types: b.types }));

// The loved books to load links for, best first.
export const lovedIn = (rows, lib) => rows.filter((r) => r.rating >= 4).sort((a, b) => b.rating - a.rating).map((r) => match(lib, r.title, r.authors)).filter(Boolean).slice(0, 80);

// ---- Taste ----
export function buildTaste(rows, lib, likedAuthors = []) {
  const typeSum = {}, typeN = {}, author = {}, loved = [], done = new Set(), wanted = new Set(), cf = new Map();
  for (const r of rows) {
    const b = match(lib, r.title, r.authors);
    (r.want ? wanted : done).add(b?.id ?? book({ title: r.title, authors: r.authors.length ? r.authors : ['?'] }).id);
    if (!r.rating) continue; // 0 means "not rated", not "hated"
    const types = b?.types ?? r.types ?? typesFrom(r.labels ?? []);
    for (const t of types) { typeSum[t] = (typeSum[t] ?? 0) + r.rating - 3; typeN[t] = (typeN[t] ?? 0) + 1; }
    const who = r.authors[0] && authorKey(r.authors[0]);
    if (who) author[who] = (author[who] ?? 0) + r.rating - 3;
    if (r.rating >= 4) loved.push({ i: b?.i ?? -1, title: b?.title ?? r.title, who, rating: r.rating, types });
    const weight = { 5: 1, 4: 0.6, 2: -0.4, 1: -0.6 }[r.rating] ?? 0;
    if (b && weight) for (const [j, s] of lib.links.get(b.i) ?? []) cf.set(j, (cf.get(j) ?? 0) + s * weight);
  }
  for (const id of done) wanted.delete(id);
  for (const a of likedAuthors) author[authorKey(a)] = Math.max(2, author[authorKey(a)] ?? 0);
  // Divide by n + 2, so one 5-star book doesn't outweigh a habit.
  const type = Object.fromEntries(Object.keys(typeSum).map((t) => [t, typeSum[t] / (typeN[t] + 2)]));
  return { type, author, loved, done, wanted, cf, cfMax: Math.max(0.01, ...cf.values()), count: rows.filter((r) => !r.want).length };
}

// No history, only a list of books to read: the list shows their taste, but nothing on it has been read.
export function tasteFromList(books, lib, likedAuthors) {
  const taste = buildTaste(fromPicks(books), lib, likedAuthors);
  taste.done = new Set();
  return { ...taste, fromList: true };
}

// ---- Choosing ----
const WEIGHT = { L: 0.8, M: 1, H: 1.35 };
const TYPICAL = 320; // pages, when a book's length is unknown
export const length = (b) => b.pages || TYPICAL;
export const effort = (b) => length(b) * (WEIGHT[b.depth] ?? 1);

function base(b, taste, goal) {
  let s = b.types.length ? (b.types.reduce((n, t) => n + (taste.type[t] ?? 0), 0) / b.types.length) * 0.6 : 0;
  s += ((taste.cf.get(b.i) ?? 0) / taste.cfMax) * 1.6;
  s += b.authors.reduce((n, a) => n + Math.max(-1, Math.min(1, (taste.author[authorKey(a)] ?? 0) / 2)), 0) * 0.6;
  if (taste.wanted.has(b.id)) s += 0.9;
  if (b.i >= 0) s += 0.3 * (1 - b.i / 10_000); // well-known books first when nothing else decides
  if (goal.types.length) { s += goal.types.filter((t) => b.types.includes(t)).length * 0.15; if (!goal.types.includes(b.types[0])) s -= 0.25; }
  return s - (b.depth === 'H' ? 0.1 : 0);
}
// Variety: each earlier book of the same main type, or by the same author, makes the next one less likely.
const repeat = (b, chosen) => chosen.reduce((n, c) => n + (c.types[0] === b.types[0] ? 0.12 : 0) + (authorKey(c.authors[0]) === authorKey(b.authors[0]) && (!b.series || c.series !== b.series) ? 0.7 : 0) + (b.series && c.series === b.series ? 0.35 : 0), 0);

// A later book in a series needs the earlier one read or already in the plan.
const ready = (b, taste, chosen, lib) => {
  if (b.part < 2) return true;
  const before = lib.books.find((c) => c.series === b.series && c.part === b.part - 1);
  return !before || taste.done.has(before.id) || chosen.some((c) => c.id === before.id);
};
const rank = (pool, taste, goal) => pool.map((b) => [b, base(b, taste, goal)]).sort((a, b) => b[1] - a[1]).slice(0, 700);
function best(ranked, taste, chosen, lib) {
  let top = null, topScore = -Infinity;
  for (const [b, s] of ranked) {
    if (s <= topScore) break; // sorted, and "repeat" only lowers a score
    if (chosen.some((c) => c.id === b.id)) continue;
    const now = s - repeat(b, chosen);
    if (now > topScore && ready(b, taste, chosen, lib)) { top = b; topScore = now; }
  }
  return top;
}

export function cleanGoal(g = {}) {
  return {
    count: Math.min(LIMITS.books, Math.max(1, Math.round(+g.count) || 12)),
    types: (g.types ?? []).filter((t) => t in TYPES),
    authors: [...new Set((g.authors ?? []).map((a) => String(a).trim().slice(0, 60)).filter(Boolean))].slice(0, 10),
    busy: [...new Set(g.busy ?? [])].filter((m) => m >= 0 && m < 12),
  };
}

// must: books the reader wants in the plan. extra: books from Open Library by a chosen author.
// from: the first month to use (0 = January). speed: pages a day. days: what's left of the year.
export function makePlan(lib, taste, goal, options = {}) {
  const { speed = 1, days = Infinity } = options, count = cleanGoal(goal).count;
  const fits = (books) => books.reduce((n, b) => n + Math.ceil(length(b) / speed), 0) <= days;
  let plan;
  // Too much for this speed? Try shorter books before planning fewer of them.
  for (const cap of [Infinity, 1.5, 1.1, 0.8]) {
    plan = choose(lib, taste, goal, { ...options, longest: cap === Infinity ? cap : Math.max(160, ((speed * days) / count) * cap) });
    if (fits(plan.chosen)) break;
  }
  const must = (options.must ?? []).map((b) => b.id);
  const before = plan.chosen.length;
  while (plan.chosen.length > 1 && !fits(plan.chosen)) {
    const at = plan.chosen.findLastIndex((b) => !must.includes(b.id));
    const gone = plan.chosen.splice(at < 0 ? plan.chosen.length - 1 : at, 1)[0];
    plan.chosen = plan.chosen.filter((b) => !(gone.series && b.series === gone.series && b.part > gone.part));
  }
  if (plan.chosen.length < before) plan.notes.push(`At your speed, ${plan.chosen.length} of ${before} books fit before the year ends. Pick a faster speed for more.`);
  return { goal: plan.goal, notes: plan.notes, months: schedule(plan.chosen, plan.goal, options.from ?? 0) };
}
function choose(lib, taste, rawGoal, { must = [], extra = [], rejected = [], longest = Infinity }) {
  const goal = cleanGoal(rawGoal), notes = [];
  goal.count = Math.max(goal.count, Math.min(must.length, LIMITS.books));
  const open = [...lib.books, ...extra].filter((b) => !taste.done.has(b.id) && !rejected.includes(b.id) && (longest === Infinity || (length(b) <= longest && length(b) >= 90))); // not picture books, just because they're short
  const chosen = must.slice(0, goal.count);
  const take = (pool, n) => { const r = rank(pool, taste, goal); while (chosen.length < n) { const b = best(r, taste, chosen, lib); if (!b) break; chosen.push(b); } };
  // Each chosen author gets a book; together they get up to half the plan.
  const room = Math.max(1, Math.floor(goal.count / 2));
  let given = 0;
  for (const name of goal.authors) {
    const theirs = [...lib.books, ...extra].filter((b) => b.authors.some((a) => authorKey(a) === authorKey(name)));
    const unread = theirs.filter((b) => open.includes(b));
    if (!theirs.length) notes.push(`We couldn’t find a book by “${name}”, so none are in the plan.`);
    else if (theirs.every((b) => taste.done.has(b.id))) notes.push(`You’ve already read every book we found by ${name}.`);
    else if (!unread.length) notes.push(`Nothing by ${name} is short enough for your speed.`);
    else if (given < room && !chosen.some((b) => unread.includes(b))) { const before = chosen.length; take(unread, Math.min(goal.count, chosen.length + 1)); given += chosen.length - before; }
  }
  take(goal.types.length ? open.filter((b) => b.types.some((t) => goal.types.includes(t))) : open, goal.count);
  const short = goal.count - chosen.length;
  if (short > 0) {
    take(open, goal.count);
    notes.push(`We ran out of unread books in the types you chose, so ${short === 1 ? '1 book comes' : `${short} books come`} from other types.`);
  }
  return { goal, notes, chosen };
}

// ---- Spreading across the year ----
function schedule(chosen, goal, from) {
  const n = chosen.length;
  const slots = chosen.map((_, i) => from + Math.floor((i * (12 - from)) / n));
  // With few books, move a slot out of a busy month when the next one is free.
  slots.forEach((m, i) => { if (goal.busy.includes(m)) for (const to of [m + 1, m - 1]) if (to >= from && to < 12 && !goal.busy.includes(to) && !slots.includes(to)) { slots[i] = to; break; } });
  slots.sort((a, b) => a - b);
  const months = Array.from({ length: 12 }, () => []);
  const left = [...chosen];
  // Busy months take the lightest books first.
  const light = [...chosen].sort((a, b) => effort(a) - effort(b));
  for (const m of slots.filter((x) => goal.busy.includes(x))) { const b = light.shift(); months[m].push(b); left.splice(left.indexOf(b), 1); }
  // The rest go in order of fit, avoiding the same main type twice running.
  let last = null;
  for (const m of slots.filter((x) => !goal.busy.includes(x))) {
    const [b] = left.splice(Math.max(0, left.findIndex((x) => x.types[0] !== last)), 1);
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
export function swap(plan, id, lib, taste, rejected) {
  const chosen = plan.months.flat();
  const old = chosen.find((b) => b.id === id);
  const later = chosen.filter((b) => old.series && b.series === old.series && b.part > old.part);
  const others = chosen.filter((b) => b.id !== id);
  const open = lib.books.filter((b) => !taste.done.has(b.id) && !rejected.includes(b.id) && b.id !== id && !(old.series && b.series === old.series));
  const pick = (pool) => best(rank(pool, taste, plan.goal), taste, others, lib);
  const next = pick(open.filter((b) => b.types[0] === old.types[0])) ?? pick(plan.goal.types.length ? open.filter((b) => b.types.some((t) => plan.goal.types.includes(t))) : open) ?? pick(open);
  if (!next) return plan;
  let out = { ...plan, months: fixSeries(plan.months.map((l) => l.map((b) => (b.id === id ? next : b)))) };
  if (later.length) out = swap(out, later[0].id, lib, taste, [...rejected, id]); // without book 1, book 2 has to go too
  return out;
}

// ---- Why this book ---- Only facts the code can check.
const kind = (t) => TYPES[t].toLowerCase().replace('india', 'India');
export function reason(b, taste, goal, lib, must = []) {
  if (must.includes(b.id)) return 'You added this one.';
  if (taste.wanted.has(b.id)) return 'It’s already on your Want to Read shelf.';
  const keys = b.authors.map(authorKey);
  const by = taste.loved.find((l) => keys.includes(l.who));
  if (by) return taste.fromList ? `By the author of ${by.title}, on your list.` : `You loved ${by.title}, by the same author.`;
  const asked = goal.authors.find((a) => keys.includes(authorKey(a)));
  if (asked) return `You asked for ${b.authors[0]}.`;
  // The loved book with the strongest link to this one
  let like = null, top = 0;
  for (const l of taste.loved) for (const [j, s] of lib.links.get(l.i) ?? []) if (j === b.i && s * l.rating > top) { like = l; top = s * l.rating; }
  // Books newer than the ratings have hand-made links, so they don't claim to come from readers.
  if (like) return b.i < lib.rated && like.i < lib.rated ? `Readers who loved ${like.title} loved this too.` : `Close to ${like.title}, ${taste.fromList ? 'on your list' : 'which you loved'}.`;
  const same = taste.loved.find((l) => l.types[0] && l.types[0] === b.types[0]);
  if (same) return `More ${kind(b.types[0])}, like ${same.title}.`;
  const type = b.types.find((t) => goal.types.includes(t));
  return type ? `You asked for ${kind(type)}.` : 'A well-loved book to widen your reading.';
}

export const pagesIn = (list) => list.reduce((n, b) => n + length(b), 0);
export const genre = (b) => b.types.slice(0, 2).map((t) => TYPES[t]).filter(Boolean).join(', ');
export const about = (b) => [b.authors.join(', '), b.pages ? `${b.pages} pages` : '', genre(b)].filter(Boolean).join(' · ');
const query = (b) => encodeURIComponent(`${b.title.split(':')[0]} ${b.authors[0]}`);
export const links = (b) => ({ amazon: `https://www.amazon.in/s?k=${query(b)}&i=stripbooks`, flipkart: `https://www.flipkart.com/search?q=${query(b)}` });
export const priceLink = (b) => `/book-prices?title=${encodeURIComponent(b.title.split(':')[0])}&author=${encodeURIComponent(b.authors[0] ?? '')}`;
export { surname, titleKey, words };
