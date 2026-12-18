import * as THREE from 'three';
import { FLAVORS } from '../config.js';
import { t as tr } from '../i18n.js';
import { gelatoTexture, textTexture, glowTexture, createScoop, lerp, clamp } from '../materials.js';
import { sfx } from '../audio.js';

const PANS = FLAVORS.length, GAP = 2.1, X0 = -(PANS - 1) * GAP / 2;

/** Scene 1 — the gelato display case. Hover pans, click to fly a scoop into your cup. */
export function createVetrina(ctx) {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#aab2b9', metalness: 0.9, roughness: 0.38 });
  const marble = new THREE.MeshStandardMaterial({ color: '#fbf3e6', roughness: 0.25, metalness: 0.05 });

  // room
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: '#e9cfae', roughness: 0.35 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.6, 2); group.add(floor);
  const tc = document.createElement('canvas'); tc.width = tc.height = 256; const g = tc.getContext('2d');
  g.fillStyle = '#f7ecd9'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#d9c29d'; g.lineWidth = 5; g.strokeRect(2, 2, 252, 252);
  g.fillStyle = '#e8743b22'; g.beginPath(); g.arc(128, 128, 54, 0, 7); g.fill();
  const tileT = new THREE.CanvasTexture(tc); tileT.colorSpace = THREE.SRGBColorSpace; tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(30, 9);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.4 }));
  wall.position.set(0, 3, -3.2); group.add(wall);
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshBasicMaterial({
    map: textTexture('Passione di Gelato', { w: 1024, h: 192, bg: '#2a1118', fg: '#ff9ec0', font: 'italic 700 96px Georgia, serif' }), toneMapped: false }));
  neon.position.set(0, 3.5, -3.1); group.add(neon);
  const neonGlow = new THREE.Mesh(new THREE.PlaneGeometry(11, 3.2), new THREE.MeshBasicMaterial({ map: glowTexture('rgba(255,120,170,.55)', 'rgba(255,120,170,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  neonGlow.position.set(0, 3.5, -3.05); group.add(neonGlow);

  // counter + glass
  const counter = new THREE.Mesh(new THREE.BoxGeometry(PANS * GAP + 1.5, 1.6, 2.7), marble); counter.position.set(0, -1.55, 0); group.add(counter);
  const kick = new THREE.Mesh(new THREE.BoxGeometry(PANS * GAP + 1.7, 0.18, 2.8), steel); kick.position.set(0, -0.72, 0); group.add(kick);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(PANS * GAP + 1.5, 1.5), new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.07, roughness: 0, metalness: 0, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.set(0, 0.0, 1.4); glass.rotation.x = -0.35; group.add(glass);
  for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 12), steel); post.position.set(sx * (PANS * GAP + 1.5) / 2, 0, 1.4); post.rotation.x = -0.35; group.add(post); }

  // pendant lamps
  const lampGlow = glowTexture('rgba(255,230,170,.95)', 'rgba(255,200,110,0)');
  for (let i = 0; i < 6; i++) {
    const x = -8.5 + i * 3.4, bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 20), new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false }));
    bulb.position.set(x, 2.1, 0.4);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 3, 6), new THREE.MeshBasicMaterial({ color: '#2b1a1f' })); cord.position.set(x, 3.7, 0.4);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampGlow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); halo.scale.setScalar(1.5); halo.material.opacity = 0.45; halo.position.copy(bulb.position);
    group.add(bulb, cord, halo);
  }
  const warm = new THREE.PointLight('#ffd9a0', 9, 14, 1.8); warm.position.set(0, 2.4, 2.6); group.add(warm);

  const labelTex = (f, so) => textTexture(f.name, { w: 512, h: 112, font: '700 48px Georgia, serif', fg: so ? '#b3002d' : '#2b1a1f', sub: so ? tr('sold').toUpperCase() : undefined, subFont: '700 22px system-ui, sans-serif' });
  // pans
  const pans = [];
  FLAVORS.forEach((f, i) => {
    const pg = new THREE.Group(); pg.position.set(X0 + i * GAP, 0, 0.05);
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.5, 1.75), steel); body.position.y = -0.95; pg.add(body);
    const sg = new THREE.PlaneGeometry(1.74, 1.6, 44, 38); sg.rotateX(-Math.PI / 2);
    const p = sg.attributes.position, seed = Math.random() * 9;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k) / 0.87, z = p.getZ(k) / 0.8, r2 = x * x + z * z, dome = Math.max(0, 1 - r2 * 0.75);
      const ridge = Math.sin(x * 11 + Math.sin(z * 4 + seed) * 2.1 + seed) * 0.035 + Math.sin(z * 9 + x * 3 + seed * 2) * 0.02;
      p.setY(k, 0.03 + dome * 0.2 + ridge * (0.3 + dome));
    }
    sg.computeVertexNormals();
    const tx = gelatoTexture(f).clone(); tx.needsUpdate = true; tx.repeat.set(1.2, 1);
    const surf = new THREE.Mesh(sg, new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
    surf.position.y = -0.7; pg.add(surf);
    garnish(f, pg);
    const label = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.05), new THREE.MeshStandardMaterial({ map: labelTex(f, ctx.shop.soldOut.includes(f.id)), roughness: 0.5 }));
    if (ctx.shop.soldOut.includes(f.id)) surf.material.color.set('#8a8a8a');
    label.position.set(0, -0.58, 1.12); label.rotation.x = -0.45; pg.add(label);
    body.userData.i = surf.userData.i = i; group.add(pg);
    pans.push({ g: pg, surf, body, label, lift: 0, liftV: 0, bump: 0, bumpV: 0 });
  });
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
    camAt(f, fit, out) { const x = lerp(-7.2, 7.2, f); out.pos.set(x, 1.9, 5.6 * fit); out.look.set(x * 0.97, -0.1, 0); out.fov = 44; },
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
