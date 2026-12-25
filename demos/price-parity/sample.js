// The ready example. Shoes, codes and MRPs are public; every price, stock flag, sale and discount limit here is MADE UP.
// The date is fixed so the example never goes stale.
import { SHOES } from './shoes.js';
export const DATE = '2026-12-26';
const CH = ['Brand site', 'Amazon', 'Flipkart', 'Myntra', 'AJIO'];
const title = {
  'Brand site': (n) => `${n} Shoes`,
  Amazon: (n) => `adidas Unisex-Adult ${n} Sneaker`,
  Flipkart: (n) => `ADIDAS ${n.toUpperCase()} Sneakers`,
  Myntra: (n) => `ADIDAS Originals ${n}`,
  AJIO: (n) => `ADIDAS ${n} Lace-Up Shoes`,
};
// Prices in channel order: Brand site, Amazon, Flipkart, Myntra, AJIO. 0 = not sold there. 'x' in front = out of stock.
const PRICES = {
  B75806: [10999, 10999, 0, 10999, 10999],
  B75807: [10999, 10999, 9349, 10999, 0],
  JR0911: [10999, 0, 0, 10999, 10999],
  JR0883: [10999, 10999, 0, 0, 10999],
  JQ0710: [10999, 10449, 0, 10999, 0],
  IG6192: [10999, 10999, 'x7699', 10999, 0],
  IH7828: [10999, 10449, 10999, 0, 9899],
  JQ3176: [9999, 9999, 9699, 0, 9999],
  JP9055: [8399, 0, 0, 8399, 8399],
  ID8813: [17999, 12599, 17499, 17999, 0],
  KI6901: [15999, 15999, 0, 15999, 0],
  JS4494: [15999, 14899, 0, 15999, 0],
  JR7399: [10499.5, 10499, 0, 0, 8999],
  JQ8502: [14999, 14499, 14999, 0, 0],
  JQ2515: [5999, 5999, 5999, 0, 5999],
  JQ4336: [9999, 8499, 9999, 0, 9999],
  LA4195: [4199, 4199, 4299, 4199, 0],
  JQ6977: [6599, 6399, 6599, 3299.5, 0],
  JI0877: [6599, 0, 3299, 6599, 0],
  ID8755: [4409.5, 4399, 7499, 0, 4409.5],
  JP6595: [6299, 6299, 0, 3149.5, 6299],
  JR0546: ['x4799', 5499, 5299, 0, 0],
  ID4468: [7999, 7999, 0, 3999.5, 7999],
  JL2227: [3599.5, 0, 3599, 0, 3599],
};
export const SALES = ['JQ6977', 'JP6595', 'ID4468'].map((code) => ({ channel: 'Myntra', code, max: 50, from: '2026-12-20', to: '2026-12-31' }));

const feed = SHOES.flatMap((s) => PRICES[s.code].flatMap((p, i) => (p ? [{ channel: CH[i], code: s.code, title: title[CH[i]](s.name), text: String(p).replace('x', ''), stock: !String(p).startsWith('x') }] : [])));
// Real feeds are messy, so some codes arrive that way.
const mess = (code, channel, change) => Object.assign(feed.find((l) => l.code === code && l.channel === channel), change);
mess('JI0877', 'Flipkart', { code: ' ji0877' });
mess('JP6595', 'Myntra', { code: 'JP6595-UK9' });
mess('JQ4336', 'Amazon', { code: '', title: 'adidas Supernova Ease 2 M Running Shoe, JQ4336' });
export const FEED = [...feed,
  { channel: 'Flipkart', code: '', title: 'ADIDAS GRAND COURT 2.0 Sneakers For Men', text: '3499', stock: true },
  { channel: 'Amazon', code: 'JRO546', title: 'adidas Grand Court 2.0 Sneaker', text: '3999', stock: true },
  { channel: 'AJIO', code: 'B75806', title: 'ADIDAS Samba OG Core Black B75807', text: '8499', stock: true },
];
