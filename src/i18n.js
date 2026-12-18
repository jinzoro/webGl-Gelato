/** Tiny i18n: French by default, English toggle, remembered in localStorage. Static text uses data-i18n="key". */
const UI = {
  fr: {
    'meta.title': 'Capriso — Passione di Gelato',
    'meta.desc': 'Capriso — Passione di Gelato. Entrez dans une gelateria 3D immersive : vitrine, laboratoire, formats et ingrédients.',
    'nav.menu': 'Menu', 'nav.close': 'Fermer ✕', 'nav.sound': '♪ son', 'nav.soundoff': '♪ coupé',
    'hero.eyebrow': 'Bienvenue',
    'hero.lead': 'Entrez. Tout ici bouge, fond et vous répond. Touchez les nuages de gelato, puis suivez les boules jusqu’à la boutique.',
    'hero.cta1': 'Entrer dans la vitrine', 'hero.cta2': 'Voir tous les formats', 'hero.scroll': 'faites défiler pour voler',
    'vet.eyebrow': '01 — La Vitrine', 'vet.title': 'Longez le <em>comptoir.</em>',
    'vet.lead': 'Faites défiler pour glisser le long de la vitrine. Survolez un bac, cliquez, et une boule vole dans votre coupe.',
    'cup.title': 'Votre coupe', 'cup.empty': 'Rien pour l’instant. Cliquez sur un parfum.', 'cup.share': 'Partager ma coupe', 'cup.clear': 'Vider',
    'cup.full': 'Votre coupe est pleine — partagez-la ou videz-la', 'cup.pick': 'Choisissez d’abord une boule', 'cup.soldout': 'Ce parfum est épuisé aujourd’hui',
    'cup.shared': 'Texte copié, collez-le où vous voulez !', 'cup.sharetext': 'Ma coupe chez Capriso : {x} 🍨',
    'lab.eyebrow': '02 — Le Laboratoire', 'lab.title': 'Turbinage lent.<br/>Mains froides.<br/><em>Cœur chaud.</em>',
    'lab.lead': 'Le gelato se turbine lentement, avec moins d’air et plus de goût. Choisissez un parfum pour recolorer le bac, puis appuyez et faites glisser pour remuer vous-même.',
    'fm.eyebrow': '03 — Les Formats', 'fm.prev': '← Préc.', 'fm.next': 'Suiv. →',
    'ing.eyebrow': '04 — Ingrédients',
    'end.eyebrow': '05 — Venez nous voir', 'end.title': 'On se retrouve<br/><em>au comptoir.</em>',
    'end.addr': 'Adresse', 'end.addrv': 'Ajoutez ici l’adresse de la boutique', 'end.hours': 'Horaires', 'end.hoursv': 'Ajoutez ici les horaires d’ouverture',
    'end.ig': 'Suivre sur Instagram', 'end.map': 'Itinéraire', 'end.top': 'Retour au début',
    'svc.loyalty': 'Carte fidélité', 'svc.gift': 'Cartes cadeaux', 'svc.events': 'Événements & traiteur', 'svc.news': 'Newsletter',
    'status.open': 'Ouvert', 'status.closed': 'Fermé', 'status.until': 'jusqu’à {t}', 'status.opens': 'ouvre {d}à {t}', 'status.tomorrow': 'demain ', 'status.today': '',
    'm.close': 'Fermer', 'm.send': 'Envoyer', 'r.sent': 'Merci ! Votre demande est envoyée.', 'r.demo': 'Mode démo : demande enregistrée. L’envoi réel se configure dans shop.json.', 'r.error': 'Envoi impossible pour le moment, réessayez.',
    'g.title': 'Carte cadeau', 'g.lead': 'Offrez du gelato. Choisissez un montant : la boutique vous recontacte pour finaliser (aucun paiement en ligne).', 'g.amount': 'Montant', 'g.to': 'Pour qui ?', 'g.from': 'De la part de', 'g.msg': 'Votre message', 'g.email': 'Votre e-mail ou téléphone',
    'e.title': 'Événements & traiteur', 'e.lead': 'Mariage, anniversaire, entreprise : un chariot ou des bacs de gelato chez vous. Dites-nous en plus.', 'e.type': 'Type d’événement',
    'e.t1': 'Mariage', 'e.t2': 'Anniversaire', 'e.t3': 'Entreprise', 'e.t4': 'Autre', 'e.date': 'Date souhaitée', 'e.guests': 'Nombre d’invités', 'e.contact': 'Votre e-mail ou téléphone', 'e.msg': 'Détails',
    'n.title': 'Newsletter', 'n.lead': 'Les parfums du jour, les nouveautés et les offres, sans spam.', 'n.email': 'Votre e-mail',
    'l.title': 'Carte fidélité', 'l.lead': 'Une boule offerte toutes les {n} boules. Présentez cette carte (ou ce QR code) au comptoir.', 'l.staff': 'Espace équipe', 'l.pin': 'Code équipe', 'l.stamp': '+1 tampon',
    'l.free': 'Une boule offerte !', 'l.redeem': 'Valider l’offre', 'l.badpin': 'Code incorrect', 'l.count': '{a} / {n} tampons', 'l.qr': 'Ouvrir ma carte sur mon téléphone',
    'nogl.title': 'Cette expérience 3D demande WebGL.', 'nogl.text': 'Essayez un navigateur récent, ou retrouvez-nous sur Instagram.',
    'badge.l1': 'Parfum', 'badge.l2': 'du jour', 'tip.today': 'Parfum du jour', 'tip.soldout': 'Épuisé aujourd’hui', 'sold': 'Épuisé',
    'photo.cap': 'Votre photo ici',
    'cur.Home': 'Accueil', 'cur.Sound': 'Son', 'cur.Menu': 'Menu', 'cur.Enter': 'Entrer', 'cur.Go': 'Voir', 'cur.Clear': 'Vider', 'cur.Share': 'Partager',
    'cur.Prev': 'Préc.', 'cur.Next': 'Suiv.', 'cur.Fly': 'Voler', 'cur.Close': 'Fermer', 'cur.Pour': 'Verser', 'cur.Open': 'Ouvrir', 'cur.Top': 'Haut', 'cur.Lang': 'Langue',
    'cur.Scoop': 'Servir', 'cur.Full': 'Plein', 'cur.Stir': 'Remuer', 'cur.Soldout': 'Épuisé', 'cur.View': 'Voir',
    'days.short': 'Dim,Lun,Mar,Mer,Jeu,Ven,Sam', 'days.long': 'dimanche,lundi,mardi,mercredi,jeudi,vendredi,samedi', 'closed': 'Fermé',
  },
  en: {
    'meta.title': 'Capriso — Passione di Gelato',
    'meta.desc': 'Capriso — Passione di Gelato. Step inside an immersive 3D gelateria: display case, lab, formats and ingredients.',
    'nav.menu': 'Menu', 'nav.close': 'Close ✕', 'nav.sound': '♪ on', 'nav.soundoff': '♪ off',
    'hero.eyebrow': 'Welcome',
    'hero.lead': 'Step inside. Everything here moves, melts and answers back. Touch the gelato clouds, then follow the scoops into the shop.',
    'hero.cta1': 'Enter the display case', 'hero.cta2': 'See every format', 'hero.scroll': 'scroll to fly',
    'vet.eyebrow': '01 — The Display', 'vet.title': 'Walk the <em>counter.</em>',
    'vet.lead': 'Scroll to glide along the display. Hover a tub, click it, and a scoop flies into your cup.',
    'cup.title': 'Your cup', 'cup.empty': 'Nothing yet. Click a flavor.', 'cup.share': 'Share my cup', 'cup.clear': 'Clear',
    'cup.full': 'Your cup is full — share it or clear it', 'cup.pick': 'Pick a scoop first', 'cup.soldout': 'That flavor is sold out today',
    'cup.shared': 'Text copied, paste it anywhere!', 'cup.sharetext': 'My cup at Capriso: {x} 🍨',
    'lab.eyebrow': '02 — The Lab', 'lab.title': 'Slow churn.<br/>Cold hands.<br/><em>Warm hearts.</em>',
    'lab.lead': 'Gelato is churned slowly, with less air and more flavor. Pick a flavor to recolor the batch, then press and drag the surface to stir it yourself.',
    'fm.eyebrow': '03 — The Formats', 'fm.prev': '← Prev', 'fm.next': 'Next →',
    'ing.eyebrow': '04 — Ingredients',
    'end.eyebrow': '05 — Visit us', 'end.title': 'See you<br/><em>at the counter.</em>',
    'end.addr': 'Address', 'end.addrv': 'Add the shop address here', 'end.hours': 'Opening hours', 'end.hoursv': 'Add opening hours here',
    'end.ig': 'Follow on Instagram', 'end.map': 'Directions', 'end.top': 'Back to the start',
    'svc.loyalty': 'Loyalty card', 'svc.gift': 'Gift cards', 'svc.events': 'Events & catering', 'svc.news': 'Newsletter',
    'status.open': 'Open', 'status.closed': 'Closed', 'status.until': 'until {t}', 'status.opens': 'opens {d}at {t}', 'status.tomorrow': 'tomorrow ', 'status.today': '',
    'm.close': 'Close', 'm.send': 'Send', 'r.sent': 'Thank you! Your request has been sent.', 'r.demo': 'Demo mode: request saved. Real delivery is configured in shop.json.', 'r.error': 'Could not send right now, please try again.',
    'g.title': 'Gift card', 'g.lead': 'Give the gift of gelato. Pick an amount: the shop will contact you to finalize (no online payment).', 'g.amount': 'Amount', 'g.to': 'For', 'g.from': 'From', 'g.msg': 'Your message', 'g.email': 'Your email or phone',
    'e.title': 'Events & catering', 'e.lead': 'Wedding, birthday, company party: a gelato cart or tubs delivered to you. Tell us more.', 'e.type': 'Event type',
    'e.t1': 'Wedding', 'e.t2': 'Birthday', 'e.t3': 'Company', 'e.t4': 'Other', 'e.date': 'Preferred date', 'e.guests': 'Number of guests', 'e.contact': 'Your email or phone', 'e.msg': 'Details',
    'n.title': 'Newsletter', 'n.lead': 'Flavors of the day, news and offers. No spam.', 'n.email': 'Your email',
    'l.title': 'Loyalty card', 'l.lead': 'One free scoop every {n} scoops. Show this card (or QR code) at the counter.', 'l.staff': 'Staff area', 'l.pin': 'Staff code', 'l.stamp': '+1 stamp',
    'l.free': 'A free scoop!', 'l.redeem': 'Redeem offer', 'l.badpin': 'Wrong code', 'l.count': '{a} / {n} stamps', 'l.qr': 'Open my card on my phone',
    'nogl.title': 'This 3D experience needs WebGL.', 'nogl.text': 'Try a recent browser, or find us on Instagram.',
    'badge.l1': 'Flavor', 'badge.l2': 'of the day', 'tip.today': 'Flavor of the day', 'tip.soldout': 'Sold out today', 'sold': 'Sold out',
    'photo.cap': 'Your photo here',
    'cur.Scoop': 'Scoop', 'cur.Full': 'Full', 'cur.Stir': 'Stir', 'cur.Soldout': 'Sold out',
    'days.short': 'Sun,Mon,Tue,Wed,Thu,Fri,Sat', 'days.long': 'Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday', 'closed': 'Closed',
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
export const days = (kind = 'short') => t('days.' + kind).split(',');
export function statusText(st) {
  if (!st) return '';
  if (st.open) return `${t('status.open')} · ${t('status.until', { t: st.closeAt })}`;
  const d = st.next.dayOffset === 0 ? '' : st.next.dayOffset === 1 ? t('status.tomorrow') : days('long')[st.next.day] + ' ';
  return `${t('status.closed')} · ${t('status.opens', { d, t: st.next.at })}`;
}
