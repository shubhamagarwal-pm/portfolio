import { checkDraft, verifyQuote, lintVoice } from './checker.js';
import { searchPrompt, anglesPrompt, draftPrompt, parsePack, parseStories, rankStories } from './prompts.js';
import { REPLAYS } from './replays.js';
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

const fromReplay = (i, a = 0) => ({ kind: 'example', replay: i, title: REPLAYS[i].title, text: REPLAYS[i].text, url: null, facts: REPLAYS[i].facts, angles: REPLAYS[i].angles, india: REPLAYS[i].india, angle: a, take: '', draft: REPLAYS[i].drafts[a], dropped: 0, note: '' });
let S = { tab: 'example', stories: [], editing: false, hot: -1, rated: null, ...fromReplay(0) };
let ctl = null;

// ---- Claude, on the visitor's own account ----
const samplePromise = (async () => { try { return (await window.claude?.use?.('sample')) ?? null; } catch { return null; } })();
const NO_CLAUDE = 'Live runs need you to be signed in to Claude. The saved examples work without it.';
const COPY = {
  not_granted: 'Claude access wasn\'t allowed, so this can\'t run. The saved examples still work.',
  sampling_disabled: 'Claude isn\'t available for this account. The saved examples still work.',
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
  } finally { ctl = null; lock(false); }
}
function lock(on) { for (const id of ['p-go', 's-go', 'write', 'ev-run']) $(id).disabled = on; document.querySelectorAll('.angle,.story').forEach((b) => { b.disabled = on; }); }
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

async function getPack(sample, signal, text) {
  const pack = shaped(parsePack(await sample.json(anglesPrompt(text), { signal, cache: false })));
  const kept = pack.facts.filter((f) => verifyQuote(f.quote, text)); // only quotes found word for word reach the writer
  return { ...pack, kept, dropped: pack.facts.length - kept.length };
}
async function getDraft(sample, signal, { title, facts, angle, take }, onText) {
  const { text, truncated } = await sample(draftPrompt({ title, facts, angle, take }), { signal, cache: false, onText });
  if (truncated) throw { code: 'bad_shape' };
  return text.trim();
}

async function loadSource({ kind, title, text, url }, retry) {
  const pack = await ask('Reading the story and finding angles. This can take up to a minute.', (s, sig) => getPack(s, sig, text), retry);
  if (!pack) return;
  if (!pack.usable) return say(`Claude passed on this one. ${pack.reason}`, { calm: true });
  if (!pack.kept.length) return say('None of Claude\'s quotes matched the source word for word, so there is nothing safe to write from. Try again.', { retry });
  Object.assign(S, { kind, replay: null, title, text, url, facts: pack.kept, angles: pack.angles, india: pack.india, angle: 0, take: '', draft: '', dropped: pack.dropped, editing: false, rated: null, hot: -1 });
  render();
  $('work').scrollIntoView({ block: 'start' });
}

async function write() {
  const job = { title: S.title, facts: S.facts, angle: S.angles[S.angle], take: S.take };
  const before = S.draft;
  const draft = await ask('Writing the draft. The check runs when it finishes.', (s, sig) => getDraft(s, sig, job, ({ text }) => { $('draft-col').hidden = false; $('post').textContent = text; }), write);
  Object.assign(S, { draft: draft ?? before, editing: false, hot: -1 });
  if (draft) S.rated = null;
  render();
}

// ---- Render ----
const check = () => checkDraft(S.draft, S.facts, S.kind === 'search' ? null : S.text, S.take);

function render() {
  for (const t of ['example', 'paste', 'search']) { $(`tab-${t}`).setAttribute('aria-selected', S.tab === t); $(`pane-${t}`).hidden = S.tab !== t; }
  $('examples').replaceChildren(...REPLAYS.map((r, i) => storyButton(r.title, r.beat, '', S.replay === i, () => { Object.assign(S, fromReplay(i), { editing: false, hot: -1, rated: null }); say(''); render(); })));
  $('found').replaceChildren(...S.stories.map((s) => storyButton(s.title, `${s.source}${s.seen ? '' : ' · link not confirmed by search'}`, s.why, S.url === s.url, () => pickStory(s))));

  $('src-title').textContent = S.title;
  $('src-note').textContent = S.india;
  $('src-text').textContent = S.text;
  $('src-box').querySelector('summary').textContent = S.kind === 'search' ? 'See what search returned' : 'Read the source';
  $('angles').replaceChildren(...S.angles.map((a, i) => {
    const b = el('button', { className: `angle${i === S.angle ? ' picked' : ''}`, onclick: () => { S.angle = i; if (S.replay !== null) { S.draft = REPLAYS[S.replay].drafts[i]; S.editing = false; S.hot = -1; S.rated = null; } render(); } }, el('small', { textContent: a.type }), el('b', { textContent: a.title }), el('span', { textContent: a.description }));
    b.setAttribute('aria-pressed', i === S.angle);
    return b;
  }));
  if ($('take').value !== S.take) $('take').value = S.take;
  $('write').textContent = S.draft ? 'Write a new draft with Claude' : 'Write the draft';
  $('write-note').textContent = [S.dropped ? `${S.dropped} quote${S.dropped > 1 ? 's' : ''} dropped: not word for word in the source.` : '', 'Uses your own Claude account.'].filter(Boolean).join(' ');
  $('draft-col').hidden = !S.draft && !S.editing;
  renderDraft();
  if (S.url) $('src-note').append(' ', el('a', { href: S.url, target: '_blank', rel: 'noopener', textContent: 'Open the article' }));
}
const storyButton = (title, meta, why, on, onclick) => { const b = el('button', { className: `story${on ? ' picked' : ''}`, onclick }, el('b', { textContent: title }), el('span', { className: 'small muted', textContent: meta }), why ? el('span', { className: 'small', textContent: why }) : null); b.setAttribute('aria-pressed', on); return b; };

const WHERE = { verified: 'Confirmed in the source', quoted: 'Quote not confirmed', yours: 'From your own take', flagged: 'Not in any quote' };
function renderDraft() {
  const c = check(), d = S.draft;
  const unsure = c.numbers.filter((n) => n.status === 'quoted').length;
  $('score').replaceChildren(
    el('b', { className: c.flagged ? 'wrong' : unsure ? 'part' : 'good', textContent: !c.total ? 'No numbers to check' : c.flagged ? `${c.flagged} of ${c.total} numbers flagged` : unsure ? `${c.total} numbers, quotes not confirmed` : `${c.total} of ${c.total} numbers backed` }),
    el('span', { className: 'muted', textContent: c.flagged ? 'Fix or remove them before you post.' : unsure ? 'Open the article and check them, or paste it in.' : c.total ? 'Each one matches a quote in the source.' : '' }));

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
for (const t of ['example', 'paste', 'search']) $(`tab-${t}`).onclick = () => { S.tab = t; render(); };
document.querySelector('.tabs').addEventListener('keydown', (e) => { const o = ['example', 'paste', 'search'], d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; S.tab = o[(o.indexOf(S.tab) + d + 3) % 3]; render(); $(`tab-${S.tab}`).focus(); });

function paste() {
  const text = $('p-text').value.trim();
  if (text.length < 80) return say('Paste a bit more of the article first: a paragraph or two is enough.', { calm: true });
  loadSource({ kind: 'paste', title: $('p-title').value.trim() || text.split(/[.\n]/)[0].slice(0, 100), text, url: null }, paste);
}
$('p-go').onclick = paste;

async function search() {
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const found = await ask('Searching the web and ranking stories. This can take a minute or two.', async (sample, signal) => {
    const limits = await sample.limits().catch(() => null);
    if (!limits?.webSearch) throw { code: 'no_search' };
    const { text, sources = [] } = await sample(searchPrompt(today), { signal, webSearch: true, cache: false });
    let json; try { json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch { throw { code: 'invalid_json' }; }
    const seen = new Set(sources.map((s) => s.url));
    return shaped(rankStories(parseStories(json)).map((s) => ({ ...s, seen: seen.has(s.url) })));
  }, search);
  if (!found) return;
  S.stories = found;
  if (!found.length) say('No story passed the ranking rules today. Try again later or paste an article.', { calm: true });
  render();
}
COPY.no_search = 'Web search isn\'t available here. Paste an article instead.';
$('s-go').onclick = search;
const pickStory = (s) => loadSource({ kind: 'search', title: s.title, url: s.url, text: `${s.title}\n${s.summary}\n${s.facts.map((f) => f.quote).join('\n')}` }, () => pickStory(s));

$('take').oninput = (e) => { S.take = e.target.value; if (S.draft) renderDraft(); };
$('write').onclick = write;
$('edit').onclick = () => { S.editing = !S.editing; renderDraft(); if (S.editing) $('ed').focus(); };
$('ed').oninput = (e) => { S.draft = e.target.value; S.hot = -1; renderDraft(); };
$('break').onclick = () => {
  const n = check().numbers.find((x) => x.status !== 'flagged' && /\d/.test(x.raw));
  if (!n) return;
  for (let k = 1; k < 10; k++) { // change its last digit until the result matches nothing in the source
    const raw = n.raw.replace(/\d(?=\D*$)/, (d) => (+d + k) % 10);
    const next = S.draft.slice(0, n.start) + raw + S.draft.slice(n.end);
    if (checkDraft(next, S.facts, S.kind === 'search' ? null : S.text, S.take).flagged > check().flagged) { S.draft = next; break; }
  }
  S.hot = -1; renderDraft();
  $('score').scrollIntoView({ block: 'nearest' });
};
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(S.draft); $('copy').textContent = 'Copied'; } catch { S.editing = true; renderDraft(); $('ed').select(); } };

// ---- Evals ----
const LIVE = [...GENERATION, ...ADVERSARIAL];
const chk = CHECKER.map((c) => ({ c, r: runChecker(c) }));
const RUN_KEY = 'evals-3'; // the prompts changed after runs 1 and 2, so those are kept but never mixed in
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
  $('ev-list').replaceChildren(...LIVE.filter((c) => runs[c.id]).map((c) => {
    const r = runs[c.id];
    const d = el('details', { className: 'case', open: openIds.includes(c.id) }, el('summary', {}, el('span', { className: r.pass ? 'good' : 'wrong', textContent: r.pass ? 'Pass' : 'Fail' }), ` ${c.id} ${c.name ?? c.title}${r.abstained ? ': passed on the story' : `: ${r.numbers - r.flagged} of ${r.numbers} numbers backed`}`));
    d.dataset.id = c.id;
    d.append(el('pre', { textContent: r.abstained ? r.reason : [...r.angles, '', r.draft, r.flagged ? `\nFlagged: ${r.flaggedRaw.join(', ')}` : '', r.voice?.length ? `Voice: ${r.voice.join('; ')}` : ''].join('\n') }));
    if (!r.abstained) for (const [k, q] of [['human_distinct', 'Are the three angles really different?'], ['human_post', 'Would you post it after minor edits?']]) {
      const row = el('div', { className: 'row', style: 'padding:4px 0' }, el('span', { className: 'small', textContent: q }));
      for (const [t, v] of [['Yes', true], ['No', false]]) { const b = el('button', { className: 'tag', textContent: t, onclick: () => { r[k] = v; store.set(RUN_KEY, runs); renderEvals(); } }); b.setAttribute('aria-pressed', r[k] === v); row.append(b); }
      d.append(row);
    }
    return d;
  }));
  const left = LIVE.filter((c) => !runs[c.id]).length;
  $('ev-run').textContent = left ? `Run next ${Math.min(4, left)}` : 'All 16 done';
  $('ev-run').disabled = !left || !!ctl;
}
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
    const batch = LIVE.filter((c) => !runs[c.id]).slice(0, 4);
    for (const c of batch) { // at most 4 per click, and the first error stops the batch
      note(`${c.id}: finding angles…`);
      const t0 = Date.now();
      const pack = await getPack(sample, signal, c.text);
      let draft = '';
      if (pack.usable) { note(`${c.id}: writing…`); draft = await getDraft(sample, signal, { title: c.title, facts: pack.kept, angle: pack.angles[0], take: '' }); }
      runs[c.id] = { ...scoreCase(c, pack, draft), seconds: Math.round((Date.now() - t0) / 1000) };
      store.set(RUN_KEY, runs);
      renderEvals();
    }
    note('Done. Open a case to read it.');
  } catch (e) { note(signal.aborted ? 'Stopped. Finished cases are kept.' : `${errText(e)} Finished cases are kept.`); }
  finally { ctl = null; lock(false); $('ev-stop').hidden = true; renderEvals(); }
};
$('ev-stop').onclick = () => ctl?.abort();
$('ev-clear').onclick = () => { if (ctl) return; runs = {}; store.set(RUN_KEY, runs); $('ev-status').textContent = ''; renderEvals([]); };
$('ev-copy').onclick = async () => { const out = JSON.stringify({ date: new Date().toLocaleDateString('en-CA'), run: 3, runs: Object.values(runs), earlier: [store.get('evals', {}), store.get('evals-2', {})].map(Object.values), ratings: store.get('ratings', []) }, null, 1); try { await navigator.clipboard.writeText(out); $('ev-status').textContent = 'Results copied.'; } catch { $('ev-status').textContent = 'Your browser blocked copying. Try again after clicking inside the page.'; } };

// ---- Start; keep the visitor's work if a new version loads while they're here ----
const start = (d) => {
  if (d?.S?.facts) S = d.S;
  if (d?.p) { $('p-title').value = d.p[0]; $('p-text').value = d.p[1]; }
  render(); renderEvals([]);
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, p: [$('p-title').value, $('p-text').value] }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
