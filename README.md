# Dolce Nuvola — interactive WebGL gelato showcase

Three.js + Vite. Fully procedural (no external assets), so it's trivially rebrandable.

```
npm install
npm run dev      # local dev
npm run build    # static site in dist/ (deploy anywhere)
```

**Signature interactions**
- **Jelly scoops** – press & hold a scoop to dent it (GPU vertex deformation); release and it wobbles back.
- **Heat-seeking sun** – your cursor is a sun that relights the scene. Linger near the cone and the gelato *melts*: sagging scoops, drip tongues, falling drops, a growing puddle. Move away and it refreezes.
- **Stack Attack** – scoops swing overhead; drop them onto a tower. Land dead-center for perfect combos, miss and it slides off.
- **Sound design** (WebAudio, no files, mute button) and a cursor confetti trail.

**Other interactions:** drag to spin the cone (with inertia) · click a scoop to cycle its flavor + sprinkle burst ·
scroll to move the cone between scenes · build your own cone (1–3 scoops, flavors, toppings, live price) ·
mouse parallax on camera and floating confetti · background tint follows the flavor.

**Rebrand:** edit `FLAVORS`, `PRICE`, colors in `src/main.js`, copy in `index.html`, theme vars in `src/style.css`.
