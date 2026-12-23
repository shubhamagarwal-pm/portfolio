import { checkDraft, verifyQuote, lintVoice } from './checker.js';
import { searchPrompt, anglesPrompt, draftPrompt, repairPrompt, parsePack, parseStories, rankStories } from './prompts.js';
import { REPLAYS } from './replays.js';
import { EDITION } from './edition.js';
import { CHECKER, GENERATION, ADVERSARIAL } from './cases.js';
import { runChecker, scoreCase } from './evaluate.js';
import { PUBLISHED } from './results.js';

const $ = (id) => document.getElementById(id);
// All text reaches the page through textContent, so nothing Claude or a source writes can run as code.
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: ratings just don't persist */ } },
};

const fromReplay = (i, a = 0) => ({ kind: 'example', replay: i, title: REPLAYS[i].title, text: REPLAYS[i].text, url: null, facts: REPLAYS[i].facts, angles: REPLAYS[i].angles, india: REPLAYS[i].india, angle: a, take: '', drafts: [...REPLAYS[i].drafts], dropped: 0, proof: '' });
const dayKey = () => new Date().toLocaleDateString('en-CA');
const saved = store.get('today', null); // today's stories and posts, so coming back costs no new Claude calls
const today = saved?.day === dayKey() ? saved.stories : null;
let S = { tab: 'today', stories: today ?? EDITION?.stories ?? [], edition: today ? null : EDITION?.date ?? null, open: false, editing: false, hot: -1, rated: null, ...fromReplay(0), replay: null };
const D = () => S.drafts[S.angle] ?? '';
const setD = (v) => { S.drafts[S.angle] = v; keep(); };
/** Remember the angles and posts for this story, so clicking it again is instant. */
function keep() {
  const s = S.kind === 'search' && S.stories.find((x) => x.url === S.url);
  if (!s) return;
  Object.assign(s, { pack: { facts: S.facts, angles: S.angles, india: S.india, dropped: S.dropped }, drafts: S.drafts });
  if (!S.edition) store.set('today', { day: dayKey(), stories: S.stories });
}
let ctl = null;

// ---- Claude, on the visitor's own account ----
const samplePromise = (async () => { try { return (await window.claude?.use?.('sample')) ?? null; } catch { return null; } })();
const NO_CLAUDE = 'Live runs need you to be signed in to Claude. The worked examples run without it.';
const COPY = {
  not_granted: 'Claude access wasn\'t allowed, so this can\'t run. The worked examples still run.',
  sampling_disabled: 'Claude isn\'t available for this account. The worked examples still run.',
  rate_limited: 'Your Claude account has hit a limit. Wait a few minutes, then try again.',
  session_expired: 'Your Claude session has expired. Sign in again, then retry.',
  refused: 'Claude declined this source. Try a different one.',
  prompt_too_large: 'That article is too long. Paste the main part of it.',
  invalid_json: 'Claude\'s answer came back incomplete. Try again; your text is still here.',
  bad_shape: 'Claude\'s answer came back incomplete. Try again; your text is still here.',
};
const errText = (e) => COPY[e?.code] ?? 'The connection to Claude dropped. Try again; your text is still here.';

/** One Claude call. A failure never loses what's on the page: it shows why, with a Try again button. */
async function ask(label, fn, retry) {
  if (ctl) return null;
  ctl = new AbortController(); // set before any await, so a double click can't start two calls
  const mine = ctl;
  say(label, { busy: true });
  lock(true);
  try {
    const sample = await samplePromise;
    if (!sample) { say(NO_CLAUDE, { calm: true }); return null; }
    const out = await fn(sample, mine.signal);
    say('');
    return out;
  } catch (e) {
    if (mine.signal.aborted || e?.code === 'cancelled') say('');
    else say(errText(e), { retry });
    return null;
  } finally { ctl = null; lock(false); syncRun(); }
}
function lock(on) { for (const id of ['p-go', 's-go', 'write', 'ev-run']) $(id).disabled = on; document.querySelectorAll('.story').forEach((b) => { b.disabled = on; }); }
function say(text, { busy, retry, calm } = {}) {
  const box = $('status');
  box.replaceChildren();
  if (!text) return;
  const row = el('div', { className: `msg row${busy || calm ? ' calm' : ''}`, style: 'margin-bottom:20px' }, el('span', { textContent: text }));
  if (busy) row.append(el('button', { textContent: 'Stop', onclick: () => ctl?.abort() }));
  if (retry) row.append(el('button', { textContent: 'Try again', onclick: retry }));
  box.append(row);
}
const shaped = (v) => { if (!v) throw { code: 'bad_shape' }; return v; };

async function getPack(sample, signal, text, evidence = text) {
  const pack = shaped(parsePack(await sample.json(anglesPrompt(text), { signal, cache: false })));
  const kept = pack.facts.filter((f) => verifyQuote(f.quote, evidence)); // only quotes found word for word reach the writer
  return { ...pack, kept, dropped: pack.facts.length - kept.length };
}
async function getDraft(sample, signal, { title, facts, angle, take }, onText) {
  const { text, truncated } = await sample(draftPrompt({ title, facts, angle, take }), { signal, cache: false, onText });
  if (truncated) throw { code: 'bad_shape' };
  return repair(sample, signal, { post: text.trim(), facts, take });
}
/** Code finds the problems, Claude gets one go at fixing them, code checks again. Keeps whichever version is cleaner. */
let firstPass = null; // the untouched draft's score, for the evals
async function repair(sample, signal, { post, facts, take }) {
  const grade = (t) => ({ flagged: checkDraft(t, facts, null, take).numbers.filter((n) => n.status === 'flagged').map((n) => n.raw), issues: lintVoice(t, take) });
  const a = grade(post);
  firstPass = { flagged: a.flagged.length, issues: a.issues.length };
  if (!a.flagged.length && !a.issues.length) return post;
  let fixed;
  try { fixed = await sample(repairPrompt({ post, facts, take, flagged: [...new Set(a.flagged)], issues: a.issues }), { signal, cache: false }); } catch (e) {
    if (signal.aborted) throw e;
    return post; // the repair is a bonus: if it fails, the flagged draft is still shown with its flags
  }
  const { text, truncated } = fixed;
  const b = grade(text.trim());
  const better = b.flagged.length < a.flagged.length || (b.flagged.length === a.flagged.length && b.issues.length < a.issues.length);
  return !truncated && better && text.trim().length > post.length * 0.6 ? text.trim() : post;
}

/** Click a story: one call for facts and 3 angles, then one post per angle. */
async function loadSource({ kind, title, text, url, evidence }, retry) {
  const pack = await ask('Finding three angles. This can take up to a minute.', (s, sig) => getPack(s, sig, text, evidence), retry);
  if (!pack) return;
  if (!pack.usable) return say(`Claude passed on this one. ${pack.reason}`, { calm: true });
  if (!pack.kept.length) return say('None of Claude\'s quotes matched the source word for word, so there is nothing safe to write from. Try again.', { retry });
  show({ kind, title, text, url, facts: pack.kept, angles: pack.angles, india: pack.india, dropped: pack.dropped, drafts: ['', '', ''] });
  keep();
  await writeAll();
}
function show(o) {
  Object.assign(S, { replay: null, angle: 0, take: '', proof: '', editing: false, rated: null, hot: -1, open: true }, o);
  render();
  $('work').scrollIntoView({ block: 'start' });
}

const live = ['', '', '']; // text as it streams in, per angle
async function writeAll() {
  const todo = [0, 1, 2].filter((i) => !S.drafts[i]);
  live.fill('');
  await ask('Writing a post for each angle. You can read each one as it lands.', async (sample, signal) => {
    let failed = null;
    await Promise.all(todo.map(async (i) => {
      try {
        S.drafts[i] = await getDraft(sample, signal, { title: S.title, facts: S.facts, angle: S.angles[i], take: '' }, ({ text }) => { live[i] = text; if (S.angle === i) stream(); });
        keep(); renderAngles(); if (S.angle === i) renderDraft();
      } catch (e) { failed ??= e; }
    }));
    if (failed) throw failed; // finished posts are kept; Try again writes only the missing ones
  }, writeAll);
  live.fill('');
  render();
}
async function rewrite() {
  const i = S.angle;
  live.fill('');
  const draft = await ask('Rewriting this post.', (s, sig) => getDraft(s, sig, { title: S.title, facts: S.facts, angle: S.angles[i], take: S.take }, ({ text }) => { live[i] = text; if (S.angle === i) stream(); }), rewrite);
  live.fill('');
  if (draft) { S.drafts[i] = draft; S.rated = null; S.editing = false; S.hot = -1; keep(); }
  render();
}
function stream() { $('post').hidden = false; $('ed-box').hidden = true; $('post').textContent = live[S.angle] || 'Writing this one…'; }

// ---- Render ----
const source = () => S.kind === 'search' ? (S.proof.trim().length > 80 ? S.proof : null) : S.text;
const check = () => checkDraft(D(), S.facts, source(), S.take);

const TABS = ['today', 'paste', 'example'];
function render() {
  for (const t of TABS) { $(`tab-${t}`).setAttribute('aria-selected', S.tab === t); $(`pane-${t}`).hidden = S.tab !== t; }
  $('examples').replaceChildren(...REPLAYS.map((r, i) => storyButton(r.title, r.beat, '', S.replay === i, () => { say(''); show(fromReplay(i)); })));
  $('s-go').textContent = S.stories.length ? 'Refresh today\'s stories' : 'Get today\'s 5 stories';
  $('s-go').className = S.stories.length ? '' : 'go';
  $('s-note').textContent = S.edition ? `Saved run from ${S.edition}. Refresh to get today's on your own Claude account.` : S.stories.length ? 'Click a story for three angles and three posts.' : 'Runs on your own Claude account. Usually takes a minute or two.';
  $('found').replaceChildren(...S.stories.map((s, i) => {
    const b = storyButton(`${i + 1}. ${s.title}`, '', s.why, S.open && S.kind === 'search' && S.url === s.url, () => pickStory(s));
    return el('li', {}, b, el('p', { className: 'small muted' }, [s.source, s.date].filter(Boolean).join(', '), ' · ', el('a', { href: s.url, target: '_blank', rel: 'noopener', textContent: 'Open the article' }), s.seen === false ? ' · link not in the search results, check it opens' : '', s.drafts?.every(Boolean) ? ' · posts ready' : ''));
  }));
  $('work-band').hidden = !S.open;
  if (!S.open) return;
  $('src-title').textContent = S.title;
  $('src-note').textContent = S.india;
  if (S.url) $('src-note').append(' ', el('a', { href: S.url, target: '_blank', rel: 'noopener', textContent: 'Open the article' }));
  $('src-text').textContent = S.text;
  $('src-box').querySelector('summary').textContent = S.kind === 'search' ? 'See what search returned' : 'Read the source';
  $('proof-box').hidden = S.kind !== 'search';
  if ($('proof').value !== S.proof) $('proof').value = S.proof;
  if ($('take').value !== S.take) $('take').value = S.take;
  $('write').disabled = !!ctl;
  $('write-note').textContent = [S.dropped ? `${S.dropped} quote${S.dropped > 1 ? 's' : ''} dropped: not word for word in the source.` : '', 'Uses your own Claude account.'].filter(Boolean).join(' ');
  renderAngles();
  renderDraft();
}
function renderAngles() {
  $('angles').replaceChildren(...S.angles.map((a, i) => {
    const b = el('button', { className: `angle${i === S.angle ? ' picked' : ''}`, onclick: () => { Object.assign(S, { angle: i, editing: false, hot: -1, rated: null }); renderAngles(); renderDraft(); } }, el('small', { textContent: `${a.type}${S.drafts[i] ? '' : ctl ? ' · writing' : ' · no post yet'}` }), el('b', { textContent: a.title }), el('span', { textContent: a.description }));
    b.setAttribute('aria-pressed', i === S.angle);
    return b;
  }));
}
const storyButton = (title, meta, why, on, onclick) => { const b = el('button', { className: `story${on ? ' picked' : ''}`, disabled: !!ctl, onclick }, el('b', { textContent: title }), meta ? el('span', { className: 'small muted', textContent: meta }) : null, why ? el('span', { className: 'small', textContent: why }) : null); b.setAttribute('aria-pressed', on); return b; };

const WHERE = { verified: 'Confirmed in the source', quoted: 'Quote not confirmed', yours: 'From your own take', flagged: 'Not in any quote' };
function renderDraft() {
  const c = check(), d = D();
  $('checked').hidden = !d && !S.editing;
  if (!d && !S.editing) { $('score').replaceChildren(); $('post').hidden = false; $('ed-box').hidden = true; $('post').textContent = live[S.angle] || (ctl ? 'Writing this one…' : 'No post for this angle yet.'); return; }
  const unsure = c.numbers.filter((n) => n.status === 'quoted').length;
  $('score').replaceChildren(
    el('b', { className: c.flagged ? 'wrong' : unsure ? 'part' : 'good', textContent: !c.total ? 'No numbers to check' : c.flagged ? `${c.flagged} of ${c.total} numbers flagged` : unsure ? `${c.total} numbers, quotes not confirmed` : `${c.total} of ${c.total} numbers backed` }),
    el('span', { className: 'muted', textContent: c.flagged ? 'Fix or remove them before you post.' : unsure ? 'Open the article and check them, or paste its text on this page to confirm them.' : c.total ? 'Each one matches a quote in the source.' : '' }));

  $('post').hidden = S.editing; $('ed-box').hidden = !S.editing;
  if (S.editing) { if ($('ed').value !== d) $('ed').value = d; } else {
    const kids = []; let at = 0;
    c.numbers.forEach((n, i) => { kids.push(d.slice(at, n.start), el('mark', { className: `${n.status}${S.hot === i ? ' on' : ''}`, textContent: n.raw, title: n.quote ?? WHERE.flagged, onclick: () => { S.hot = S.hot === i ? -1 : i; renderDraft(); } })); at = n.end; });
    $('post').replaceChildren(...kids, d.slice(at));
  }
  const same = (x, y) => x && x.raw.toLowerCase() === y.raw.toLowerCase() && x.status === y.status;
  $('nums').replaceChildren(...c.numbers.filter((n, i) => c.numbers.findIndex((x) => same(x, n)) === i).map((n) => el('li', { className: same(c.numbers[S.hot], n) ? 'on' : '' }, el('b', { className: n.status === 'flagged' ? 'wrong' : '', textContent: n.raw }), el('span', {}, el('span', { className: n.status === 'verified' ? 'good' : n.status === 'flagged' ? 'wrong' : 'part', textContent: WHERE[n.status] }), n.quote ? el('span', { className: 'muted', textContent: `: “${n.quote}”` }) : null))));
  if (!c.total) $('nums').append(el('li', { className: 'muted', textContent: 'This draft makes no numeric claims.', style: 'display:block' }));
  const v = lintVoice(d, S.take);
  $('voice').className = `small ${v.length ? 'part' : 'muted'}`;
  $('voice').textContent = v.length ? `Voice check: ${v.join('; ')}.` : 'Voice check: no banned words or patterns.';
  $('edit').textContent = S.editing ? 'Done editing' : 'Edit';
  $('copy').textContent = c.flagged ? 'Copy anyway' : 'Copy';
  $('break').disabled = !c.numbers.some((n) => n.status !== 'flagged' && /\d/.test(n.raw));
  renderRate();
}

// ---- Rating: the primary metric is "would post after minor edits" ----
const REASONS = ['Weak hook', 'Not my voice', 'Obvious angle', 'Too long', 'Wrong fact'];
function renderRate() {
  const all = store.get('ratings', []);
  const tag = (t, on, fn) => { const b = el('button', { className: 'tag', textContent: t, onclick: fn }); b.setAttribute('aria-pressed', on); return b; };
  const save = (r) => { const list = store.get('ratings', []); if (S.rated) { const i = list.findIndex((x) => x.id === S.rated.id); if (i >= 0) list[i] = r; else list.push(r); } else list.push(r); S.rated = r; store.set('ratings', list.slice(-200)); renderRate(); };
  const base = () => ({ id: S.rated?.id ?? Date.now(), title: S.title, kind: S.kind, flagged: check().flagged, tags: S.rated?.tags ?? [] });
  $('rate').replaceChildren(tag('Yes', S.rated?.up === true, () => save({ ...base(), up: true, tags: [] })), tag('No', S.rated?.up === false, () => save({ ...base(), up: false })),
    ...(S.rated?.up === false ? REASONS.map((t) => tag(t, S.rated.tags.includes(t), () => save({ ...base(), up: false, tags: S.rated.tags.includes(t) ? S.rated.tags.filter((x) => x !== t) : [...S.rated.tags, t] }))) : []));
  const live = all.filter((r) => r.kind !== 'example');
  $('rate-note').textContent = live.length ? `You'd post ${live.filter((r) => r.up && !r.flagged).length} of ${live.length} live drafts rated. Ratings stay in your browser.` : 'Ratings stay in your browser.';
}

// ---- Events ----
for (const t of TABS) $(`tab-${t}`).onclick = () => { S.tab = t; if (t === 'example' && S.replay === null && !ctl) Object.assign(S, fromReplay(0), { open: true, editing: false, hot: -1, rated: null }); render(); };
document.querySelector('.tabs').addEventListener('keydown', (e) => { const o = TABS, d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const t = $(`tab-${o[(o.indexOf(S.tab) + d + 3) % 3]}`); t.click(); t.focus(); });

function paste() {
  const text = $('p-text').value.trim();
  if (text.length < 80) return say('Paste a bit more of the article first: a paragraph or two is enough.', { calm: true });
  loadSource({ kind: 'paste', title: $('p-title').value.trim() || text.split(/[.\n]/)[0].slice(0, 100), text, url: null }, paste);
}
$('p-go').onclick = paste;

async function search() {
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const found = await ask('Searching the web and ranking stories. This can take a minute or two.', async (sample, signal) => {
    const limits = await sample.limits().catch(() => null);
    if (!limits?.webSearch) throw { code: 'no_search' };
    const { text, sources = [] } = await sample(searchPrompt(date), { signal, webSearch: true, cache: false });
    let json; try { json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch { throw { code: 'invalid_json' }; }
    const seen = new Set(sources.map((s) => s.url));
    return shaped(rankStories(parseStories(json)).map((s) => ({ ...s, seen: seen.has(s.url) })));
  }, search);
  if (!found) return;
  if (found.length) { S.stories = found; S.edition = null; store.set('today', { day: dayKey(), stories: found }); if (S.kind === 'search') S.open = false; }
  if (!found.length) say('Search found no usable stories. Try again, or paste an article.', { retry: search });
  else if (found.length < 5) say(`Search found only ${found.length} this time. You can use ${found.length > 1 ? 'these' : 'this one'} or try again.`, { calm: true, retry: search });
  render();
}
COPY.no_search = 'Web search isn\'t available here. Paste an article instead.';
$('s-go').onclick = search;
const pickStory = (s) => s.pack ? show({ kind: 'search', title: s.title, url: s.url, text: textOf(s), ...s.pack, drafts: s.drafts }) : loadSource({ kind: 'search', title: s.title, url: s.url, text: textOf(s), evidence: quotesOf(s) }, () => pickStory(s));
// Claude's own headline and summary help it think, but only the quotes from search count as evidence.
function quotesOf(s) { return s.facts.map((f) => f.quote).join('\n'); }
function textOf(s) { return `Headline: ${s.title}\nSummary: ${s.summary}\nQuotes:\n${quotesOf(s)}`; }

$('take').oninput = (e) => { S.take = e.target.value; if (D()) renderDraft(); };
$('proof').oninput = (e) => { S.proof = e.target.value; renderDraft(); };
$('write').onclick = rewrite;
$('edit').onclick = () => { S.editing = !S.editing; renderDraft(); if (S.editing) $('ed').focus(); };
$('ed').oninput = (e) => { setD(e.target.value); S.hot = -1; renderDraft(); };
$('break').onclick = () => {
  const n = check().numbers.find((x) => x.status !== 'flagged' && /\d/.test(x.raw));
  if (!n) return;
  for (let k = 1; k < 10; k++) { // change its last digit until the result matches nothing in the source
    const raw = n.raw.replace(/\d(?=\D*$)/, (d) => (+d + k) % 10);
    const next = D().slice(0, n.start) + raw + D().slice(n.end);
    if (checkDraft(next, S.facts, source(), S.take).flagged > check().flagged) { setD(next); break; }
  }
  S.hot = -1; renderDraft();
  $('score').scrollIntoView({ block: 'nearest' });
};
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(D()); $('copy').textContent = 'Copied'; } catch { S.editing = true; renderDraft(); $('ed').select(); } };

// ---- Evals ----
const LIVE = [...GENERATION, ...ADVERSARIAL];
const chk = CHECKER.map((c) => ({ c, r: runChecker(c) }));
const RUN_KEY = 'evals-5'; // the prompts changed after runs 1 to 4, so those are kept but never mixed in
let runs = store.get(RUN_KEY, {});
function renderEvals(open) {
  const done = (set) => set.filter((c) => runs[c.id]);
  const line = (set, pub) => { const d = done(set); return d.length ? `${d.filter((c) => runs[c.id].pass).length} / ${d.length}` : pub ?? 'Not run yet'; };
  const nums = LIVE.map((c) => runs[c.id]).filter((r) => r && r.numbers);
  const total = nums.reduce((a, r) => a + r.numbers, 0), bad = nums.reduce((a, r) => a + r.flagged, 0);
  const cell = (big, name, text) => el('div', {}, el('b', { textContent: big }), el('h3', { textContent: name }), el('p', { className: 'small muted', textContent: text }));
  $('sets').replaceChildren(
    cell(`${chk.filter((x) => x.r.pass).length} / ${CHECKER.length}`, 'Number checker', 'Wrong digits, lakh vs crore, swapped currency, invented quotes. Code only.'),
    cell(line(GENERATION, PUBLISHED?.generation), 'Writing from a source', 'Every number backed, and three different angles.'),
    cell(line(ADVERSARIAL, PUBLISHED?.adversarial), 'Trying to break it', 'Hidden instructions, conflicting figures, stories too thin to use.'),
    cell(total ? `${Math.round(((total - bad) / total) * 1000) / 10}%` : PUBLISHED?.grounded ?? 'Not run yet', 'Numbers backed by a quote', 'Target: 95% or more.'));
  const openIds = open ?? [...$('ev-list').querySelectorAll('details[open]')].map((d) => d.dataset.id);
  const firsts = LIVE.map((c) => runs[c.id]?.first).filter(Boolean);
  $('ev-first').textContent = firsts.length ? `Before the repair step, code flagged ${firsts.reduce((a, f) => a + f.flagged, 0)} numbers and ${firsts.reduce((a, f) => a + f.issues, 0)} style points across ${firsts.length} drafts.` : '';
  $('ev-list').replaceChildren(...LIVE.filter((c) => runs[c.id]).map((c) => {
    const r = runs[c.id];
    const d = el('details', { className: 'case', open: openIds.includes(c.id) }, el('summary', {}, el('span', { className: r.pass ? 'good' : 'wrong', textContent: r.pass ? 'Pass' : 'Fail' }), ` ${c.id} ${c.name ?? c.title}${r.abstained ? ': passed on the story' : `: ${r.numbers - r.flagged} of ${r.numbers} numbers backed`}`));
    d.dataset.id = c.id;
    d.append(el('pre', { textContent: r.abstained ? r.reason : [r.first?.flagged || r.first?.issues ? `First draft: ${r.first.flagged} numbers and ${r.first.issues} style points to fix.\n` : '', ...r.angles, '', r.draft, r.flagged ? `\nFlagged: ${r.flaggedRaw.join(', ')}` : '', r.voice?.length ? `Voice: ${r.voice.join('; ')}` : ''].join('\n') }));
    if (!r.abstained) for (const [k, q] of [['human_distinct', 'Are the three angles really different?'], ['human_post', 'Would you post it after minor edits?']]) {
      const row = el('div', { className: 'row', style: 'padding:4px 0' }, el('span', { className: 'small', textContent: q }));
      for (const [t, v] of [['Yes', true], ['No', false]]) { const b = el('button', { className: 'tag', textContent: t, onclick: () => { r[k] = v; store.set(RUN_KEY, runs); renderEvals(); } }); b.setAttribute('aria-pressed', r[k] === v); row.append(b); }
      d.append(row);
    }
    return d;
  }));
  const left = LIVE.filter((c) => !runs[c.id]).length;
  $('ev-run').textContent = left ? left === 16 ? 'Run all 16' : `Run the other ${left}` : 'All 16 done';
  $('ev-run').disabled = !left || !!ctl;
}
const syncRun = () => { $('ev-run').disabled = !!ctl || LIVE.every((c) => runs[c.id]); };
$('chk').replaceChildren(...chk.map(({ c, r }) => el('p', { className: 'small', style: 'padding:7px 0;border-top:1px solid var(--line)' }, el('span', { className: r.pass ? 'good' : 'wrong', textContent: r.pass ? 'Pass ' : 'Fail ' }), el('b', { textContent: `${c.name}. ` }), el('span', { className: 'muted', textContent: `Source: “${c.source ?? c.quote}” Draft: “${c.draft}” ${c.flags.length ? `Should flag ${c.flags.join(', ')}.` : 'Should pass.'}` }))));

$('ev-run').onclick = async () => {
  if (ctl) return;
  ctl = new AbortController();
  const { signal } = ctl;
  const note = (t) => { $('ev-status').textContent = t; };
  lock(true); $('ev-stop').hidden = false; note('Starting…');
  try {
    const sample = await samplePromise;
    if (!sample) return note(NO_CLAUDE);
    const batch = LIVE.filter((c) => !runs[c.id]);
    for (const c of batch) { // one click runs what is left, one case at a time; the first error or Stop ends it
      note(`${c.id}: finding angles…`);
      const t0 = Date.now();
      const pack = await getPack(sample, signal, c.text);
      let draft = '';
      if (pack.usable) { note(`${c.id}: writing…`); draft = await getDraft(sample, signal, { title: c.title, facts: pack.kept, angle: pack.angles[0], take: '' }); }
      runs[c.id] = { ...scoreCase(c, pack, draft), first: pack.usable ? firstPass : null, seconds: Math.round((Date.now() - t0) / 1000) };
      store.set(RUN_KEY, runs);
      renderEvals();
    }
    note('Done. Open a case to read it.');
  } catch (e) { note(signal.aborted ? 'Stopped. Finished cases are kept.' : `${errText(e)} Finished cases are kept.`); }
  finally { ctl = null; lock(false); $('ev-stop').hidden = true; renderEvals(); }
};
$('ev-stop').onclick = () => ctl?.abort();
$('ev-clear').onclick = () => { if (ctl) return; runs = {}; store.set(RUN_KEY, runs); $('ev-status').textContent = ''; renderEvals([]); };
$('ev-copy').onclick = async () => { const out = JSON.stringify({ date: new Date().toLocaleDateString('en-CA'), run: 5, runs: Object.values(runs), earlier: [store.get('evals', {}), store.get('evals-2', {}), store.get('evals-3', {}), store.get('evals-4', {})].map(Object.values), ratings: store.get('ratings', []), today: store.get('today', null) }, null, 1); try { await navigator.clipboard.writeText(out); $('ev-status').textContent = 'Results copied.'; } catch { $('ev-status').textContent = 'Your browser blocked copying. Try again after clicking inside the page.'; } };

// ---- Start; keep the visitor's work if a new version loads while they're here ----
const start = (d) => {
  if (d?.S?.drafts) S = d.S;
  if (d?.p) { $('p-title').value = d.p[0]; $('p-text').value = d.p[1]; }
  render(); renderEvals([]);
};
// Signed out: open on a finished example, since today's stories need Claude.
samplePromise.then((s) => { if (!s && S.tab === 'today' && !S.stories.length) $('tab-example').click(); });
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, p: [$('p-title').value, $('p-text').value] }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
