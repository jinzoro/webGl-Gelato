/* ------------------------------------------------------------------ *
 *  CONTENT & BRAND — everything a client would want to change lives here.
 *  NOTE: flavors / formats / copy are SAMPLE content until confirmed with the shop.
 * ------------------------------------------------------------------ */
export const BRAND = {
  name: 'Capriso',
  tagline: 'Passione di Gelato',
  instagram: 'https://www.instagram.com/capriso_passionedigelato/',
  handle: '@capriso_passionedigelato',
};

export const FLAVORS = [
  { id: 'pistacchio',    name: 'Pistacchio',    color: '#a9c97a', fleck: '#6f8f45', note: 'Smooth, nutty and deep green.',      garnish: 'pistachio' },
  { id: 'fior-di-latte', name: 'Fior di Latte', color: '#fff1d8', fleck: '#f2dcb4', note: 'Pure milk and cream. The classic.', garnish: 'none' },
  { id: 'fragola',       name: 'Fragola',       color: '#ff7a9a', fleck: '#ffc2d0', note: 'Bright, juicy strawberry.',          garnish: 'berry' },
  { id: 'cioccolato',    name: 'Cioccolato',    color: '#6b3a26', fleck: '#3b1d12', note: 'Dark, rich, unapologetic.',          garnish: 'choc' },
  { id: 'limone',        name: 'Limone',        color: '#ffe55c', fleck: '#fff6b0', note: 'Zesty, sharp and refreshing.',       garnish: 'lemon' },
  { id: 'nocciola',      name: 'Nocciola',      color: '#c89a68', fleck: '#8a5a30', note: 'Toasted hazelnut, round and warm.',  garnish: 'hazel' },
  { id: 'stracciatella', name: 'Stracciatella', color: '#fff4dc', fleck: '#3a2318', note: 'Cream with crackly chocolate shards.', garnish: 'choc' },
  { id: 'caffe',         name: 'Caffè',         color: '#9a6a48', fleck: '#3b2314', note: 'Espresso-strong, silky smooth.',     garnish: 'bean' },
];

export const FORMATS = [
  { id: 'coppetta',  name: 'Coppetta',  sub: 'The cup',          desc: 'Up to three flavors, one spoon, zero rules.',          accent: '#ffc9d6' },
  { id: 'cono',      name: 'Cono',      sub: 'The classic cone', desc: 'Crisp waffle, generous scoops. Eat fast.',            accent: '#ffe29a' },
  { id: 'vaschetta', name: 'Vaschetta', sub: 'Take it home',     desc: 'A tub for the freezer and the late-night spoon.',     accent: '#bfe0ff' },
  { id: 'stecco',    name: 'Stecco',    sub: 'On a stick',       desc: 'Dipped, drizzled and ready for the walk home.',       accent: '#ffcab8' },
  { id: 'brioche',   name: 'Brioche col gelato', sub: 'The sandwich', desc: 'Soft brioche bun, cold gelato inside. A summer ritual.', accent: '#ffdcae' },
  { id: 'affogato',  name: 'Affogato',  sub: 'The dessert',      desc: 'Gelato drowned in hot espresso. Sweet and bitter.',   accent: '#dccbff' },
];

export const SCENES = [
  { id: 'hero',        label: 'Benvenuti',     bg: '#ffe6d6', theme: 'light', accent: '#ff5d8f', dwell: 1.0 },
  { id: 'vetrina',     label: 'La Vetrina',    bg: '#f6dfc0', theme: 'light', accent: '#e8743b', dwell: 3.2 },
  { id: 'lab',         label: 'Il Laboratorio',bg: '#0d2a2f', theme: 'dark',  accent: '#7ee0c3', dwell: 2.2 },
  { id: 'formats',     label: 'I Formati',     bg: '#ffe29a', theme: 'light', accent: '#ff5d8f', dwell: 3.6 },
  { id: 'ingredients', label: 'Ingredienti',   bg: '#d4eed6', theme: 'light', accent: '#3f8f5a', dwell: 2.6 },
  { id: 'finale',      label: 'Vieni a trovarci', bg: '#ffc7d6', theme: 'light', accent: '#ff3d77', dwell: 1.3 },
];
export const MOVE_LEN = 1.0;          // scroll length (in viewport heights) of each flight between scenes
export const SPRINKLES = ['#ff5d8f', '#ffd23f', '#3ec5ff', '#7ee081', '#ffffff', '#b07cff'];
