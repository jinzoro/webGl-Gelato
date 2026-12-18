# Capriso — Passione di Gelato · immersive WebGL showcase

A full-site 3D experience (Three.js + Vite). The whole page is one persistent 3D world: scrolling flies the
camera through six scenes, and every scene is interactive. No external assets — all models, textures and
sounds are generated in code, so it's light and easy to rebrand.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ (deploy anywhere)
```

## The journey
| # | Scene | What happens |
|---|-------|--------------|
| 0 | **Benvenuti** | A cloud of gelato scoops that flee from your cursor and explode when you click. |
| 1 | **La Vetrina** | Glide along the gelato display case. Hover a tub (it lifts), click it: a scoop flies into your cup. Order it. |
| 2 | **Il Laboratorio** | A churning vessel with a live swirl shader. Pick a flavor to recolor the batch, press & drag to stir. |
| 3 | **I Formati** | Cup, cone, tub, stick, brioche, affogato — scroll (or Prev/Next) rotates the carousel and recolors the stage. |
| 4 | **Ingredienti** | The camera flies through a storm of pistachios, hazelnuts, lemons, strawberries and coffee beans. |
| 5 | **Vieni a trovarci** | A gelato planet orbited by every format, with contact info. |

**Languages:** French by default, English via the header button (remembered). All text lives in `src/i18n.js` (UI) and `src/config.js` (content, `{ fr, en }`).

**Ordering:** cups and formats go into an order drawer and are sent as a ready-made WhatsApp message. Set `ORDER.whatsapp` (and optionally `pricePerScoop`) in `src/config.js`. **Parfum du jour:** set `FLAVOR_OF_DAY`.

See **ENHANCEMENTS.md** for the roadmap / selling points.

**Navigation:** scroll to fly · side dots · full-screen Menu · ←/→ keys. Jumping between scenes triggers a
gelato-drip curtain transition. Custom morphing cursor, sound effects (mute button), mobile layout.

## Make it the client's
Everything editable is in **`src/config.js`**: brand name, Instagram link, flavors (name/color/notes), formats,
scene colors and scroll lengths. Copy lives in `index.html`; typography/theme in `src/style.css`.

> **Placeholder content:** flavors, formats, descriptions and the address/hours lines are *sample* content.
> Replace them with the shop's real menu, photos, logo and brand colors before going live.

## Structure
```
src/main.js            engine: renderer, scroll timeline, camera rig, navigation, cursor, UI wiring
src/config.js          brand + content
src/materials.js       procedural textures, jelly scoop, helpers
src/audio.js           WebAudio sound effects
src/stations/*.js      one file per 3D scene (hero, vetrina, process (orchard to cup), formats, ingredients, finale)
```


## Infos boutique & espace gérant (v3)

- `public/shop.json` pilote : parfum du jour, parfums épuisés, annonce, horaires (badge Ouvert/Fermé en temps réel), adresse, lien Maps, Instagram, mur photos, carte de fidélité et réception des demandes.
- `/admin.html` : formulaire en français pour modifier ces infos et télécharger le `shop.json` à remplacer (pas de backend pour l'instant).
- Formulaires (événements, newsletter) : envoyés à `requests.endpoint` (POST JSON), sinon WhatsApp, sinon e-mail, sinon mode démo.
- Carte de fidélité : QR code + tampons stockés sur l'appareil ; PIN équipe par défaut `1234` (à changer dans `shop.json`).
- **Commande / paiement en ligne : retirés pour le moment**, à ajouter plus tard si le client le souhaite.
- Horaires, adresse et photos actuels sont des **exemples** à remplacer par les vraies infos.

## Couleurs de marque
Palette tirée de l'Instagram du client : jaune soleil `#FECD33` (fond, avatar, gobelets) et bordeaux `#8F1D2C` (logo). Variables CSS dans `src/style.css` (`--brand`, `--accent`, `--ink`), couleurs de scènes dans `SCENES` (`src/config.js`). Adresse (Bachkou, Casablanca) et téléphone repris de la bio Instagram ; **les horaires restent des exemples**.
