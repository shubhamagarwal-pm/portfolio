// A search box that shows nothing until 3 letters, then only what matches.
// Results from the page's own list come first; the rest arrive from Open Library a moment later.
import { MIN, words } from './library.js';

let count = 0;
export function combo(input, { local, live, label, detail, onPick }) {
  const id = `opts-${++count}`;
  const box = Object.assign(document.createElement('div'), { className: 'opts', hidden: true });
  const list = Object.assign(document.createElement('ul'), { id });
  const status = Object.assign(document.createElement('p'), { className: 'opts-status' });
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', input.labels?.[0]?.textContent ?? 'Results');
  status.setAttribute('role', 'status');
  box.append(list, status);
  input.after(box);
  for (const [k, v] of Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': id, autocomplete: 'off' })) input.setAttribute(k, v);

  let items = [], at = -1, timer, stop;
  const open = (yes) => { box.hidden = !yes; input.setAttribute('aria-expanded', String(yes)); if (!yes) { at = -1; input.removeAttribute('aria-activedescendant'); } };
  const mark = (n) => {
    at = n;
    [...list.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === n)); if (i === n) { input.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } });
  };
  const pick = (i) => { const it = items[i]; if (!it) return; clear(); onPick(it); };
  const clear = () => { clearTimeout(timer); stop?.abort(); input.value = ''; items = []; open(false); };
  function draw(message) {
    list.replaceChildren(...items.map((it, i) => {
      const li = Object.assign(document.createElement('li'), { id: `${id}-${i}` });
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === at));
      li.append(Object.assign(document.createElement('span'), { className: 'opt-name', textContent: label(it) }));
      const d = detail(it);
      if (d) li.append(Object.assign(document.createElement('span'), { className: 'opt-by', textContent: d }));
      li.onmousedown = (e) => e.preventDefault(); // keep the cursor in the box
      li.onclick = () => pick(i);
      return li;
    }));
    status.textContent = message;
    status.hidden = !message;
    open(items.length > 0 || !!message);
  }
  input.addEventListener('input', () => {
    clearTimeout(timer);
    stop?.abort();
    at = -1;
    const q = input.value;
    if (words(q).length < MIN) { items = []; open(false); return; }
    items = local(q);
    draw('Searching more books…');
    timer = setTimeout(async () => {
      stop = new AbortController();
      const mine = stop;
      try {
        const more = await live(q, mine.signal);
        if (mine.signal.aborted) return;
        const names = new Set(items.map((i) => `${words(label(i))}|${words(detail(i) ?? '')}`));
        items = [...items, ...more.filter((m) => !names.has(`${words(label(m))}|${words(detail(m) ?? '')}`))].slice(0, 9);
        draw(items.length ? '' : 'No match. Check the spelling.');
      } catch {
        if (!mine.signal.aborted) draw(items.length ? '' : 'No match in our list, and Open Library didn’t answer. Try again in a moment.');
      }
    }, 350);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); if (!box.hidden) pick(at < 0 ? 0 : at); }
    else if (box.hidden) return;
    else if (e.key === 'ArrowDown') { e.preventDefault(); mark((at + 1) % Math.max(1, items.length)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mark(at <= 0 ? items.length - 1 : at - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); open(false); }
  });
  input.addEventListener('blur', () => open(false));
  input.addEventListener('focus', () => { if (items.length) open(true); });
}
