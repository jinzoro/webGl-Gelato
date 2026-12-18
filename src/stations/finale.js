import * as THREE from 'three';
import { FORMATS, FLAVORS, SPRINKLES } from '../config.js';
import { createScoop, lerp } from '../materials.js';
import { buildFormat } from './formats.js';
import { t as tr } from '../i18n.js';

/** Scene 5 — a gelato planet with every format in orbit. */
export function createFinale(ctx) {
  const group = new THREE.Group(), planet = new THREE.Group(); planet.position.set(2.9, 0, 0); group.add(planet);
  // neapolitan-banded texture
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  ['#a9c97a', '#fff1d8', '#ff7a9a', '#6b3a26', '#ffe55c'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 52, 512, 52); });
  g.globalAlpha = 0.14; for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() > 0.5 ? '#fff' : '#000'; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 12, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(2.7, 96, 64), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5, clearcoat: 0.2 })); planet.add(globe);
  // sprinkle ring
  const SP = 260, spr = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.03, 0.2, 2, 6), new THREE.MeshStandardMaterial({ roughness: 0.4 }), SP), d = new THREE.Object3D(), sd = [];
  for (let i = 0; i < SP; i++) { sd.push({ a: Math.random() * 6.283, r: 4.2 + Math.random() * 1.6, y: (Math.random() - 0.5) * 0.5, s: 0.2 + Math.random() * 0.2, rot: Math.random() * 6 }); spr.setColorAt(i, new THREE.Color(SPRINKLES[i % 6])); }
  spr.frustumCulled = false; planet.add(spr);
  // moons = formats
  const moons = FORMATS.map((fm, i) => { const m = buildFormat(fm.id); const h = new THREE.Group(); m.obj.scale.multiplyScalar(0.4); h.add(m.obj); planet.add(h); return { h, m, a: (i / FORMATS.length) * 6.283, r: 4.4 + (i % 2) * 0.9, tilt: (i % 3 - 1) * 0.3, spd: 0.25 + (i % 3) * 0.05 }; });
  // photo wall: polaroids orbiting the planet. Real photos come from shop.json (same-origin paths); otherwise demo placeholders.
  const shop = ctx.shop, igUrl = shop.instagram.url, ringG = new THREE.Group(); ringG.position.copy(planet.position); group.add(ringG);
  const PHOTOS = shop.photos.length ? shop.photos : Array.from({ length: 7 }, (_, i) => ({ src: '', caption: { fr: tr('photo.cap'), en: tr('photo.cap') }, link: igUrl, i }));
  const FLC = ['#a9c97a', '#ff7a9a', '#ffe55c', '#c89a68', '#8a7bd6', '#ffab2e', '#6b3a26'];
  function polaroid(img, caption, i) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 400; const g = c.getContext('2d');
    g.fillStyle = '#fffdf8'; g.fillRect(0, 0, 320, 400); g.fillStyle = '#00000014'; g.fillRect(24, 24, 272, 272);
    if (img) { const k = Math.max(272 / img.width, 272 / img.height), w = img.width * k, h = img.height * k; g.save(); g.beginPath(); g.rect(24, 24, 272, 272); g.clip(); g.drawImage(img, 24 + (272 - w) / 2, 24 + (272 - h) / 2, w, h); g.restore(); }
    else { const gr = g.createLinearGradient(0, 24, 0, 296); gr.addColorStop(0, '#fff3e6'); gr.addColorStop(1, FLC[i % FLC.length] + '88'); g.fillStyle = gr; g.fillRect(24, 24, 272, 272);
      g.fillStyle = '#e0a45a'; g.beginPath(); g.moveTo(110, 170); g.lineTo(210, 170); g.lineTo(160, 270); g.fill(); g.fillStyle = FLC[i % FLC.length]; g.beginPath(); g.arc(160, 140, 52, 0, 7); g.fill(); g.fillStyle = '#ffffff55'; g.beginPath(); g.arc(142, 122, 14, 0, 7); g.fill(); }
    g.fillStyle = '#2b1a1f'; g.font = 'italic 700 26px Georgia, serif'; g.textAlign = 'center'; g.fillText((caption || '').slice(0, 26), 160, 344); g.font = '600 17px system-ui, sans-serif'; g.globalAlpha = 0.55; g.fillText(shop.instagram.handle || '', 160, 374);
    return c;
  }
  const cards = PHOTOS.map((ph, i) => {
    const cvs = polaroid(null, ph.caption?.fr || '', i), tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false })); m.userData.link = ph.link || igUrl;
    if (ph.src) { const img = new Image(); img.onload = () => { tex.image = polaroid(img, ph.caption?.fr || '', i); tex.needsUpdate = true; }; img.src = ph.src; }
    ringG.add(m); return { m, a: (i / PHOTOS.length) * 6.283, s: 1 };
  });
  let hov = -1;
  return {
    group, anchor: new THREE.Vector3(0, 0, -262), bg: new THREE.Color('#7a1424'),
    camAt(f, fit, out) { out.pos.set(lerp(-1, 0.6, f), lerp(0.8, 0.2, f), lerp(14, 12.5, f) * fit); out.look.set(1.2, 0, 0); out.fov = 40; },
    update({ dt, t, active }) {
      // photo wall
      let h = -1;
      if (active && ctx.input.over) { const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObjects(cards.map(c => c.m), false)[0]; if (hit) h = cards.findIndex(c => c.m === hit.object); }
      hov = h; if (h >= 0) ctx.setCursor?.('view');
      if (active && ctx.input.clicked && h >= 0) window.open(cards[h].m.userData.link, '_blank', 'noopener');
      cards.forEach((c, i) => {
        const a = c.a + t * 0.07; c.m.position.set(1.6 + Math.cos(a) * 5.6, Math.sin(a * 2 + i) * 1.4, Math.sin(a) * 4.6 - 1.5); c.m.lookAt(ctx.camera.position);
        c.s += ((i === hov ? 1.25 : 1) - c.s) * 0.15; c.m.scale.setScalar(c.s);
      });
      globe.rotation.y += dt * 0.12; spr.rotation.y -= dt * 0.05; planet.rotation.z = 0.25;
      sd.forEach((s, i) => { d.position.set(Math.cos(s.a + t * 0.12) * s.r, s.y, Math.sin(s.a + t * 0.12) * s.r); d.rotation.set(t * s.s + s.rot, s.rot, t * 0.3); d.updateMatrix(); spr.setMatrixAt(i, d.matrix); });
      spr.instanceMatrix.needsUpdate = true;
      moons.forEach(mo => { mo.a += dt * mo.spd * 0.5; mo.h.position.set(Math.cos(mo.a) * mo.r, Math.sin(mo.a * 1.3) * mo.tilt * 3, Math.sin(mo.a) * mo.r); mo.h.rotation.y += dt * 0.6; mo.m.sc.forEach(s => s.update(dt)); });
    },
  };
}
