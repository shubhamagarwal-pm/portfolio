// The calendar for one year: which days belong to which book, at the reader's own speed.
// Only the current month and later are shown. Shared by the page and the PDF.
import { length } from './planner.js';

export const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const SPEEDS = [
  { id: 'dipper', name: 'Weekend dipper', pages: 5 },
  { id: 'slow', name: 'Slow burner', pages: 10 },
  { id: 'steady', name: 'Steady reader', pages: 20 },
  { id: 'turner', name: 'Page turner', pages: 40 },
  { id: 'super', name: 'Super reader', pages: 70 },
];

// m can be 12, which gives the length of the year.
const first = (y, m) => Math.round((Date.UTC(y, m, 1) - Date.UTC(y, 0, 1)) / 864e5); // days since 1 January
export const dayOfYear = (d) => first(d.getFullYear(), d.getMonth()) + d.getDate() - 1;
export const daysLeft = (y, day) => first(y, 12) - day;

// months: 12 lists, January first. from: the current month. made: the day of the year the plan was made.
export function layout({ months, year, from, made, done = [], speed }) {
  const end = first(year, 12), begin = Math.max(made, first(year, from));
  // Books read in past months are hidden; unread ones move to now.
  const queue = months.flatMap((list, i) => list.filter((b) => i >= from || !done.includes(b.id)).map((b) => ({ b, want: Math.max(first(year, i), begin), days: Math.max(1, Math.ceil(length(b) / speed)) })));
  // A book starts in its month, or earlier if the rest of the year would otherwise run out.
  let rest = 0;
  for (const q of [...queue].reverse()) { rest += q.days; q.latest = end - rest; }
  const late = [], tiles = [];
  let at = begin;
  for (const q of queue) {
    q.start = Math.max(at, Math.min(q.want, q.latest));
    at = q.stop = q.start + q.days;
    if (q.start >= end) late.push(q.b);
  }
  for (let m = from; m < 12; m++) {
    const a = first(year, m), z = first(year, m + 1), here = queue.filter((q) => q.start < z && q.stop > a && q.start < end);
    const days = Array(z - a).fill(-1);
    for (const q of here) {
      // Each book keeps its shade when it runs into the next month; a new one takes the first free shade.
      if (q.shade === undefined) { const used = here.map((x) => x.shade); q.shade = [0, 1, 2, 3].find((s) => !used.includes(s)) ?? 0; }
      for (let d = Math.max(a, q.start); d < Math.min(z, q.stop); d++) days[d - a] = q.shade;
    }
    tiles.push({ month: m, name: NAMES[m], year, blanks: (new Date(year, m, 1).getDay() + 6) % 7, days, books: here.filter((q) => q.start >= a).map((q) => ({ b: q.b, shade: q.shade })), carry: here.filter((q) => q.start < a).map((q) => q.b.title) });
  }
  return { tiles, late };
}
