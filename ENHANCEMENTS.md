# Capriso — Roadmap & selling points

## Already in the demo
- Fully immersive 3D site: 6 interactive scenes, scroll-driven camera flight, drip-curtain navigation
- **French by default + English** (one-click switch, remembered)
- **Order flow**: scoop into a cup / pick a format → order drawer → pre-written **WhatsApp** message (zero fees, zero backend)
- **Parfum du jour** badge (one line in `src/config.js`)
- Sound design, custom cursor, mobile layout, reduced-motion mode, no-WebGL fallback, SEO/social tags
- All content in one file (`src/config.js`): flavors, formats, copy, WhatsApp number, prices

## Phase 2 — turns the demo into a sales tool
| Enhancement | Why the client cares |
|---|---|
| **Real flavor menu + daily updates** via a simple admin page (no code) | Staff changes the flavor of the day / sold-out tubs in 10 seconds |
| **Real photos/logo/brand colors** and 3D versions of their actual cups, cones and signature creations | Feels like *their* shop, not a template |
| **Click & collect with time slots** + payment (Stripe / Apple Pay) | Revenue straight from the site |
| **Live "sold out / back soon" states** on the display case tubs | Less disappointment, more footfall |
| **Opening hours, live open/closed badge, Google Maps + directions** | Converts visitors into walk-ins |
| **Instagram feed wall** inside the 3D world | Reuses content they already make |
| **Newsletter / loyalty ("10th scoop free") QR card** | Repeat customers |
| **Analytics + heatmap of favorite flavors** (privacy-friendly) | Data on what people actually scoop |
| **Event/catering requests** (weddings, birthdays, companies) | High-margin B2B revenue |
| **Allergen & dietary filters** (vegan, lactose-free, nut-free) | Trust + accessibility |
| **Seasonal themes** (summer sun, Christmas "panettone gelato", Halloween) | The site stays fresh all year |
| **AR "see it on your table"** (WebXR/Quick Look) for tubs and cakes | Social-media-worthy, shareable |
| **Performance tiers** (auto-lower quality on older phones, lazy-loaded scenes) | Smooth on every device |
| **Accessibility pass** (keyboard/screen-reader alternative menu, contrast audit) | Legal + inclusive |
| **Italian as a 3rd language**, auto-detected | Tourist-friendly |

## Pitch angle
"Your gelato is an experience. Now your website is too: customers play, choose, and order from their phone
before they even reach the counter — and every visit is something they'll share."


## Statut
- Fait : espace gérant (`/admin.html`), horaires + badge ouvert/fermé + itinéraire, mur photos Instagram (placeholders), carte de fidélité QR, événements/traiteur, newsletter, parfums épuisés, SEO JSON-LD.
- Reporté : commande & paiement en ligne (si le client le veut).
- Non fait : vrais éléments de marque (logo, couleurs, photos : à fournir par le client), filtres allergènes/italien (non demandé), réalité augmentée (nécessite export GLB/USDZ).

- Scène « Du verger à la coupe » remplace le laboratoire (5 étapes : verger bio, récolte, mélange, turbinage, vitrine). Les mentions « bio » sont génériques : à confirmer avec les vrais fournisseurs. Cartes cadeaux retirées.
- Fruits du verger : liste dans `ORCHARD` / `FRUITS` (`src/config.js`) ; chaque fruit a un modèle 3D dans `BUILDERS` (`src/stations/process.js`). Pour la vraie liste du client, ajouter/retirer des ids et, si besoin, un nouveau modèle.
