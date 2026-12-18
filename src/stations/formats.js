import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FLAVORS, FORMATS } from '../config.js';
import { createScoop, makeCone, textTexture, gelatoTexture, lerp, clamp } from '../materials.js';
import { sfx } from '../audio.js';

const F = id => FLAVORS.find(f => f.id === id);
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const scoopAt = (flavor, x, y, z, s) => { const sc = createScoop(flavor); sc.group.position.set(x, y, z); sc.group.scale.setScalar(s); return sc; };

/** Procedural models of every gelato format. Each is normalized to ~2.4 units tall, standing on y=0. */
export const BUILDERS = {
  coppetta() {
    const g = new THREE.Group(), sc = [];
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff6dc' : '#fecd33'; x.fillRect(i * 32, 0, 32, 64); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    g.add(new THREE.Mesh(lathe([[0, 0], [0.5, 0], [0.7, 0.95], [0.74, 0.98], [0.7, 0.94]]), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, side: THREE.DoubleSide })));
    [[F('pistacchio'), -0.28, 1.12, 0.05, 0.62], [F('fragola'), 0.3, 1.12, 0.05, 0.62], [F('fior-di-latte'), 0, 1.5, -0.1, 0.6]].forEach(a => { const s = scoopAt(...a); sc.push(s); g.add(s.group); });
    const spoon = new THREE.Group(); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.03), std('#e8c48a')); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), std('#e8c48a')); bowl.scale.set(1, 1.4, 0.3); bowl.position.y = 0.75;
    spoon.add(sh, bowl); spoon.position.set(0.5, 1.5, 0.15); spoon.rotation.z = -0.4; g.add(spoon);
    return { g, sc };
  },
  cono() {
    const g = new THREE.Group(), sc = []; const cone = makeCone(); cone.position.y = 2.5; g.add(cone);
    [[F('cioccolato'), 0, 2.95, 0, 0.98], [F('limone'), 0, 3.85, 0, 0.9]].forEach(a => { const s = scoopAt(...a); sc.push(s); g.add(s.group); });
    return { g, sc };
  },
  vaschetta() {
    const g = new THREE.Group();
    const lab = textTexture('GELATO', { w: 512, h: 256, bg: '#ffffff', fg: '#8f1d2c', font: 'italic 700 110px Georgia, serif', sub: 'Passione di Gelato', subFont: '500 34px system-ui, sans-serif' });
    lab.wrapS = THREE.RepeatWrapping;
    const body = new THREE.Mesh(lathe([[0, 0], [0.66, 0], [0.8, 1.15], [0.84, 1.2]], 64), new THREE.MeshStandardMaterial({ map: lab, roughness: 0.4, side: THREE.DoubleSide })); g.add(body);
    const fill = new THREE.Mesh(new THREE.SphereGeometry(0.8, 40, 20, 0, 6.283, 0, 1.4), new THREE.MeshPhysicalMaterial({ map: gelatoTexture(F('pistacchio')), roughness: 0.5, clearcoat: 0.3 })); fill.scale.y = 0.3; fill.position.y = 1.1; g.add(fill);
    const lid = new THREE.Mesh(lathe([[0, 0.1], [0.86, 0.1], [0.88, 0.0], [0.9, -0.08], [0.82, -0.08], [0.82, 0.02], [0, 0.02]], 64), std('#ffffff', { roughness: 0.3, side: THREE.DoubleSide }));
    lid.position.set(0.4, 1.55, 0.7); lid.rotation.set(-0.5, 0.3, 0.45); g.add(lid);
    const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.03), std('#e8c48a')); spoon.position.set(-0.25, 1.65, 0.1); spoon.rotation.z = 0.35; g.add(spoon);
    return { g, sc: [] };
  },
  stecco() {
    const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#ff9ec0'; x.fillRect(0, 0, 256, 512);
    x.fillStyle = '#4a2416'; x.beginPath(); x.moveTo(0, 0); x.lineTo(256, 0); x.lineTo(256, 250);
    for (let i = 8; i >= 0; i--) { x.quadraticCurveTo(256 - i * 32 - 16, 250 + (i % 2 ? 110 : 40), 256 - i * 32 - 32, 250 + (i % 3 === 0 ? 70 : 20)); } x.lineTo(0, 0); x.fill();
    for (let i = 0; i < 70; i++) { x.fillStyle = ['#ffd23f', '#fff', '#3ec5ff', '#7ee081'][i % 4]; x.fillRect(Math.random() * 250, Math.random() * 230, 8, 3); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const bar = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.9, 0.38, 5, 0.16), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.6 })); bar.position.y = 1.85; g.add(bar);
    const stick = new THREE.Mesh(new RoundedBoxGeometry(0.2, 1.4, 0.06, 3, 0.03), std('#e6c288', { roughness: 0.8 })); stick.position.y = 0.45; g.add(stick);
    return { g, sc: [] };
  },
  brioche() {
    const g = new THREE.Group(), bun = std('#d9953f', { roughness: 0.55 });
    const bottom = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, 6.283, Math.PI / 2, Math.PI / 2), bun); bottom.scale.set(1.25, 0.5, 1.0); bottom.position.y = 0.5; g.add(bottom);
    const top = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, 6.283, 0, Math.PI / 2), bun); top.scale.set(1.25, 0.7, 1.0); top.position.y = 1.3; g.add(top);
    const tuppo = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), bun); tuppo.scale.y = 0.8; tuppo.position.y = 2.05; g.add(tuppo);
    const s = createScoop(F('nocciola'), { skirt: true }); s.group.position.set(0, 0.98, 0); s.group.scale.set(1.85, 0.62, 1.45); g.add(s.group);
    return { g, sc: [s] };
  },
  affogato() {
    const g = new THREE.Group();
    const glass = new THREE.Mesh(lathe([[0, 0], [0.45, 0], [0.55, 0.12], [0.8, 1.4], [0.84, 1.45], [0.78, 1.4], [0.5, 0.16], [0, 0.1]], 64), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, roughness: 0.02, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); g.add(glass);
    const liquid = new THREE.Mesh(lathe([[0, 0.14], [0.5, 0.16], [0.72, 0.95], [0, 0.95]], 48), std('#3a1f12', { roughness: 0.15, metalness: 0.2 })); g.add(liquid);
    const sc = scoopAt(F('fior-di-latte'), 0, 1.2, 0, 0.82); g.add(sc.group);
    const wafer = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.5, 0.06), std('#e1b672')); wafer.position.set(0.55, 1.6, 0.05); wafer.rotation.z = -0.35; g.add(wafer);
    return { g, sc: [sc] };
  },
};

function normalize(model) {
  const box = new THREE.Box3().setFromObject(model.g), size = box.getSize(new THREE.Vector3()), k = 2.5 / size.y;
  const wrap = new THREE.Group(); model.g.position.y -= box.min.y; wrap.add(model.g); wrap.scale.setScalar(k); return wrap;
}
export function buildFormat(id) { const m = BUILDERS[id](); const wrap = normalize(m); return { obj: wrap, sc: m.sc }; }

/** Scene 3 — the formats carousel. Scroll position picks the item; the whole stage re-colors. */
export function createFormats(ctx) {
  const group = new THREE.Group(), ring = new THREE.Group(); group.add(ring);
  const N = FORMATS.length, step = (Math.PI * 2) / N, R = 4.6, items = [];
  FORMATS.forEach((fm, i) => {
    const holder = new THREE.Group(), b = buildFormat(fm.id); holder.add(b.obj);
    holder.position.set(Math.sin(i * step) * R, 0, Math.cos(i * step) * R); ring.add(holder);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.12 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.01; holder.add(shadow);
    items.push({ holder, b, s: 0.7, spin: Math.random() * 6 });
  });
  const sc2 = document.createElement('canvas'); sc2.width = sc2.height = 512; const sg = sc2.getContext('2d'); sg.fillStyle = '#fff'; sg.fillRect(0, 0, 512, 512); sg.strokeStyle = 'rgba(0,0,0,.07)'; sg.lineWidth = 10; for (let r = 40; r < 256; r += 36) { sg.beginPath(); sg.arc(256, 256, r, 0, 7); sg.stroke(); } const stageTex = new THREE.CanvasTexture(sc2); const stageMat = new THREE.MeshStandardMaterial({ color: '#fff7e8', roughness: 0.4, map: stageTex }); const stage = new THREE.Mesh(new THREE.CylinderGeometry(R + 2.0, R + 2.2, 0.4, 96), stageMat); stage.position.y = -0.22; group.add(stage);
  const keyL = new THREE.DirectionalLight('#fff', 2.0); keyL.position.set(3, 8, 8); group.add(keyL);
  const bg = new THREE.Color(FORMATS[0].accent); let sel = 0, ringA = 0;
  const api = {
    group, anchor: new THREE.Vector3(0, 0, -158), bg, sel: 0, onSelect: null,
    camAt(f, fit, out) { const sx = fit > 1 ? 0 : -2.2; out.pos.set(sx, 2.6, (R + 6.6) * fit); out.look.set(sx, 1.1, R * 0.6); out.fov = 38; },
    update({ dt, t, f, active }) {
      const idx = clamp(Math.floor(f * N), 0, N - 1);
      if (idx !== sel) { sel = idx; api.sel = idx; api.onSelect?.(idx); sfx.tick(); items[idx].b.sc.forEach(s => s.kick(6)); }
      // shortest-path ring rotation
      const targetA = -sel * step; ringA += (targetA - ringA) * (1 - Math.pow(0.004, dt)); ring.rotation.y = ringA;
      bg.lerp(new THREE.Color(FORMATS[sel].accent), 1 - Math.pow(0.03, dt)); stageMat.color.copy(bg).lerp(new THREE.Color('#ffffff'), 0.55);
      items.forEach((it, i) => {
        const on = i === sel, want = on ? 1.1 : 0.55; it.s += (want - it.s) * (1 - Math.pow(0.002, dt));
        it.holder.scale.setScalar(it.s); it.spin += dt * (on ? 0.9 : 0.2);
        it.holder.children[0].rotation.y = it.spin - ring.rotation.y * 0 + (on ? Math.sin(t) * 0.2 : 0);
        it.holder.children[0].position.y = on ? 0.12 + Math.sin(t * 1.6) * 0.1 : 0;
        it.b.sc.forEach(s => s.update(dt));
      });
      if (active) ctx.setCursor?.(null);
    },
    pick(i) { return i; },
  };
  return api;
}
