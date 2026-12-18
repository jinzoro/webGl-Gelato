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
  { id: 'coppetta',  name: 'Coppetta',           sub: { fr: 'La coupe', en: 'The cup' },               desc: { fr: 'Jusqu’à trois parfums, une cuillère, aucune règle.', en: 'Up to three flavors, one spoon, zero rules.' },                accent: '#ffd24d' },
  { id: 'cono',      name: 'Cono',               sub: { fr: 'Le cornet classique', en: 'The classic cone' }, desc: { fr: 'Gaufre croustillante, boules généreuses. Mangez vite.', en: 'Crisp waffle, generous scoops. Eat fast.' },                 accent: '#ffc9a0' },
  { id: 'vaschetta', name: 'Vaschetta',          sub: { fr: 'À emporter', en: 'Take it home' },          desc: { fr: 'Un pot pour le congélateur et la cuillère de minuit.', en: 'A tub for the freezer and the late-night spoon.' },           accent: '#ffe27a' },
  { id: 'stecco',    name: 'Stecco',             sub: { fr: 'Sur bâtonnet', en: 'On a stick' },          desc: { fr: 'Enrobé, nappé, prêt pour la balade.', en: 'Dipped, drizzled and ready for the walk home.' },                accent: '#ffb8c0' },
  { id: 'brioche',   name: 'Brioche col gelato', sub: { fr: 'Le sandwich', en: 'The sandwich' },         desc: { fr: 'Brioche moelleuse, gelato bien froid à l’intérieur. Un rituel d’été.', en: 'Soft brioche bun, cold gelato inside. A summer ritual.' }, accent: '#ffd9a0' },
  { id: 'affogato',  name: 'Affogato',           sub: { fr: 'Le dessert', en: 'The dessert' },           desc: { fr: 'Gelato noyé dans un espresso brûlant. Doux-amer.', en: 'Gelato drowned in hot espresso. Sweet and bitter.' },            accent: '#e8b88a' },
];

export const INGREDIENTS = [
  { word: { fr: 'Pistache', en: 'Pistachio' }, line: { fr: 'Vert, fruité, inimitable.', en: 'Green, nutty, unmistakable.' } },
  { word: { fr: 'Noisette', en: 'Hazelnut' },  line: { fr: 'Torréfiée jusqu’à sentir bon le câlin.', en: 'Toasted until it smells like a hug.' } },
  { word: { fr: 'Citron', en: 'Lemon' },       line: { fr: 'Du soleil avec du caractère.', en: 'Sunshine with a sharp edge.' } },
  { word: { fr: 'Fraise', en: 'Strawberry' },  line: { fr: 'Mûre, rouge et terriblement juteuse.', en: 'Ripe, red and ridiculously juicy.' } },
  { word: { fr: 'Café', en: 'Coffee' },        line: { fr: 'L’espresso qui réveille la crème.', en: 'The espresso that wakes up the cream.' } },
];

export const SCENES = [
  { id: 'hero',        label: { fr: 'Bienvenue', en: 'Welcome' },            bg: '#fecd33', theme: 'light', accent: '#8f1d2c', dwell: 1.0 },
  { id: 'vetrina',     label: { fr: 'La Vitrine', en: 'The Display' },       bg: '#ffd95e', theme: 'light', accent: '#8f1d2c', dwell: 3.2 },
  { id: 'process',     label: { fr: 'Du verger à la coupe', en: 'Orchard to Cup' }, bg: '#f1e590', theme: 'light', accent: '#8f1d2c', dwell: 7.5 },
  { id: 'formats',     label: { fr: 'Les Formats', en: 'The Formats' },      bg: '#ffc93c', theme: 'light', accent: '#8f1d2c', dwell: 3.6 },
  { id: 'ingredients', label: { fr: 'Ingrédients', en: 'Ingredients' },      bg: '#ffe48a', theme: 'light', accent: '#8f1d2c', dwell: 2.6 },
  { id: 'finale',      label: { fr: 'Venez nous voir', en: 'Visit us' },     bg: '#7a1424', theme: 'dark', accent: '#fecd33', dwell: 1.3 },
];
export const MOVE_LEN = 1.0;          // scroll length (in viewport heights) of each flight between scenes
export const SPRINKLES = ['#ff5d8f', '#ffd23f', '#3ec5ff', '#7ee081', '#ffffff', '#b07cff'];

/** The whole journey, orchard to cup. (Sourcing claims are generic placeholders until the shop confirms its real suppliers.) */
export const PROCESS = [
  { title: { fr: 'Le verger', en: 'The orchard' }, bg: '#f1e590',
    line: { fr: 'Tout commence au verger : des fruits cultivés en bio, sans pesticides de synthèse, mûris au soleil et cueillis à maturité.', en: 'It all starts in the orchard: organically grown fruit, no synthetic pesticides, ripened in the sun and picked at peak maturity.' } },
  { title: { fr: 'La récolte', en: 'The harvest' }, bg: '#ffd95e',
    line: { fr: 'Cueillette à la main, caisse après caisse. Seuls les meilleurs fruits, de saison, entrent à l’atelier.', en: 'Picked by hand, crate after crate. Only the best seasonal fruit makes it to the workshop.' } },
  { title: { fr: 'Le mélange', en: 'The blend' }, bg: '#ffc2c9',
    line: { fr: 'Les fruits sont lavés puis mixés avec du lait frais et un peu de sucre. Rien d’artificiel : le goût vient du fruit.', en: 'The fruit is washed and blended with fresh milk and a little sugar. Nothing artificial: the flavor comes from the fruit.' } },
  { title: { fr: 'Le turbinage', en: 'The churn' }, bg: '#ffe9a3',
    line: { fr: 'Le mélange est turbiné lentement, avec peu d’air, pour une texture dense, lisse et intense en goût.', en: 'The mix is churned slowly with little air, for a dense, smooth, intensely flavored texture.' } },
  { title: { fr: 'La vitrine', en: 'The display' }, bg: '#fecd33',
    line: { fr: 'Le gelato repose à la bonne température, puis rejoint la vitrine. Il ne reste plus qu’à choisir.', en: 'The gelato rests at the perfect temperature, then joins the display case. All that is left is to choose.' } },
];
/** Fruit catalogue shown in the orchard and basket. Replace / extend with the client's real list: `ORCHARD` is the order they hang on the branch
 *  (each id needs a matching builder in src/stations/process.js → BUILDERS). */
const F = (fr, en, nfr, nen) => ({ name: { fr, en }, note: { fr: 'Bio · ' + nfr, en: 'Organic · ' + nen } });
export const FRUITS = {
  lemon: F('Citron', 'Lemon', 'zeste non traité, acidité vive', 'untreated zest, bright acidity'),
  orange: F('Orange', 'Orange', 'juteuse, mûrie au soleil', 'juicy, sun-ripened'),
  mango: F('Mangue', 'Mango', 'fondante et parfumée', 'melting and fragrant'),
  peach: F('Pêche', 'Peach', 'cueillie à maturité', 'picked at peak ripeness'),
  apricot: F('Abricot', 'Apricot', 'sucré, légèrement acidulé', 'sweet with a gentle tang'),
  pear: F('Poire', 'Pear', 'tendre et douce', 'tender and sweet'),
  apple: F('Pomme', 'Apple', 'croquante, sans traitement de synthèse', 'crisp, no synthetic treatment'),
  cherry: F('Cerise', 'Cherry', 'cueillie à la main', 'hand picked'),
  pomegranate: F('Grenade', 'Pomegranate', 'grains rubis, riches en saveur', 'ruby seeds, rich in flavor'),
  dragonfruit: F('Fruit du dragon', 'Dragon fruit', 'chair parfumée et colorée', 'fragrant, vivid flesh'),
  pricklypear: F('Figue de Barbarie', 'Prickly pear', 'douce, typique du Maroc', 'sweet, a Moroccan classic'),
  fig: F('Figue', 'Fig', 'moelleuse et miellée', 'soft and honeyed'),
  pistachio: F('Pistache', 'Pistachio', 'sélectionnée à la main', 'hand selected'),
  strawberry: F('Fraise', 'Strawberry', 'cultivée sans pesticides de synthèse', 'grown without synthetic pesticides'),
};
export const ORCHARD = ['orange', 'lemon', 'mango', 'peach', 'cherry', 'pear', 'dragonfruit', 'apricot', 'pistachio', 'apple', 'pricklypear', 'pomegranate', 'fig', 'lemon', 'orange', 'mango', 'cherry', 'peach', 'apricot', 'pear'];
