/** Tiny i18n: French by default, English toggle, remembered in localStorage. Static text uses data-i18n="key". */
const UI = {
  fr: {
    'meta.title': 'Capriso — Passione di Gelato',
    'meta.desc': 'Capriso — Passione di Gelato. Entrez dans une gelateria 3D immersive : vitrine, laboratoire, formats et ingrédients.',
    'nav.menu': 'Menu', 'nav.order': 'Commande', 'nav.close': 'Fermer ✕', 'nav.sound': '♪ son', 'nav.soundoff': '♪ coupé',
    'hero.eyebrow': 'Bienvenue',
    'hero.lead': 'Entrez. Tout ici bouge, fond et vous répond. Touchez les nuages de gelato, puis suivez les boules jusqu’à la boutique.',
    'hero.cta1': 'Entrer dans la vitrine', 'hero.cta2': 'Voir tous les formats', 'hero.scroll': 'faites défiler pour voler',
    'vet.eyebrow': '01 — La Vitrine', 'vet.title': 'Longez le <em>comptoir.</em>',
    'vet.lead': 'Faites défiler pour glisser le long de la vitrine. Survolez un bac, cliquez, et une boule vole dans votre coupe.',
    'cup.title': 'Votre coupe', 'cup.empty': 'Rien pour l’instant. Cliquez sur un parfum.', 'cup.order': 'Ajouter cette coupe', 'cup.clear': 'Vider',
    'cup.full': 'Votre coupe est pleine — ajoutez-la ou videz-la', 'cup.pick': 'Choisissez d’abord une boule', 'cup.added': 'Coupe ajoutée à votre commande',
    'lab.eyebrow': '02 — Le Laboratoire', 'lab.title': 'Turbinage lent.<br/>Mains froides.<br/><em>Cœur chaud.</em>',
    'lab.lead': 'Le gelato se turbine lentement, avec moins d’air et plus de goût. Choisissez un parfum pour recolorer le bac, puis appuyez et faites glisser pour remuer vous-même.',
    'fm.eyebrow': '03 — Les Formats', 'fm.prev': '← Préc.', 'fm.next': 'Suiv. →', 'fm.add': 'Ajouter à ma commande',
    'ing.eyebrow': '04 — Ingrédients',
    'end.eyebrow': '05 — Venez nous voir', 'end.title': 'On se retrouve<br/><em>au comptoir.</em>',
    'end.addr': 'Adresse', 'end.addrv': 'Ajoutez ici l’adresse de la boutique', 'end.hours': 'Horaires', 'end.hoursv': 'Ajoutez ici les horaires d’ouverture',
    'end.ig': 'Suivre sur Instagram', 'end.top': 'Retour au début',
    'drawer.title': 'Ma commande', 'drawer.empty': 'Votre commande est vide. Passez par la vitrine et servez-vous !',
    'drawer.send': 'Commander par WhatsApp', 'drawer.note': 'Aperçu de démonstration : la commande s’ouvre dans WhatsApp, aucun paiement en ligne.',
    'drawer.remove': 'Retirer', 'drawer.total': 'Total', 'drawer.close': 'Fermer',
    'wa.hello': 'Bonjour Capriso, je souhaite commander :', 'cart.cup': 'Coupe', 'cart.added': 'Ajouté', 'cart.count': 'article(s) dans votre commande',
    'badge.l1': 'Parfum', 'badge.l2': 'du jour', 'tip.today': 'Parfum du jour',
    'nogl.title': 'Cette expérience 3D demande WebGL.', 'nogl.text': 'Essayez un navigateur récent, ou retrouvez-nous sur Instagram.',
    'cur.Home': 'Accueil', 'cur.Sound': 'Son', 'cur.Order': 'Commande', 'cur.Menu': 'Menu', 'cur.Enter': 'Entrer', 'cur.Go': 'Voir', 'cur.Clear': 'Vider', 'cur.Add': 'Ajouter',
    'cur.Prev': 'Préc.', 'cur.Next': 'Suiv.', 'cur.Fly': 'Voler', 'cur.Close': 'Fermer', 'cur.Pour': 'Verser', 'cur.Open': 'Ouvrir', 'cur.Top': 'Haut', 'cur.Lang': 'Langue',
    'cur.Scoop': 'Servir', 'cur.Full': 'Plein', 'cur.Stir': 'Remuer', 'cur.Remove': 'Retirer',
  },
  en: {
    'meta.title': 'Capriso — Passione di Gelato',
    'meta.desc': 'Capriso — Passione di Gelato. Step inside an immersive 3D gelateria: display case, lab, formats and ingredients.',
    'nav.menu': 'Menu', 'nav.order': 'Order', 'nav.close': 'Close ✕', 'nav.sound': '♪ on', 'nav.soundoff': '♪ off',
    'hero.eyebrow': 'Welcome',
    'hero.lead': 'Step inside. Everything here moves, melts and answers back. Touch the gelato clouds, then follow the scoops into the shop.',
    'hero.cta1': 'Enter the display case', 'hero.cta2': 'See every format', 'hero.scroll': 'scroll to fly',
    'vet.eyebrow': '01 — The Display', 'vet.title': 'Walk the <em>counter.</em>',
    'vet.lead': 'Scroll to glide along the display. Hover a tub, click it, and a scoop flies into your cup.',
    'cup.title': 'Your cup', 'cup.empty': 'Nothing yet. Click a flavor.', 'cup.order': 'Add this cup', 'cup.clear': 'Clear',
    'cup.full': 'Your cup is full — add it or clear it', 'cup.pick': 'Pick a scoop first', 'cup.added': 'Cup added to your order',
    'lab.eyebrow': '02 — The Lab', 'lab.title': 'Slow churn.<br/>Cold hands.<br/><em>Warm hearts.</em>',
    'lab.lead': 'Gelato is churned slowly, with less air and more flavor. Pick a flavor to recolor the batch, then press and drag the surface to stir it yourself.',
    'fm.eyebrow': '03 — The Formats', 'fm.prev': '← Prev', 'fm.next': 'Next →', 'fm.add': 'Add to my order',
    'ing.eyebrow': '04 — Ingredients',
    'end.eyebrow': '05 — Visit us', 'end.title': 'See you<br/><em>at the counter.</em>',
    'end.addr': 'Address', 'end.addrv': 'Add the shop address here', 'end.hours': 'Opening hours', 'end.hoursv': 'Add opening hours here',
    'end.ig': 'Follow on Instagram', 'end.top': 'Back to the start',
    'drawer.title': 'My order', 'drawer.empty': 'Your order is empty. Visit the display case and help yourself!',
    'drawer.send': 'Order via WhatsApp', 'drawer.note': 'Demo preview: the order opens in WhatsApp, nothing is paid online.',
    'drawer.remove': 'Remove', 'drawer.total': 'Total', 'drawer.close': 'Close',
    'wa.hello': 'Hello Capriso, I would like to order:', 'cart.cup': 'Cup', 'cart.added': 'Added', 'cart.count': 'item(s) in your order',
    'badge.l1': 'Flavor', 'badge.l2': 'of the day', 'tip.today': 'Flavor of the day',
    'nogl.title': 'This 3D experience needs WebGL.', 'nogl.text': 'Try a recent browser, or find us on Instagram.',
    'cur.Scoop': 'Scoop', 'cur.Full': 'Full', 'cur.Stir': 'Stir',
  },
};

export let lang = (() => { try { const s = localStorage.getItem('lang'); if (s === 'fr' || s === 'en') return s; } catch {} return 'fr'; })();
const listeners = [];
export const t = (k, v) => { let s = UI[lang][k] ?? UI.fr[k] ?? k; if (v) for (const x in v) s = s.replace(`{${x}}`, v[x]); return s; };
export const L = o => (o && typeof o === 'object' ? o[lang] ?? o.fr : o);
export const cur = name => UI[lang]['cur.' + name] ?? name;
export function applyStatic() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  document.title = t('meta.title');
  document.querySelector('meta[name=description]')?.setAttribute('content', t('meta.desc'));
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', t('meta.desc'));
}
export function setLang(l) { lang = l; try { localStorage.setItem('lang', l); } catch {} applyStatic(); listeners.forEach(f => f(l)); }
export const onLang = f => listeners.push(f);
