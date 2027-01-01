// The 12-month calendar: which days of each month are reading days. Shared by the build and the page.
import { pagesIn } from './planner.js';

export const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// One pace for the whole year, so tiles compare fairly: 30 pages a day, or more if the fullest month needs it.
export function paceFor(months, [y, m]) {
  const need = months.map((list, i) => pagesIn(list) / new Date(y, m + i + 1, 0).getDate());
  return Math.max(30, Math.ceil(Math.max(...need) / 10) * 10);
}

// blanks: empty squares before the 1st (weeks start on Monday). days[n]: which book (0, 1, 2…) is read that day, or -1.
export function month([y, m], i, list, pace) {
  const first = new Date(y, m + i, 1), count = new Date(y, m + i + 1, 0).getDate();
  const days = Array(count).fill(-1);
  let pages = 0, at = 0;
  list.forEach((b, k) => { pages += pagesIn([b]); const end = Math.min(count, Math.max(at + 1, Math.ceil(pages / pace))); while (at < end) days[at++] = k; });
  return { name: NAMES[first.getMonth()], year: first.getFullYear(), blanks: (first.getDay() + 6) % 7, days };
}
