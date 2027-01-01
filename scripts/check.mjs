// Post-build code checks on dist/. Part of the site's 30-check eval plan (docs/EVALS.md).
// Run: npm run build && node scripts/check.mjs   (exits 1 if any check fails)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import { createHash } from 'node:crypto';

const DIST = 'dist';
const results = [];
const check = (id, name, ok, detail = '') => results.push({ id, name, ok, detail });

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));
const pages = html.map((f) => ({ file: f, src: readFileSync(f, 'utf8') }));
const textFiles = files.filter((f) => ['.html', '.js', '.css', '.xml', '.txt', '.json', '.svg'].includes(extname(f)) || f.endsWith('_headers'));
const tryPages = (p) => relative(DIST, p.file).startsWith('try/');

// ---- Correctness ----
check('C1', '404 page exists', existsSync(join(DIST, '404.html')));
check('C2', 'sitemap and robots.txt present', existsSync(join(DIST, 'sitemap-index.xml')) && /Sitemap:/.test(readFileSync(join(DIST, 'robots.txt'), 'utf8')));

// Internal links resolve (files and #anchors)
const ids = new Map(pages.map((p) => [relative(DIST, p.file), new Set([...p.src.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const broken = [];
for (const p of pages) {
  for (const m of p.src.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)) {
    const [path, hash] = m[1].split('#');
    let target = path === '/' || path === '' ? 'index.html' : path.replace(/^\//, '');
    if (!extname(target)) target += '.html';
    if (!existsSync(join(DIST, target))) { broken.push(`${relative(DIST, p.file)} → ${m[1]}`); continue; }
    if (hash && target.endsWith('.html') && !ids.get(target)?.has(hash)) broken.push(`${relative(DIST, p.file)} → ${m[1]} (no #${hash})`);
  }
}
check('C3', 'internal links and anchors resolve', broken.length === 0, broken.join('; '));

// ---- Search and sharing ----
const missingMeta = [];
for (const p of pages) {
  const need = {
    title: /<title>[^<]{5,}<\/title>/,
    description: /<meta name="description" content="[^"]{20,}"/,
    canonical: /<link rel="canonical" href="https:\/\/[^"]+"/,
    'og:image': /<meta property="og:image" content="https:\/\/[^"]+\.png"/,
    'og:title': /<meta property="og:title" content="[^"]+"/,
    lang: /<html lang="en"/,
  };
  for (const [k, re] of Object.entries(need)) if (!re.test(p.src)) missingMeta.push(`${relative(DIST, p.file)}: ${k}`);
  if (/<link rel="canonical" href="[^"]*\/index"/.test(p.src)) missingMeta.push(`${relative(DIST, p.file)}: canonical ends in /index`);
}
check('S1', 'every page has title, description, canonical, OG tags, lang', missingMeta.length === 0, missingMeta.join('; '));

const png = readFileSync(join(DIST, 'og.png'));
check('S2', 'social image is 1200×630 and favicon set present', png.readUInt32BE(16) === 1200 && png.readUInt32BE(20) === 630 && ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'].every((f) => existsSync(join(DIST, f))));

const h1s = pages.filter((p) => (p.src.match(/<h1[\s>]/g) || []).length !== 1).map((p) => relative(DIST, p.file));
check('S3', 'exactly one <h1> per page', h1s.length === 0, h1s.join(', '));

// ---- Accessibility (static part; Lighthouse covers the rest) ----
const badImgs = pages.flatMap((p) => [...p.src.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]).filter((t) => !/\salt="/.test(t) || !/\swidth="/.test(t) || !/\sheight="/.test(t)));
check('A1', 'images have alt, width and height', badImgs.length === 0, badImgs.join(' '));
const emptyLinks = pages.flatMap((p) => [...p.src.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter((m) => !/aria-label="/.test(m[1]) && m[2].replace(/<[^>]+>/g, '').trim() === '').map((m) => m[0].slice(0, 80)));
check('A2', 'every link has an accessible name', emptyLinks.length === 0, emptyLinks.join(' '));
const noToggle = pages.filter((p) => !tryPages(p)).filter((p) => !(p.src.includes('class="skip-link"') && p.src.includes('data-theme-toggle') && p.src.includes("document.documentElement.dataset.theme"))).map((p) => relative(DIST, p.file));
check('A3', 'skip link and light/dark toggle on every page', noToggle.length === 0, noToggle.join(', '));
const css = pages.map((p) => p.src).join('');
check('A4', 'reduced-motion styles present', /prefers-reduced-motion:\s*reduce/.test(css));

// ---- Security and privacy ----
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/g;
const emailHits = textFiles.flatMap((f) => (readFileSync(f, 'utf8').match(EMAIL) || []).map((e) => `${relative(DIST, f)}: ${e}`)).filter((h) => !/@(?:2x|3x)\./.test(h));
check('P1', 'no email address in any built file', emailHits.length === 0, emailHits.join('; '));

const SECRET = /(sk-ant-[A-Za-z0-9_-]{10,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|xox[abp]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
const secretHits = textFiles.filter((f) => SECRET.test(readFileSync(f, 'utf8'))).map((f) => relative(DIST, f));
check('P2', 'no secrets in the build', secretHits.length === 0, secretHits.join(', '));

const headersText = readFileSync(join(DIST, '_headers'), 'utf8');
const scripts = pages.flatMap((p) => [...p.src.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].map((m) => ({ page: relative(DIST, p.file), attrs: m[1], body: m[2] })));
const badScripts = scripts.filter((s) => {
  if (/type="application\/ld\+json"/.test(s.attrs)) return false; // data, never executed
  const src = s.attrs.match(/src="([^"]+)"/)?.[1];
  if (!src) {
    // An inline script is allowed only if the CSP names its exact SHA-256 hash.
    const hash = createHash('sha256').update(s.body).digest('base64');
    if (headersText.includes(`'sha256-${hash}'`)) return false;
    s.attrs += ` (inline; to allow it, add 'sha256-${hash}' to script-src in public/_headers)`;
    return true;
  }
  return !(src.startsWith('/_astro/') || src.startsWith('https://static.cloudflareinsights.com/'));
});
check('P3', 'no unhashed inline or third-party scripts (except analytics)', badScripts.length === 0, badScripts.map((s) => `${s.page}: ${s.attrs}`).join('; '));

const headers = readFileSync(join(DIST, '_headers'), 'utf8');
const needHeaders = ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy'];
const missingHeaders = needHeaders.filter((h) => !headers.includes(`${h}:`));
check('P4', 'security headers configured', missingHeaders.length === 0, missingHeaders.join(', '));
check('P5', "CSP blocks inline scripts (no 'unsafe-inline' in script-src)", !/script-src[^;]*'unsafe-inline'/.test(headers) && /frame-ancestors 'none'/.test(headers));

const blankNoRel = pages.flatMap((p) => [...p.src.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((m) => m[0]).filter((t) => !/rel="[^"]*noopener/.test(t)));
check('P6', 'external links use rel="noopener"', blankNoRel.length === 0, blankNoRel.join(' '));

// ---- Performance budget (fonts excluded; Lighthouse measures the real thing) ----
const over = [];
for (const p of pages) {
  let bytes = Buffer.byteLength(p.src);
  for (const m of p.src.matchAll(/\s(?:src|href)="(\/_astro\/[^"]+\.(?:js|css))"/g)) bytes += statSync(join(DIST, m[1])).size;
  if (bytes > 100_000) over.push(`${relative(DIST, p.file)}: ${Math.round(bytes / 1024)} KB`);
}
check('F1', 'each page ≤ 100 KB of HTML+CSS+JS', over.length === 0, over.join('; '));
// Per page, because a visitor only loads the scripts of the page they open. Scripts loaded later (the planner's PDF) are left out.
const heavy = pages.map((p) => ({ page: relative(DIST, p.file), bytes: [...p.src.matchAll(/\ssrc="(\/_astro\/[^"]+\.js)"/g)].reduce((n, m) => n + statSync(join(DIST, m[1])).size, 0) })).filter((p) => p.bytes > 60_000);
check('F2', 'JavaScript on each page ≤ 60 KB', heavy.length === 0, heavy.map((p) => `${p.page}: ${p.bytes} bytes`).join('; '));

// ---- Report ----
const pad = (s, n) => String(s).padEnd(n);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${pad(r.id, 4)} ${r.name}${r.ok || !r.detail ? '' : `\n        ${r.detail}`}`);
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
