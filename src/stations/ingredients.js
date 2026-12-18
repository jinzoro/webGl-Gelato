import * as THREE from 'three';
import { lerp, clamp } from '../materials.js';

export const INGREDIENTS = [
  { word: 'Pistacchio', line: 'Green, nutty, unmistakable.' },
  { word: 'Nocciola',   line: 'Toasted until it smells like a hug.' },
  { word: 'Limone',     line: 'Sunshine with a sharp edge.' },
  { word: 'Fragola',    line: 'Ripe, red and ridiculously juicy.' },
  { word: 'Caffè',      line: 'The espresso that wakes up the cream.' },
];

function cv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const lathe = (fn, n = 28) => new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return new THREE.Vector2(Math.max(0.0001, fn(t)[0]), fn(t)[1]); }), 28);

/** Scene 4 — an ingredient storm. The camera flies straight through it, one ingredient at a time. */
export function createIngredients(ctx) {
  const group = new THREE.Group();
  const kinds = [
    { geo: new THREE.SphereGeometry(0.5, 20, 16), mat: new THREE.MeshStandardMaterial({ color: '#a8c96d', roughness: 0.55 }), sc: [0.7, 1, 0.7], n: 46 },                                   // pistachio
    { geo: new THREE.SphereGeometry(0.5, 20, 16), mat: new THREE.MeshStandardMaterial({ color: '#a8672f', roughness: 0.5 }), sc: [0.9, 1, 0.9], n: 42 },                                    // hazelnut
    { geo: lathe(t => [0.5 * Math.pow(Math.sin(Math.PI * t), 0.8), (t - 0.5) * 1.5]), mat: new THREE.MeshStandardMaterial({ color: '#ffd92e', roughness: 0.5 }), sc: [1, 1, 1], n: 34 },     // lemon
    { geo: lathe(t => [0.55 * Math.pow(1 - t, 0.55), (0.5 - t) * 1.1]), mat: new THREE.MeshStandardMaterial({ map: cv(128, 128, (g, w, h) => { g.fillStyle = '#e0173e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe28a'; for (let i = 0; i < 70; i++) g.fillRect(Math.random() * w, Math.random() * h, 3, 5); }), roughness: 0.35 }), sc: [1, 1, 1], n: 38 }, // strawberry
    { geo: new THREE.SphereGeometry(0.5, 20, 16), mat: new THREE.MeshStandardMaterial({ map: cv(128, 128, (g, w, h) => { g.fillStyle = '#3b2314'; g.fillRect(0, 0, w, h); g.strokeStyle = '#150a05'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, h / 2); g.bezierCurveTo(w / 3, h / 2 - 22, w * 2 / 3, h / 2 + 22, w, h / 2); g.stroke(); }), roughness: 0.4 }), sc: [0.8, 0.55, 1.2], n: 38 }, // coffee bean
  ];
  const meshes = [], d = new THREE.Object3D();
  kinds.forEach((k, ki) => {
    const im = new THREE.InstancedMesh(k.geo, k.mat, k.n), data = [];
    for (let i = 0; i < k.n; i++) {
      const a = Math.random() * 6.283, r = 3.4 + Math.random() * 7, z = (Math.random() - 0.5) * 34;
      data.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.65, z, s: 0.5 + Math.random() * 0.7, rx: Math.random() * 6, ry: Math.random() * 6, w: (Math.random() - 0.5) * 1.4 });
    }
    im.frustumCulled = false; group.add(im); meshes.push({ im, data, k, pulse: 0 });
  });
  let idxWord = -1;
  const api = {
    group, anchor: new THREE.Vector3(0, 0, -208), bg: new THREE.Color('#d4eed6'), index: 0, onWord: null,
    camAt(f, fit, out) { const e = f; out.pos.set(Math.sin(f * 5) * 1.3, Math.cos(f * 4) * 0.6 + 0.3, lerp(15, -9, e) * (fit > 1 ? 1 : 1)); out.look.set(Math.sin(f * 5 + 0.6) * 1.2, 0, out.pos.z - 10); out.fov = 52; },
    update({ dt, t, f }) {
      const word = clamp(Math.floor(f * INGREDIENTS.length), 0, INGREDIENTS.length - 1);
      if (word !== idxWord) { idxWord = word; api.onWord?.(word); }
      meshes.forEach((m, ki) => {
        m.pulse += ((ki === word ? 1 : 0) - m.pulse) * (1 - Math.pow(0.01, dt));
        m.data.forEach((o, i) => {
          o.rx += dt * o.w; o.ry += dt * o.w * 0.7; const s = o.s * (1 + m.pulse * 0.45);
          d.position.set(o.x + Math.sin(t * 0.3 + i) * 0.3 + ctx.input.x * 0.6, o.y + Math.cos(t * 0.35 + i) * 0.3 + ctx.input.y * 0.4, o.z);
          d.rotation.set(o.rx, o.ry, 0); d.scale.set(m.k.sc[0] * s, m.k.sc[1] * s, m.k.sc[2] * s); d.updateMatrix(); m.im.setMatrixAt(i, d.matrix);
        });
        m.im.instanceMatrix.needsUpdate = true;
      });
    },
  };
  return api;
}
