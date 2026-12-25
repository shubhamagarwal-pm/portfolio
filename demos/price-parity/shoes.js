// 24 adidas shoes. Code, name, colour and MRP are public: seen on adidas.co.in search listings, checked 26 Dec 2026.
// `cap` (the most a channel may take off MRP, in %) is MADE UP for this demo. It is not adidas policy.
const row = (code, name, colour, mrp, cap) => ({ code, name, colour, mrp, cap });
export const SHOES = [
  row('B75806', 'Samba OG', 'White / Black', 10999, 0),
  row('B75807', 'Samba OG', 'Black / White / Gum', 10999, 0),
  row('JR0911', 'Samba OG', 'Black / Screaming Green', 10999, 0),
  row('JR0883', 'Samba OG', 'Beige / White / Gum', 10999, 0),
  row('JQ0710', 'Handball Spezial', 'Night Indigo', 10999, 0),
  row('IG6192', 'Handball Spezial', 'Preloved Green', 10999, 0),
  row('IH7828', 'Forum Low CL', 'Core White / Grey', 10999, 20),
  row('JQ3176', 'Superstar II', 'Black / Lucid Red', 9999, 20),
  row('JP9055', 'Forum2000 (women)', '', 11999, 30),
  row('ID8813', 'Ultraboost 5', 'Cloud White', 17999, 20),
  row('KI6901', 'Adizero EVO SL', 'Black / Iron Metallic', 15999, 10),
  row('JS4494', 'Adizero EVO SL', 'White / Royal Blue', 15999, 10),
  row('JR7399', 'Supernova Solution 3', '', 14999, 30),
  row('JQ8502', 'Supernova Rise 3', '', 14999, 30),
  row('JQ2515', 'Supernova Ease', 'Lime Burst / Dark Blue', 9999, 40),
  row('JQ4336', 'Supernova Ease 2', 'Black / Grey Five', 9999, 40),
  row('LA4195', 'Duramo SL2 IKD', 'Carbon / Lime Burst', 6999, 40),
  row('JQ6977', 'Runfalcon 5', 'Off White / Dark Blue', 6599, 40),
  row('JI0877', 'Runfalcon 5', '', 6599, 40),
  row('ID8755', 'Galaxy 7', 'Black / Better Scarlet', 6299, 40),
  row('JP6595', 'Galaxy 7', 'Tech Indigo / Lime Burst', 6299, 40),
  row('JR0546', 'Grand Court 2.0', '', 7999, 40),
  row('ID4468', 'Grand Court 2.0', 'Halo Silver / Shadow Olive', 7999, 40),
  row('JL2227', 'Grand Court Base 00s IKD', 'Collegiate Green / Gum', 5999, 40),
];
