# Dolce Nuvola — interactive WebGL gelato showcase

Three.js + Vite. Fully procedural (no external assets), so it's trivially rebrandable.

```
npm install
npm run dev      # local dev
npm run build    # static site in dist/ (deploy anywhere)
```

**Interactions:** drag to spin the cone (with inertia) · click a scoop to cycle its flavor + sprinkle burst ·
scroll to move the cone between scenes · build your own cone (1–3 scoops, flavors, toppings, live price) ·
mouse parallax on camera and floating confetti · background tint follows the flavor.

**Rebrand:** edit `FLAVORS`, `PRICE`, colors in `src/main.js`, copy in `index.html`, theme vars in `src/style.css`.
