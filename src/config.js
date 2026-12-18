/* ------------------------------------------------------------------ *
 *  CONTENT & BRAND — everything a client would want to change lives here.
 *  Text fields are { fr, en }. Flavors / formats / copy are SAMPLE content until confirmed with the shop.
 * ------------------------------------------------------------------ */
export const BRAND = {
  name: 'Capriso',
  tagline: 'Passione di Gelato',
  instagram: 'https://www.instagram.com/capriso_passionedigelato/',
  handle: '@capriso_passionedigelato',
};

/** Ordering: orders are sent as a pre-written WhatsApp message. Put the shop number (international format, digits only, e.g. '33612345678'). */
export const ORDER = {
  whatsapp: '',          // '' => WhatsApp opens and lets the customer pick the contact (demo mode)
  pricePerScoop: null,   // e.g. 2.5 to show a running total; null hides prices
  currency: '€',
};

/** Flavor of the day (id from FLAVORS). Shows a golden badge above its tub in the display case. Set to null to hide. */
export const FLAVOR_OF_DAY = 'pistacchio';

export const FLAVORS = [
  { id: 'pistacchio',    name: 'Pistacchio',    color: '#a9c97a', fleck: '#6f8f45', garnish: 'pistachio', note: { fr: 'Onctueuse, gourmande, d’un vert profond.', en: 'Smooth, nutty and deep green.' } },
  { id: 'fior-di-latte', name: 'Fior di Latte', color: '#fff1d8', fleck: '#f2dcb4', garnish: 'none',      note: { fr: 'Lait et crème, tout simplement. Le classique.', en: 'Pure milk and cream. The classic.' } },
  { id: 'fragola',       name: 'Fragola',       color: '#ff7a9a', fleck: '#ffc2d0', garnish: 'berry',     note: { fr: 'Fraise éclatante et juteuse.', en: 'Bright, juicy strawberry.' } },
  { id: 'cioccolato',    name: 'Cioccolato',    color: '#6b3a26', fleck: '#3b1d12', garnish: 'choc',      note: { fr: 'Intense, riche, sans compromis.', en: 'Dark, rich, unapologetic.' } },
  { id: 'limone',        name: 'Limone',        color: '#ffe55c', fleck: '#fff6b0', garnish: 'lemon',     note: { fr: 'Vif, acidulé, rafraîchissant.', en: 'Zesty, sharp and refreshing.' } },
  { id: 'nocciola',      name: 'Nocciola',      color: '#c89a68', fleck: '#8a5a30', garnish: 'hazel',     note: { fr: 'Noisette torréfiée, ronde et chaleureuse.', en: 'Toasted hazelnut, round and warm.' } },
  { id: 'stracciatella', name: 'Stracciatella', color: '#fff4dc', fleck: '#3a2318', garnish: 'choc',      note: { fr: 'Crème et copeaux de chocolat croquants.', en: 'Cream with crackly chocolate shards.' } },
  { id: 'caffe',         name: 'Caffè',         color: '#9a6a48', fleck: '#3b2314', garnish: 'bean',      note: { fr: 'Corsé comme un espresso, tout en soie.', en: 'Espresso-strong, silky smooth.' } },
];

export const FORMATS = [
  { id: 'coppetta',  name: 'Coppetta',           sub: { fr: 'La coupe', en: 'The cup' },               desc: { fr: 'Jusqu’à trois parfums, une cuillère, aucune règle.', en: 'Up to three flavors, one spoon, zero rules.' },                accent: '#ffc9d6' },
  { id: 'cono',      name: 'Cono',               sub: { fr: 'Le cornet classique', en: 'The classic cone' }, desc: { fr: 'Gaufre croustillante, boules généreuses. Mangez vite.', en: 'Crisp waffle, generous scoops. Eat fast.' },                 accent: '#ffe29a' },
  { id: 'vaschetta', name: 'Vaschetta',          sub: { fr: 'À emporter', en: 'Take it home' },          desc: { fr: 'Un pot pour le congélateur et la cuillère de minuit.', en: 'A tub for the freezer and the late-night spoon.' },           accent: '#bfe0ff' },
  { id: 'stecco',    name: 'Stecco',             sub: { fr: 'Sur bâtonnet', en: 'On a stick' },          desc: { fr: 'Enrobé, nappé, prêt pour la balade.', en: 'Dipped, drizzled and ready for the walk home.' },                accent: '#ffcab8' },
  { id: 'brioche',   name: 'Brioche col gelato', sub: { fr: 'Le sandwich', en: 'The sandwich' },         desc: { fr: 'Brioche moelleuse, gelato bien froid à l’intérieur. Un rituel d’été.', en: 'Soft brioche bun, cold gelato inside. A summer ritual.' }, accent: '#ffdcae' },
  { id: 'affogato',  name: 'Affogato',           sub: { fr: 'Le dessert', en: 'The dessert' },           desc: { fr: 'Gelato noyé dans un espresso brûlant. Doux-amer.', en: 'Gelato drowned in hot espresso. Sweet and bitter.' },            accent: '#dccbff' },
];

export const INGREDIENTS = [
  { word: { fr: 'Pistache', en: 'Pistachio' }, line: { fr: 'Vert, fruité, inimitable.', en: 'Green, nutty, unmistakable.' } },
  { word: { fr: 'Noisette', en: 'Hazelnut' },  line: { fr: 'Torréfiée jusqu’à sentir bon le câlin.', en: 'Toasted until it smells like a hug.' } },
  { word: { fr: 'Citron', en: 'Lemon' },       line: { fr: 'Du soleil avec du caractère.', en: 'Sunshine with a sharp edge.' } },
  { word: { fr: 'Fraise', en: 'Strawberry' },  line: { fr: 'Mûre, rouge et terriblement juteuse.', en: 'Ripe, red and ridiculously juicy.' } },
  { word: { fr: 'Café', en: 'Coffee' },        line: { fr: 'L’espresso qui réveille la crème.', en: 'The espresso that wakes up the cream.' } },
];

export const SCENES = [
  { id: 'hero',        label: { fr: 'Bienvenue', en: 'Welcome' },            bg: '#ffe6d6', theme: 'light', accent: '#ff5d8f', dwell: 1.0 },
  { id: 'vetrina',     label: { fr: 'La Vitrine', en: 'The Display' },       bg: '#f6dfc0', theme: 'light', accent: '#e8743b', dwell: 3.2 },
  { id: 'lab',         label: { fr: 'Le Laboratoire', en: 'The Lab' },       bg: '#0d2a2f', theme: 'dark',  accent: '#7ee0c3', dwell: 2.2 },
  { id: 'formats',     label: { fr: 'Les Formats', en: 'The Formats' },      bg: '#ffe29a', theme: 'light', accent: '#ff5d8f', dwell: 3.6 },
  { id: 'ingredients', label: { fr: 'Ingrédients', en: 'Ingredients' },      bg: '#d4eed6', theme: 'light', accent: '#3f8f5a', dwell: 2.6 },
  { id: 'finale',      label: { fr: 'Venez nous voir', en: 'Visit us' },     bg: '#ffc7d6', theme: 'light', accent: '#ff3d77', dwell: 1.3 },
];
export const MOVE_LEN = 1.0;          // scroll length (in viewport heights) of each flight between scenes
export const SPRINKLES = ['#ff5d8f', '#ffd23f', '#3ec5ff', '#7ee081', '#ffffff', '#b07cff'];
