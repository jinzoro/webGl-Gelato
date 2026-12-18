import * as THREE from 'three';
import { FLAVORS } from '../config.js';
import { t as tr } from '../i18n.js';
import { gelatoTexture, textTexture, glowTexture, createScoop, lerp, clamp } from '../materials.js';
import { sfx } from '../audio.js';

const PANS = FLAVORS.length, GAP = 2.1, X0 = -(PANS - 1) * GAP / 2;

/** Scene 1 — the gelato display case. Hover pans, click to fly a scoop into your cup. */
export function createVetrina(ctx) {
  const group = new THREE.Group();
    const marble = new THREE.MeshStandardMaterial({ color: '#fbf3e6', roughness: 0.18, metalness: 0.05 });

  const W = PANS * GAP + 1.5, BRAND = '#fecd33', WINE = '#8f1d2c';
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
  const cvt = (w, h, fn, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
  const chrome = new THREE.MeshStandardMaterial({ color: '#f2f5f7', metalness: 1, roughness: 0.12 });

  // room: warm floor, cream tiled wall, brand-yellow arch with the logo, chalkboard menus
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ map: cvt(256, 256, (g, w, h) => { g.fillStyle = '#e9d3b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a97c'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); g.fillStyle = '#ffffff22'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); }, [40, 20]), roughness: 0.28 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.6, 2); group.add(floor);
  const tileT = cvt(256, 256, (g, w, h) => { g.fillStyle = '#f9f0de'; g.fillRect(0, 0, w, h); g.strokeStyle = '#dcc9a6'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); g.fillStyle = '#ffffff55'; g.fillRect(8, 8, 110, 24); }, [30, 9]);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.35 })); wall.position.set(0, 3, -3.2); group.add(wall);
  const archShape = new THREE.Shape(); archShape.moveTo(-4.6, -2.6); archShape.lineTo(4.6, -2.6); archShape.lineTo(4.6, 4.4); archShape.absarc(0, 4.4, 4.6, 0, Math.PI, false); archShape.lineTo(-4.6, -2.6);
  const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, curveSegments: 48 }), mat(BRAND, { roughness: 0.45 })); arch.position.set(0, 0, -3.18); group.add(arch);
  const archRim = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape, { depth: 0.04, bevelEnabled: false, curveSegments: 48 }), mat('#fff3c2', { roughness: 0.6 })); archRim.scale.set(1.04, 1.03, 1); archRim.position.set(0, -0.05, -3.2); group.add(archRim);
  const logoTex = cvt(1024, 640, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = WINE; g.save(); g.translate(512, 150);
    g.beginPath(); g.moveTo(-70, -40); g.lineTo(70, -40); g.lineTo(0, 120); g.closePath(); g.fill(); g.fillStyle = BRAND; g.globalAlpha = 0.5; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 22 - 20, -30); g.lineTo(i * 22 + 20, 20); g.lineTo(i * 22 + 10, 20); g.lineTo(i * 22 - 30, -30); g.fill(); } g.globalAlpha = 1; g.fillStyle = WINE;
    g.beginPath(); g.arc(0, -58, 62, 0, 7); g.fill(); g.beginPath(); g.arc(-48, -80, 30, 0, 7); g.fill(); g.restore();
    g.fillStyle = WINE; g.textAlign = 'center'; g.font = '900 150px system-ui, sans-serif'; g.fillText('CAPRISO', 512, 440); g.font = '700 46px system-ui, sans-serif'; g.fillText('PASSIONE PER IL GELATO', 512, 520); });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, toneMapped: false })); logo.position.set(0, 3.1, -2.96); group.add(logo);
  const neon = logo, neonGlow = new THREE.Object3D();
  const board = (x, title, lines) => { const m = new THREE.Mesh(new THREE.BoxGeometry(3, 4, 0.12), [mat('#5a3a22'), mat('#5a3a22'), mat('#5a3a22'), mat('#5a3a22'), new THREE.MeshStandardMaterial({ map: cvt(512, 680, (g, w, h) => { g.fillStyle = '#25302b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff22'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = BRAND; g.textAlign = 'center'; g.font = 'italic 700 62px Georgia, serif'; g.fillText(title, w / 2, 100); g.fillStyle = '#f4efe2'; g.font = '600 40px Georgia, serif'; lines.forEach((l, i) => g.fillText(l, w / 2, 190 + i * 62)); }), roughness: 0.9 }), mat('#5a3a22')]); m.position.set(x, 2.4, -3.0); group.add(m); };
  board(-7.7, 'Nos parfums', FLAVORS.slice(0, 7).map(f => f.name)); board(7.7, 'Les formats', ['Coppetta', 'Cono', 'Vaschetta', 'Stecco', 'Brioche', 'Affogato']);

  // display case: yellow-tiled cabinet, steel kick plate, marble customer ledge, curved glass front, mirrored back, LED rails
  const cabTex = cvt(256, 128, (g, w, h) => { g.fillStyle = BRAND; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a800'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff33'); gr.addColorStop(1, '#00000018'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [30, 2.4]);
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(W, 1.7, 4.4), [mat('#d8d2c4'), mat('#d8d2c4'), mat('#cfc9bb'), mat('#cfc9bb'), new THREE.MeshStandardMaterial({ map: cabTex, roughness: 0.28, metalness: 0.05 }), mat('#d8d2c4')]); cabinet.position.set(0, -1.78, -0.55); group.add(cabinet);
  const kick = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.22, 4.5), chrome); kick.position.set(0, -2.5, -0.55); group.add(kick);
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.14, 1.1), marble); ledge.position.set(0, -0.84, 2.2); group.add(ledge);
  const ledgeLip = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.05, 0.05), chrome); ledgeLip.position.set(0, -0.86, 2.78); group.add(ledgeLip);
  const top = new THREE.Mesh(new THREE.BoxGeometry(W, 0.1, 4.4), chrome); top.position.set(0, -0.88, -0.55); group.add(top);
  const interior = new THREE.Mesh(new THREE.BoxGeometry(W - 0.3, 0.05, 4.0), mat('#e8ecee', { metalness: 0.6, roughness: 0.3 })); interior.position.set(0, -0.8, -0.55); group.add(interior);
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 2.5), new THREE.MeshStandardMaterial({ color: '#9aa4aa', metalness: 0.85, roughness: 0.14 })); mirror.position.set(0, 0.45, -2.55); group.add(mirror);
  for (const sx of [-1, 1]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 4.0), new THREE.MeshStandardMaterial({ color: '#dfe5e8', metalness: 0.9, roughness: 0.2 })); sp.position.set(sx * (W / 2 - 0.2), 0.4, -0.55); group.add(sp); }
  const led = new THREE.Mesh(new THREE.BoxGeometry(W - 0.6, 0.03, 0.06), new THREE.MeshBasicMaterial({ color: '#fff6dc', toneMapped: false })); led.position.set(0, 1.35, -1.7); group.add(led);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, 1.75), new THREE.MeshPhysicalMaterial({ color: '#dbeeff', transparent: true, opacity: 0.045, roughness: 0, metalness: 0, envMapIntensity: 1.0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.set(0, 0.15, 1.35); glass.rotation.x = -0.42; group.add(glass);
  const rail2 = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.06, 0.06), chrome); rail2.position.set(0, -0.78, 1.68); group.add(rail2);
  for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.95, 12), chrome); post.position.set(sx * (W - 0.15) / 2, 0.12, 1.33); post.rotation.x = -0.42; group.add(post); }
  const tier = new THREE.Mesh(new THREE.BoxGeometry(W - 0.5, 0.45, 2.0), mat('#cfd6db', { metalness: 0.9, roughness: 0.25 })); tier.position.set(0, -0.55, -1.5); group.add(tier);
  // cup stacks on the ledge
  const cupLathe = new THREE.LatheGeometry([[0.0, 0], [0.34, 0], [0.5, 0.6], [0.52, 0.62], [0.47, 0.6]].map(([x, y]) => new THREE.Vector2(x, y)), 32), stripeTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff6dc' : BRAND; x.fillRect(i * 32, 0, 32, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  [-1, 1].forEach(sx => [0, 1].forEach(k => { const st = new THREE.Group(); st.scale.setScalar(0.7); st.position.set(sx * (W / 2 + 0.1 - k * 0.9), -0.77, 2.2); for (let j = 0; j < 5; j++) { const c = new THREE.Mesh(cupLathe, new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.55, side: THREE.DoubleSide })); c.position.y = j * 0.2; st.add(c); } group.add(st); }));

  // pendant lamps with brass shades
  const lampGlow = glowTexture('rgba(255,230,170,.95)', 'rgba(255,200,110,0)'), shadeMat = mat('#b8892f', { metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const x = -8.5 + i * 3.4, bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false }));
    bulb.position.set(x, 2.1, 0.4);
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 14, 0, 6.283, 0, 1.45), shadeMat); shade.position.set(x, 2.2, 0.4);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 3, 6), new THREE.MeshBasicMaterial({ color: '#3a0f18' })); cord.position.set(x, 3.8, 0.4);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampGlow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); halo.scale.setScalar(1.7); halo.material.opacity = 0.4; halo.position.set(x, 1.95, 0.4);
    group.add(bulb, shade, cord, halo);
  }
  const warm = new THREE.PointLight('#ffd9a0', 6, 15, 1.8); warm.position.set(0, 2.4, 2.8); group.add(warm);
  const inner = new THREE.PointLight('#fff4dc', 3, 9, 1.6); inner.position.set(0, 1.2, 0.2); group.add(inner);

  const labelTex = (f, so) => textTexture(f.name, { w: 512, h: 112, font: '700 48px Georgia, serif', fg: so ? '#b3002d' : '#3a0f18', sub: so ? tr('sold').toUpperCase() : undefined, subFont: '700 22px system-ui, sans-serif' });
  const spatulaGeo = (() => { const g = new THREE.Group(); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.025), chrome); blade.position.y = 0.25; const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.7, 10), mat('#3a0f18', { roughness: 0.4 })); hnd.position.y = 0.8; g.add(blade, hnd); return g; })();
  // pans (front row = interactive, back row = decor with the other flavors)
  const pans = [];
  const buildPan = (f, px, py, pz, idx, decor) => {
    const pg = new THREE.Group(); pg.position.set(px, py, pz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 1.75), chrome); body.position.y = -0.95; pg.add(body);
    for (const [w, d, x, z] of [[1.94, 0.07, 0, 0.9], [1.94, 0.07, 0, -0.9], [0.07, 1.8, 0.96, 0], [0.07, 1.8, -0.96, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), chrome); r.position.set(x, -0.69, z); pg.add(r); }
    const sg = new THREE.PlaneGeometry(1.76, 1.64, 52, 46); sg.rotateX(-Math.PI / 2);
    const p = sg.attributes.position, seed = Math.random() * 9;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k) / 0.88, z = p.getZ(k) / 0.82, r2 = x * x + z * z, dome = Math.max(0, 1 - r2 * 0.7), ang = Math.atan2(z, x), r = Math.sqrt(r2);
      const wave = Math.sin(ang * 3 + r * 9 + seed) * 0.05 * dome + Math.sin(x * 13 + Math.sin(z * 4 + seed) * 2.2) * 0.028 + Math.sin(z * 10 + x * 3 + seed * 2) * 0.02;
      p.setY(k, 0.03 + dome * 0.24 + Math.max(0, 0.9 - r) * 0.06 + wave * (0.35 + dome));
    }
    sg.computeVertexNormals();
    const tx = gelatoTexture(f).clone(); tx.needsUpdate = true; tx.repeat.set(1.2, 1);
    const surf = new THREE.Mesh(sg, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 }));
    surf.position.y = -0.7; pg.add(surf);
    garnish(f, pg);
    const spat = spatulaGeo.clone(); spat.position.set(-0.55 + (idx % 3) * 0.55, -0.62, -0.4); spat.rotation.set(0.5, idx, 0.3); pg.add(spat);
    const label = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.05), new THREE.MeshStandardMaterial({ map: labelTex(f, !decor && ctx.shop.soldOut.includes(f.id)), roughness: 0.5 }));
    if (!decor && ctx.shop.soldOut.includes(f.id)) surf.material.color.set('#8a8a8a');
    label.position.set(0, -0.58, 1.12); label.rotation.x = -0.45; pg.add(label);
    group.add(pg);
    if (decor) return null;
    body.userData.i = surf.userData.i = idx;
    const rec = { g: pg, surf, body, label, lift: 0, liftV: 0, bump: 0, bumpV: 0 }; pans.push(rec); return rec;
  };
  FLAVORS.forEach((f, i) => buildPan(f, X0 + i * GAP, 0, 0.35, i, false));
  FLAVORS.forEach((f, i) => buildPan(FLAVORS[(i + 3) % PANS], X0 + i * GAP, 0.27, -1.5, i + 3, true));
  function garnish(f, pg) {
    const mk = (geo, col, n, fn) => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 }); for (let k = 0; k < n; k++) { const o = new THREE.Mesh(geo, m); const a = Math.random() * 6.28, r = Math.random() * 0.62; o.position.set(Math.cos(a) * r, -0.45 + (1 - r * r * 1.1) * 0.12 + 0.03, Math.sin(a) * r * 0.85); o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3); fn?.(o); pg.add(o); } };
    switch (f.garnish) {
      case 'pistachio': mk(new THREE.SphereGeometry(0.06, 10, 8), '#8fb35a', 10, o => o.scale.set(1, 1.5, 1)); break;
      case 'choc': mk(new THREE.BoxGeometry(0.16, 0.025, 0.07), '#3a2318', 12); break;
      case 'berry': mk(new THREE.SphereGeometry(0.075, 12, 10), '#d8153f', 5, o => o.scale.y = 1.2); break;
      case 'hazel': mk(new THREE.SphereGeometry(0.07, 12, 10), '#a06a38', 8); break;
      case 'bean': mk(new THREE.SphereGeometry(0.07, 12, 10), '#3b2314', 6, o => o.scale.set(1, 0.7, 1.4)); break;
      case 'lemon': mk(new THREE.TorusGeometry(0.17, 0.04, 8, 24), '#ffd400', 1, o => { o.position.set(0.1, -0.4, 0.1); o.rotation.set(-1.2, 0, 0); }); break;
    }
  }

  // cup attached to the camera (bottom right)
  const cup = new THREE.Group();
  const cupBody = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0], [0.4, 0], [0.55, 0.72], [0.58, 0.75], [0.54, 0.73]].map(([x, y]) => new THREE.Vector2(x, y)), 40),
    new THREE.MeshStandardMaterial({ map: stripes(), roughness: 0.55, side: THREE.DoubleSide }));
  cup.add(cupBody); cup.visible = false; ctx.camera.add(cup);
  const slots = [new THREE.Vector3(-0.22, 0.84, 0.06), new THREE.Vector3(0.22, 0.84, 0.06), new THREE.Vector3(0, 1.0, -0.16)];
  const inCup = [], flying = [];
  function stripes() { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff6dc' : '#fecd33'; x.fillRect(i * 32, 0, 32, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const cupScale = fit => (fit > 1.2 ? 0.42 : 0.62);
  function layoutCup(fit) { const mobile = fit > 1.2; cup.scale.setScalar(cupScale(fit)); cup.position.set(mobile ? 0.9 : 2.05, mobile ? -1.3 : -1.12, -4.4); }

  // flavor-of-the-day badge
  const todayIdx = FLAVORS.findIndex(f => f.id === ctx.shop.flavorOfDay), sold = i => ctx.shop.soldOut.includes(FLAVORS[i].id);
  function badgeTex() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 110, 10, 128, 128, 124); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(1, '#ffb400');
    g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = i % 2 ? 108 : 124; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill();
    g.fillStyle = '#7a3a00'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 38px Georgia, serif'; g.fillText('★', 128, 70);
    g.font = 'italic 700 40px Georgia, serif'; g.fillText(tr('badge.l1'), 128, 122); g.fillText(tr('badge.l2'), 128, 166);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  let badge = null;
  if (todayIdx >= 0) { badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex(), transparent: true })); badge.scale.setScalar(1.15); badge.position.set(X0 + todayIdx * GAP + 0.55, 0.85, 0.7); group.add(badge); }

  const hover = { i: -1 };
  const api = {
    group, anchor: new THREE.Vector3(0, 0, -48), bg: new THREE.Color('#ffd95e'),
    cup: inCup, onChange: null,
    refreshBadge() { if (badge) { badge.material.map = badgeTex(); badge.material.needsUpdate = true; } pans.forEach((p, i) => { if (sold(i)) { p.label.material.map = labelTex(FLAVORS[i], true); p.label.material.needsUpdate = true; } }); },
    camAt(f, fit, out) { const x = lerp(-7.2, 7.2, f); out.pos.set(x, 3.0, 6.9 * fit); out.look.set(x * 0.97, 0.75, 0); out.fov = 44; },
    clear() { inCup.splice(0).forEach(s => { cup.remove(s.group); }); api.onChange?.(); sfx.plop(); },
    order() { const names = inCup.map(s => s.flavor.name); if (!names.length) return null; inCup.splice(0).forEach(s => cup.remove(s.group)); api.onChange?.(); return names; },
    update({ dt, t, active, fit }) {
      cup.visible = active; if (active) layoutCup(fit); neon.visible = neonGlow.visible = fit < 1.2;
      // hover
      let h = -1;
      if (active && ctx.input.over) {
        const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObjects(pans.flatMap(p => [p.surf, p.body]), false)[0];
        if (hit) h = hit.object.userData.i;
      }
      if (h !== hover.i) { hover.i = h; if (h >= 0) sfx.tick(); ctx.setTip?.(h >= 0 ? FLAVORS[h] : null); }
      ctx.setCursor?.(h >= 0 ? (sold(h) ? 'soldout' : inCup.length < 3 ? 'scoop' : 'full') : null);
      if (active && ctx.input.clicked && h >= 0) {
        if (sold(h)) ctx.toast?.(tr('cup.soldout'));
        else if (inCup.length + flying.length >= 3) ctx.toast?.(tr('cup.full'));
        else {
          const f = FLAVORS[h], sc = createScoop(f); sc.group.scale.setScalar(0.01);
          const start = new THREE.Vector3(); pans[h].g.localToWorld(start.set(0, -0.2, 0.1)); group.worldToLocal(start); group.add(sc.group); sc.group.position.copy(start);
          flying.push({ sc, start, t: 0 }); pans[h].bumpV = -6; sfx.pop(480 + h * 30); sc.kick(4);
        }
      }
      pans.forEach((p, i) => {
        p.liftV += ((i === hover.i ? 0.16 : 0) - p.lift) * 160 * dt; p.liftV *= 0.85; p.lift += p.liftV * dt; p.g.position.y = p.lift;
        p.bumpV += (0 - p.bump) * 120 * dt; p.bumpV *= 0.88; p.bump += p.bumpV * dt; p.surf.scale.y = 1 + p.bump * 0.4;
        p.label.rotation.x = -0.45 + (i === hover.i ? -0.15 : 0);
      });
      // flying scoops -> cup
      for (let k = flying.length - 1; k >= 0; k--) {
        const fl = flying[k]; fl.t = Math.min(1, fl.t + dt / 0.85);
        const slot = slots[inCup.length], end = new THREE.Vector3(); cup.localToWorld(end.copy(slot).multiplyScalar(1)); group.worldToLocal(end);
        const e = fl.t * fl.t * (3 - 2 * fl.t), mid = fl.start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 2.2, 1.2));
        const a = fl.start.clone().lerp(mid, e), b = mid.clone().lerp(end, e); fl.sc.group.position.copy(a.lerp(b, e));
        fl.sc.group.scale.setScalar(lerp(0.01, 0.55, Math.min(1, fl.t * 3)) * lerp(1, 0.78, e)); fl.sc.group.rotation.y += dt * 6; fl.sc.update(dt);
        if (fl.t >= 1) {
          flying.splice(k, 1); group.remove(fl.sc.group); cup.add(fl.sc.group);
          fl.sc.group.position.copy(slot); fl.sc.group.scale.setScalar(0.43); fl.sc.kick(8); inCup.push(fl.sc); sfx.plop(); api.onChange?.();
        }
      }
      if (badge) { badge.position.y = 0.85 + Math.sin(t * 2) * 0.06; badge.material.rotation = Math.sin(t * 1.2) * 0.12; }
      inCup.forEach(s => s.update(dt));
      cup.rotation.y = Math.sin(t * 0.8) * 0.15; cup.position.y += Math.sin(t * 1.6) * 0.0008;
    },
  };
  return api;
}
