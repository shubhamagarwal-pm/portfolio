"""Builds the book list and the "readers who loved X also loved Y" links for /books.

Input:  goodbooks-10k (CC BY-SA 4.0): ratings.csv, books.csv, tags.csv and book_tags.csv, and books_enriched.csv from goodbooks-10k-extended (saved as ext.csv)
        catalogue.psv: our own 178 books, with notes. kin.psv: for books newer than the ratings, 3 similar older ones.
Output: public/books-data/list.json and near-0.json, near-1.json, …
Run:    python3 demos/book-planner/build-data.py <folder with ratings.csv and ext.csv>
Book descriptions in the dataset are not used.
"""
import ast, csv, json, re, sys, unicodedata
from pathlib import Path
import numpy as np, scipy.sparse as sp

SRC, HERE = Path(sys.argv[1]), Path(__file__).parent
OUT = HERE.parent.parent / 'public' / 'books-data'
GENRE = {'business': 'business', 'psychology': 'mind', 'self-help': 'mind', 'history': 'history', 'science': 'science', 'biography': 'biography', 'memoir': 'biography',
         'mystery': 'mystery', 'thriller': 'mystery', 'crime': 'mystery', 'suspense': 'mystery', 'fantasy': 'scifi', 'science-fiction': 'scifi', 'paranormal': 'scifi', 'sports': 'sport',
         'classics': 'classics', 'romance': 'romance', 'chick-lit': 'romance', 'young-adult': 'young', 'philosophy': 'ideas', 'religion': 'ideas', 'spirituality': 'ideas', 'christian': 'ideas',
         'graphic-novels': 'comics', 'comics': 'comics', 'manga': 'comics', 'contemporary': 'fiction', 'historical-fiction': 'fiction', 'fiction': 'fiction'}
INDIA = set('Ruskin Bond|Amish Tripathi|Chetan Bhagat|Devdutt Pattanaik|Ashwin Sanghi|Salman Rushdie|Vikram Seth|Amitav Ghosh|Arundhati Roy|Kiran Desai|Anita Desai|R.K. Narayan|Rohinton Mistry|Khushwant Singh|Ravinder Singh|Durjoy Datta|Preeti Shenoy|Rabindranath Tagore|Mahatma Gandhi|Mohandas K. Gandhi|Jawaharlal Nehru|A.P.J. Abdul Kalam|Vikas Swarup|William Dalrymple|Shashi Tharoor|Aravind Adiga|Chitra Banerjee Divakaruni|Manu Joseph|Thrity Umrigar|Rashmi Bansal|Anuja Chauhan|Vikram Chandra'.split('|'))
SKIP = re.compile(r'box(ed)? ?set|omnibus|collection set|#\d+(\.\d+)?\s*[-–&]\s*\d+|\b(books|volumes?|vols?\.?) \d+\s*[-–]\s*\d+|complete (series|set)|sampler|^untitled', re.I)

plain = lambda s: re.sub(r"['’.]", '', ''.join(c for c in unicodedata.normalize('NFKD', s) if not unicodedata.combining(c)).lower().replace('&', ' and '))
words = lambda s: re.sub(r'[^\w]+', ' ', plain(s)).replace('_', ' ').strip()
key = lambda t: re.sub(r'^(the|a|an) ', '', words(re.sub(r'^(.{3,}?)\s*(:|\s[-–—]\s).*$', r'\1', re.sub(r'\s*[(\[].*$', '', t))))
surname = lambda a: (re.sub(r' (jr|sr|ii|iii)$', '', words(a)).split(' ') or [''])[-1]

mine = list(csv.DictReader(open(HERE / 'catalogue.psv', encoding='utf8'), delimiter='|', quoting=csv.QUOTE_NONE))
own = {}
for m in mine:
    for t in filter(None, (m['title'], m['alias'])):
        for k in {key(t), key(re.sub(r'^.*?:\s*', '', t))}:
            for a in m['authors'].split(';'): own[(k, surname(a))] = m

# The extended file sometimes credits the wrong person. books.csv is the original, so it decides; on a clash the page count goes too.
first = {r['book_id']: r['authors'].split(',') for r in csv.DictReader(open(SRC / 'books.csv', encoding='utf8'))}
clash = 0
# Readers' own shelf names, used when a book's genres are missing or came from the wrong book. A kind needs several readers.
TAG = {**GENRE, 'non-fiction-history': 'history', 'biographies': 'biography', 'autobiography': 'biography', 'sci-fi': 'scifi', 'scifi': 'scifi', 'self-improvement': 'mind', 'finance': 'money', 'economics': 'money', 'investing': 'money', 'entrepreneurship': 'startups', 'historical': 'fiction', 'ya': 'young', 'children': 'young', 'childrens': 'young', 'children-s': 'young', 'picture-books': 'young', 'graphic-novel': 'comics', 'literary-fiction': 'fiction', 'literature': 'fiction', 'horror': 'mystery', 'politics': 'history', 'poetry': 'classics', 'humor': 'fiction', 'adult-fiction': 'fiction', 'erotica': 'romance'}
tag_name = {r['tag_id']: r['tag_name'] for r in csv.DictReader(open(SRC / 'tags.csv', encoding='utf8'))}
shelved = {}
for r in csv.DictReader(open(SRC / 'book_tags.csv', encoding='utf8')):
    t = TAG.get(tag_name[r['tag_id']])
    if t and int(r['count']) >= 5: d = shelved.setdefault(r['goodreads_book_id'], {}); d[t] = d.get(t, 0) + int(r['count'])
gr = {r['book_id']: r['goodreads_book_id'] for r in csv.DictReader(open(SRC / 'books.csv', encoding='utf8'))}

books, slot, row_of = [], {}, {}
def add(b): books.append(b); return len(books) - 1

for r in sorted(csv.DictReader(open(SRC / 'ext.csv', encoding='utf8')), key=lambda r: -int(float(r['ratings_count'] or 0))):
    raw = r['title'].strip()
    if SKIP.search(raw) or not re.search(r'[A-Za-z]', raw): continue
    author = re.sub(r'[\[\]"]', '', ast.literal_eval(r['authors'])[0]).strip(" '")
    author = re.sub(r'\s+', ' ', re.sub(r'\s*\(.*$', '', author))
    real = [re.sub(r'\s+', ' ', a).strip() for a in first[r['book_id']]]
    wrong = surname(author) not in map(surname, real)
    if wrong: author = real[0]; clash += 1
    title = re.sub(r'\s+', ' ', re.sub(r'\s*\([^()]*\)\s*$', '', raw)).strip()
    if len(title) > 60 and len(title.split(':')[0]) > 3: title = title.split(':')[0].strip()  # drop very long subtitles
    s = re.search(r'\(([^()]*?),?\s*(?:#|Book |Vol(?:ume|\.) ?)(\d+)\)\s*$', raw)
    if not title or not author: continue
    keys = {(key(title), surname(author))} | ({(key(r['original_title']), surname(author))} if r['original_title'] else set())
    hit = next((slot[k] for k in keys if k in slot), None)
    if hit is None:
        o = next((own[k] for k in keys if k in own), None)
        types = list(dict.fromkeys(GENRE[g] for g in ast.literal_eval(r['genres']) if g in GENRE))
        if types and types[0] == 'fiction' and len(types) > 1: types = types[1:] + ['fiction']
        if wrong: types = []  # the genres came from the wrong book too
        if not types:
            d = shelved.get(gr[r['book_id']], {})
            types = [t for t in sorted(d, key=lambda t: -d[t]) if d[t] >= max(d.values()) * 0.15][:3]
            if types and types[0] == 'fiction' and len(types) > 1: types = types[1:] + ['fiction']
        pages = int(float(r['pages'] or 0)); year = int(float(r['original_publication_year'] or 0))
        b = {'t': title, 'a': [author], 'p': pages if 40 <= pages <= 2500 and not wrong else 0, 'y': types[:4], 'd': year, 's': words(s[1]).replace(' ', '-') if s else '', 'n': int(s[2]) if s else 0, 'x': '', 'z': '', 'f': ''}
        ot = r['original_title'].strip()
        if ot and key(ot) != key(title) and re.search('[A-Za-z]', ot): b['z'] = ot
        if o: b |= {'t': o['title'], 'a': o['authors'].split(';'), 'p': int(o['pages']), 'y': o['types'].split(',') + (['classics'] if 'classics' in types and 'classics' not in o['types'] else []), 'x': o['note'], 'f': o['depth'], 'z': o['alias'] or b['z']}; o['done'] = 1
        if author in INDIA and 'india' not in b['y']: b['y'] = b['y'][:3] + ['india']
        if o and o['series']: b['s'], n = o['series'].split(':'); b['n'] = int(n)
        hit = add(b)
    for k in keys: slot.setdefault(k, hit)
    row_of[int(r['book_id'])] = hit

rated = len(books)
for m in mine:
    if 'done' in m: continue
    s = (m['series'].split(':') + ['', 0])[:2] if m['series'] else ('', 0)
    i = add({'t': m['title'], 'a': m['authors'].split(';'), 'p': int(m['pages']), 'y': m['types'].split(','), 'd': 0, 's': s[0], 'n': int(s[1]), 'x': m['note'], 'z': m['alias'], 'f': m['depth']})
    slot[(key(m['title']), surname(m['authors'].split(';')[0]))] = i

# "Loved" = 4 or 5 stars. Similarity = readers who loved both, scaled down for very popular books.
R = np.loadtxt(SRC / 'ratings.csv', delimiter=',', skiprows=1, dtype=np.int32)
R = R[R[:, 2] >= 4]
col = np.array([row_of.get(i, -1) for i in range(R[:, 1].max() + 1)])[R[:, 1]]
ok = col >= 0
L = sp.csr_matrix((np.ones(ok.sum(), np.float32), (R[ok, 0], col[ok])), shape=(R[:, 0].max() + 1, rated)); L.data[:] = 1
n = np.asarray(L.sum(0)).ravel()
C = (L.T @ L).tocsr()
near = []
for i in range(rated):
    a, b = C.indptr[i], C.indptr[i + 1]
    j, c = C.indices[a:b], C.data[a:b]
    sim = c / (np.sqrt(n[i]) * n[j] ** 0.62 + 12)
    sim[(c < 5) | (j == i)] = 0
    out, per = [], {}
    for k in np.argsort(-sim)[:120]:
        if sim[k] <= 0 or len(out) == 24: break
        who = surname(books[j[k]]['a'][0]); per[who] = per.get(who, 0) + 1
        if per[who] <= 3: out.append((int(j[k]), float(sim[k])))
    near.append(out)

# Newer books have no ratings here, so they borrow from 3 older books named in kin.psv.
find = {}
for i, b in enumerate(books): find.setdefault(key(b['t']), i)
missing = []
near += [[] for _ in range(len(books) - rated)]
for line in (HERE / 'kin.psv').read_text(encoding='utf8').strip().split('\n'):
    t, kin = line.split('|'); i = find.get(key(t)); ids = [find.get(key(x)) for x in kin.split(';')]
    missing += [x for x, k in zip([t, *kin.split(';')], [i, *ids]) if k is None]
    ids = [k for k in ids if k is not None]
    if i is None or near[i] or not ids: continue
    acc = {k: 0.16 for k in ids}
    for k in ids:
        for j, s in near[k][:12]:
            if j != i: acc[j] = max(acc.get(j, 0), s * 0.6)
    near[i] = sorted(acc.items(), key=lambda x: -x[1])[:24]
    for k in ids: near[k] = sorted(near[k] + [(i, 0.12)], key=lambda x: -x[1])[:26]
print('names in kin.psv not found:', sorted(set(missing)))
print('author clashes fixed', clash)
print('books', len(books), 'rated', rated, 'no links', sum(not x for x in near), 'no type', sum(not b['y'] for b in books), 'no pages', sum(not b['p'] for b in books), 'own matched', sum('done' in m for m in mine))

OUT.mkdir(exist_ok=True)
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
def line(b):
    v = [b['t'], ';'.join(b['a']), b['p'], ','.join(b['y']), b['d'], f"{b['s']}:{b['n']}" if b['s'] and b['n'] else '', b['z'], b['x'], b['f']]
    while v and v[-1] in ('', 0): v.pop()
    return v
(OUT / 'list.json').write_text('{"rated":%d,"books":[' % rated + ',\n'.join(dump(line(b)) for b in books) + ']}\n', encoding='utf8')
# Links as flat pairs (book, strength in thousandths), 100 books to a file, so a visitor downloads only what they need.
for f in OUT.glob('near*.json'): f.unlink()
rows = [dump([v for j, s in x for v in (j, round(s * 1000))]) for x in near]
for k in range(0, len(rows), 100): (OUT / f'near-{k // 100}.json').write_text('[' + ',\n'.join(rows[k:k + 100]) + ']\n', encoding='utf8')
if '--show' in sys.argv:
    for t in ['Crime and Punishment', 'Sapiens', 'The Lean Startup', 'Atomic Habits', 'The White Tiger', 'Harry Potter and the Philosopher\'s Stone', 'Shoe Dog', 'Gone Girl', 'Dune']:
        i = find[key(t)]; print('\n', books[i]['t'], books[i]['y'], int(n[i]) if i < rated else '-', '->', '; '.join(f"{books[j]['t']} {s:.2f}" for j, s in near[i][:12]))
