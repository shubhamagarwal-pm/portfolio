// Runs on every push, no AI and no shop requests: node demos/book-prices/test.mjs
import { CASES } from './cases.js';
import { scoreMatch } from './evaluate.js';
import { checkListing, checkPage, findCopy, rest } from './match.js';
import { checkRead, cleanAsk } from './read.js';
import { parseBook, parseSearch } from './shop.js';
import { parseSecond, secondUrl } from './second.js';

let failed = 0;
const ok = (name, pass) => { if (!pass) failed++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}`); };
for (const [set, name] of [['T', 'Tuned'], ['U', 'Unseen']]) {
  const r = await scoreMatch(set), good = r.filter((x) => x.pass).length, wrong = r.filter((x) => !x.pass && x.got !== 'none').length;
  console.log(`\n${name}: right copy ${good}/${r.length}. Cheapest listing with the title, no checks: ${r.filter((x) => x.basePass).length}/${r.length}`);
  for (const x of r.filter((y) => !y.pass)) console.log(`   ${x.id} ${x.title}: wanted ${x.want}, got ${x.got}`);
  ok(`${name}: at least 90% right`, good / r.length >= 0.9);
  ok(`${name}: never a wrong book`, wrong === 0);
}

console.log('\nEdges');
const want = { title: 'Open', author: 'Andre Agassi' }, row = { isbn: '9780007416790', title: 'Open', author: 'Andre Agassi', slug: 'open-andre-agassi', format: 'Paperback', stock: 'Available', price: 419 };
const page = { ...row, authors: ['Andre Agassi'], subtitle: '', language: 'English', stock: true };
ok('30 cases, 10 of them kept back', CASES.length === 30 && CASES.filter((c) => c.id[0] === 'U').length === 10);
ok('a good listing and page pass', checkListing(row, want).ok && checkPage(row, page, want).ok);
ok('no language on the page means no', !checkPage(row, { ...page, language: '' }, want).ok);
ok('a page for another ISBN means no', !checkPage(row, { ...page, isbn: '9780000000000' }, want).ok);
ok('out of stock on the page means no', !checkPage(row, { ...page, stock: false }, want).ok);
ok('a price of zero means no', !checkListing({ ...row, price: 0 }, want).ok && !checkPage(row, { ...page, price: 0 }, want).ok);
ok('a dot and star in a title are just text', rest('What? (.*)', 'What') !== undefined);
ok('if every page fails to open, there is no price', (await findCopy([row], want, async () => { throw new Error('down'); })).pick === null);
ok('the language is named', checkListing({ ...row, slug: 'open-marathi-agassi' }, want).why === 'in Marathi' && checkPage(row, { ...page, language: 'Panjabi' }, want).why === 'in Punjabi');
let opens = 0;
await findCopy(Array.from({ length: 30 }, (_, i) => ({ ...row, isbn: String(9780000000000 + i) })), want, async () => { opens++; return null; });
ok('at most 8 pages opened for one question', opens === 8);

// The shop's data arrives as quoted text cut into pieces.
const record = '{"productId":1,"productTitle":"Say \\"Hi\\" {now}","iSBN13":"9780007416790","authorName1":"A","language":"English","isInStock":1,"actualPrice":99}';
const push = (s) => `<script>self.__next_f.push([1,${JSON.stringify(s)}])</script>`;
ok('a record cut in two is still read', parseBook(push(record.slice(0, 50)) + push(record.slice(50)))?.price === 99);
ok('quotes and braces in a title are safe', parseBook(push(record))?.title === 'Say Hi {now}');
ok('junk pages give nothing', parseBook('<html>Access denied</html>') === null && parseSearch('').length === 0 && parseSecond('<script type="application/ld+json">{bad</script>', '1') === null);
ok('the second shop must show the same ISBN', parseSecond('<script type="application/ld+json">{"isbn":"9780000000000","offers":{"price":"5"}}</script>', '9780007416790') === null);
ok('only known ISBNs make a second-shop link', secondUrl('../../x') === null && secondUrl('9789390166268').startsWith('https://www.buybooksindia.com/book-9789390166268-'));

// Nothing from the AI is used until it passes the check.
ok('broken AI replies are refused', [null, '', 'sorry', '{"title":', '{"title":""}', '[]'].every((x) => checkRead(x) === null));
ok('markup in an AI reply is removed', checkRead({ title: '<b>Open</b>', author: 'A' }).title === 'b Open /b');
ok('a price in an AI reply is ignored', !('price' in checkRead({ title: 'Open', author: 'A', price: 1 })));
ok('one option is not a choice', checkRead({ title: 'Open', author: 'A', options: [{ title: 'X', author: 'Y' }] }).title === 'Open');
ok('long questions are cut', cleanAsk('a'.repeat(999)).length === 120);
console.log(failed ? `\n${failed} failed` : '\nAll passed');
process.exit(failed ? 1 : 0);
