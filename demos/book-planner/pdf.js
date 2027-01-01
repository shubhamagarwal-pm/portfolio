// The whole plan as a PDF: the calendar on page 1, then every book with its reason and store links.
// A small writer of our own, loaded only when someone presses Download. It uses the two Helvetica fonts every PDF reader has.
import { layout } from './calendar.js';
import { genre, links, pagesIn } from './planner.js';

const W = 842, H = 595, M = 36; // A4, landscape
const INK = [26, 24, 21], MUTED = [94, 88, 80], ACCENT = [194, 65, 12], LINE = [221, 214, 203], PALE = [244, 241, 235], WHITE = [255, 255, 255];
const SHADES = [ACCENT, [224, 158, 132], [240, 205, 190], [196, 192, 186]];

// Letter widths from Adobe's font files, for characters 32 to 126.
const REGULAR = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const BOLD = '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
const SPECIAL = { '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151 };

// To the font's own alphabet. Returns null for scripts it doesn't have, such as Hindi; those are drawn as a picture.
export function encode(s) {
  let out = '';
  for (const c of s.normalize('NFC')) {
    if (c.charCodeAt(0) < 256) { out += c; continue; }
    if (SPECIAL[c]) { out += String.fromCharCode(SPECIAL[c]); continue; }
    const base = c.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    if (![...base].every((x) => x.charCodeAt(0) < 256)) return null;
    out += base;
  }
  return out;
}
export function width(s, size, bold) {
  const table = bold ? BOLD : REGULAR;
  return ([...s].reduce((n, c) => { const k = c.normalize('NFKD').charCodeAt(0) - 32; return n + (table[k] ?? 556); }, 0) * size) / 1000;
}
function wrap(s, size, bold, max, lines) {
  const out = [];
  let line = '';
  for (const word of s.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (!line || width(next, size, bold) <= max) line = next;
    else { out.push(line); line = word; }
  }
  if (line) out.push(line);
  const cut = out.length > lines;
  return out.slice(0, lines).map((l, i) => {
    let t = cut && i === lines - 1 ? `${l}…` : l;
    while (width(t, size, bold) > max && t.length > 2) t = `${t.replace(/…$/, '').slice(0, -1).trimEnd()}…`;
    return t;
  });
}

// paint(text, size, bold, color, max) → { data, px: [w, h], w, h }: a JPEG of the text, from the page's canvas.
export function planPdf({ plan, when, done, speed, why, site }, paint) {
  const pages = [], images = [];
  let page;
  const n = (x) => +x.toFixed(2);
  const color = (c) => c.map((v) => n(v / 255)).join(' ');
  const put = (s) => page.ops.push(s);
  const newPage = () => { page = { ops: [], links: [] }; pages.push(page); };
  const esc = (s) => s.replace(/[\\()]/g, '\\$&').replace(/[\r\n]/g, ' ');
  // y runs down from the top of the page, as on screen.
  function box(x, y, w, h, fill, line, r = 2.5) {
    const b = H - y - h, k = r * 0.45, t = b + h, e = x + w;
    put(`${fill ? `${color(fill)} rg ` : ''}${line ? `${color(line)} RG 0.7 w ` : ''}${n(x + r)} ${n(b)} m ${n(e - r)} ${n(b)} l ${n(e - k)} ${n(b)} ${n(e)} ${n(b + k)} ${n(e)} ${n(b + r)} c ${n(e)} ${n(t - r)} l ${n(e)} ${n(t - k)} ${n(e - k)} ${n(t)} ${n(e - r)} ${n(t)} c ${n(x + r)} ${n(t)} l ${n(x + k)} ${n(t)} ${n(x)} ${n(t - k)} ${n(x)} ${n(t - r)} c ${n(x)} ${n(b + r)} l ${n(x)} ${n(b + k)} ${n(x + k)} ${n(b)} ${n(x + r)} ${n(b)} c ${fill && line ? 'B' : fill ? 'f' : 'S'}`);
  }
  const rule = (x, y, w) => put(`${color(LINE)} RG 0.6 w ${n(x)} ${n(H - y)} m ${n(x + w)} ${n(H - y)} l S`);
  const word = (s, x, y, size, bold, c, align) => { const at = align === 'right' ? x - width(s, size, bold) : align === 'center' ? x - width(s, size, bold) / 2 : x; put(`BT ${color(c)} rg /F${bold ? 2 : 1} ${size} Tf ${n(at)} ${n(H - y)} Td (${esc(s)}) Tj ET`); };
  // Writes up to `lines` lines and returns the height used.
  function text(s, x, y, { size = 9, bold = false, c = INK, max = 200, lines = 1, lead = 1.25 } = {}) {
    if (!s) return 0;
    const safe = encode(s);
    if (safe === null) {
      const p = paint?.(s, size, bold, c, max);
      if (p) { images.push(p); put(`q ${n(p.w)} 0 0 ${n(p.h)} ${n(x)} ${n(H - y - size * 0.3)} cm /I${images.length - 1} Do Q`); return size * lead; }
    }
    const rows = wrap(safe ?? s.replace(/[^\u0020-\u00ff]/g, '?'), size, bold, max, lines);
    // wrap() adds "…", which has its own code in the font
    rows.forEach((r, i) => word(r.replace(/…/g, '\x85'), x, y + i * size * lead, size, bold, c));
    return rows.length * size * lead;
  }

  const { tiles } = layout({ months: plan.months, ...when, done, speed: speed.pages });
  const books = tiles.flatMap((t) => t.books.map((x) => x.b)), total = pagesIn(books);
  const range = tiles.length > 1 ? `${tiles[0].name} to December ${when.year}` : `December ${when.year}`;

  // ---- Page 1: the calendar ----
  newPage();
  word(`My ${when.year} reading plan`, M, 54, 22, true, INK);
  word(range, W - M, 46, 10, true, INK, 'right');
  word(`${books.length} ${books.length === 1 ? 'book' : 'books'}, ${total.toLocaleString('en-IN')} pages`, W - M, 60, 10, false, MUTED, 'right');
  const gap = 10, top = 76, tw = (W - 2 * M - 3 * gap) / 4, th = (H - top - 44 - 2 * gap) / 3, pad = 9;
  tiles.forEach((t, i) => {
    const x = M + (i % 4) * (tw + gap), y = top + Math.floor(i / 4) * (th + gap), inner = tw - 2 * pad;
    box(x, y, tw, th, WHITE, LINE, 7);
    word(t.name, x + pad, y + 15, 9.5, true, INK);
    word(String(t.year), x + pad + width(`${t.name} `, 9.5, true), y + 15, 9.5, false, MUTED);
    const cw = (inner - 6 * 1.6) / 7, ch = 9.8;
    t.days.forEach((k, d) => {
      const at = d + t.blanks, cx = x + pad + (at % 7) * (cw + 1.6), cy = y + 22 + Math.floor(at / 7) * (ch + 1.5);
      box(cx, cy, cw, ch, k < 0 ? PALE : SHADES[k]);
      word(String(d + 1), cx + cw / 2, cy + 7.5, 6.5, false, k < 0 ? MUTED : k === 0 ? WHITE : INK, 'center');
    });
    const many = t.books.length, tight = many > 2;
    let by = y + 22 + 6 * (ch + 1.5) + (tight ? 9 : 15);
    if (!many) text(t.carry.length ? `Still reading ${t.carry[0]}` : 'No book', x + pad, by + 1, { size: 8, max: inner, lines: 2, c: MUTED });
    t.books.forEach(({ b, shade }) => {
      const size = tight ? 7.2 : 8.4, from = by - size;
      by += text(b.title, x + pad + 7, by, { size, bold: true, max: inner - 7, lines: many === 1 ? 2 : 1, c: done.includes(b.id) ? MUTED : INK });
      if (many < 4) by += text([b.authors[0], many > 1 ? genre(b) : ''].filter(Boolean).join(' · '), x + pad + 7, by, { size: size - 0.8, max: inner - 7, c: MUTED });
      if (many === 1) by += text(genre(b), x + pad + 7, by, { size: size - 0.8, max: inner - 7, c: ACCENT });
      box(x + pad, from + 1.5, 2.6, by - from - size - 0.5 + 1.5, SHADES[shade], null, 1);
      by += tight ? 0.5 : 2.5;
    });
  });
  const foot = (p, i, of) => { page = p; word(i ? site : `${speed.name}: shaded days show reading time at ${speed.pages} pages a day. Made at ${site}`, M, H - 20, 8, false, MUTED); word(`${i + 1} of ${of}`, W - M, H - 20, 8, false, MUTED, 'right'); };

  // ---- Then every book ----
  const X = { box: M, month: M + 22, book: M + 112, why: M + 412, buy: W - M - 92 };
  let y = H;
  const head = () => {
    newPage();
    word('The books', M, 52, 18, true, INK);
    for (const [k, s] of [['month', 'Month'], ['book', 'Book'], ['why', 'Why it’s here'], ['buy', 'Find it']]) word(encode(s), X[k], 74, 8.5, false, MUTED);
    rule(M, 81, W - 2 * M);
    y = 81;
  };
  tiles.forEach((t) => t.books.forEach(({ b }) => {
    if (y + 38 > H - 32) head();
    const line = y + 15.5;
    box(X.box, line - 9, 11, 11, WHITE, MUTED, 2);
    if (done.includes(b.id)) put(`${color(ACCENT)} RG 1.6 w ${n(X.box + 2.5)} ${n(H - line + 3)} m ${n(X.box + 4.8)} ${n(H - line + 0.8)} l ${n(X.box + 8.8)} ${n(H - line + 6.2)} l S`);
    word(`${t.name.slice(0, 3)} ${t.year}`, X.month, line, 10, false, ACCENT);
    let h = text(b.title, X.book, line, { size: 10.5, bold: true, max: 285, lines: 2 });
    h += text([b.authors.join(', '), b.pages ? `${b.pages} pages` : '', genre(b)].filter(Boolean).join(' · '), X.book, line + h, { size: 9, max: 285, lines: 2, c: MUTED });
    const r = text(why(b), X.why, line, { size: 9.5, max: X.buy - X.why - 16, lines: 3 });
    const to = links(b);
    let lx = X.buy;
    for (const [s, url] of [['Amazon', to.amazon], ['Flipkart', to.flipkart]]) { const w = width(s, 9.5, false); word(s, lx, line, 9.5, false, ACCENT); page.links.push([lx, H - line - 3, lx + w, H - line + 9, url]); lx += w + 12; }
    y = line + Math.max(h, r, 14) - 3;
    rule(M, y, W - 2 * M);
  }));
  pages.forEach((p, i) => foot(p, i, pages.length));

  // ---- The file ----
  const objects = [];
  const obj = (s) => objects.push(s); // returns its number
  const stream = (dict, body) => `<<${dict}/Length ${body.length}>>\nstream\n${body}\nendstream`;
  obj('<</Type/Catalog/Pages 2 0 R/Lang(en)>>');
  obj(''); // the page list, filled in below
  for (const f of ['Helvetica', 'Helvetica-Bold']) obj(`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`);
  const pics = images.map((p) => obj(stream(`/Type/XObject/Subtype/Image/Width ${p.px[0]}/Height ${p.px[1]}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, p.data)));
  const kids = pages.map((p) => {
    const body = obj(stream('', p.ops.join('\n')));
    const notes = p.links.map(([a, b, c, d, url]) => `<</Type/Annot/Subtype/Link/Rect[${[a, b, c, d].map(n).join(' ')}]/Border[0 0 0]/A<</S/URI/URI(${esc(url)})>>>>`).join('');
    return obj(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${body} 0 R/Resources<</Font<</F1 3 0 R/F2 4 0 R>>/XObject<<${pics.map((id, i) => `/I${i} ${id} 0 R`).join('')}>>>>/Annots[${notes}]>>`);
  });
  objects[1] = `<</Type/Pages/Count ${kids.length}/Kids[${kids.map((k) => `${k} 0 R`).join(' ')}]>>`;
  const info = obj(`<</Title(My ${when.year} reading plan)/Creator(Reading-year planner)>>`);
  let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const at = objects.map((o, i) => { const p = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${objects.length + 1}/Root 1 0 R/Info ${info} 0 R>>\nstartxref\n${xref}\n%%EOF`;
  return Uint8Array.from(out, (c) => c.charCodeAt(0));
}
