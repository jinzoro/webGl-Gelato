import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const uTime = { value: 0 };
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- textures ---------- */
const gCache = {};
export function gelatoTexture(f) {
  if (gCache[f.id]) return gCache[f.id];
  const [c, g] = canvas(512, 256);
  g.fillStyle = f.color; g.fillRect(0, 0, 512, 256);
  g.globalAlpha = 0.07;
  for (let i = 0; i < 500; i++) { g.fillStyle = Math.random() > 0.5 ? '#fff' : '#000'; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 14, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = f.fleck;
  const strac = f.id === 'stracciatella';
  for (let i = 0; i < (strac ? 170 : 90); i++) {
    g.save(); g.translate(Math.random() * 512, Math.random() * 256); g.rotate(Math.random() * 6);
    const w = strac ? 6 + Math.random() * 16 : 3 + Math.random() * 5; g.fillRect(0, 0, w, strac ? 3 : w); g.restore();
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (gCache[f.id] = t);
}
let _mottle;
export function mottleTexture() {
  if (_mottle) return _mottle;
  const [c, g] = canvas(256, 128); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.globalAlpha = 0.08;
  for (let i = 0; i < 300; i++) { g.fillStyle = Math.random() > 0.5 ? '#fff' : '#000'; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 128, 2 + Math.random() * 9, 0, 7); g.fill(); }
  return (_mottle = tex(c));
}
export function waffleTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#e0a45a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a8692b'; g.lineWidth = 9;
  for (let i = -256; i < 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i, 256); g.lineTo(i + 256, 0); g.stroke(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3); return t;
}
export function textTexture(text, { w = 512, h = 160, bg = '#fffaf0', fg = '#2b1a1f', font = '700 64px Georgia, serif', sub, subFont = '500 28px system-ui, sans-serif' } = {}) {
  const [c, g] = canvas(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, sub ? h * 0.42 : h / 2);
  if (sub) { g.font = subFont; g.globalAlpha = 0.6; g.fillText(sub, w / 2, h * 0.8); }
  return tex(c);
}
export function glowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const [c, g] = canvas(128, 128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return tex(c);
}

/* ---------- scoop geometry ---------- */
function noise3(x, y, z) { return Math.sin(x * 5.1 + y * 3.7) * Math.cos(y * 6.3 - z * 4.1) * 0.5 + Math.sin(z * 9.7 + x * 7.3) * 0.25 + Math.sin(x * 15 + y * 13 + z * 11) * 0.12; }
function makeScoopGeo() {
  let geo = new THREE.IcosahedronGeometry(0.62, 6); geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
  geo = mergeVertices(geo, 1e-4);
  const p = geo.attributes.position, v = new THREE.Vector3(), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    v.addScaledVector(n, noise3(n.x, n.y, n.z) * 0.035); v.y *= 0.92; p.setXYZ(i, v.x, v.y, v.z);
  }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); uv[i * 2] = Math.atan2(v.z, v.x) / (Math.PI * 2) + 0.5; uv[i * 2 + 1] = Math.asin(v.y) / Math.PI + 0.5; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.computeVertexNormals(); return geo;
}
function makeSkirtGeo() {
  const pts = [[0.5, 0.0], [0.66, -0.07], [0.74, -0.16], [0.72, -0.26], [0.58, -0.32]].map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(pts, 64), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.045 * Math.sin(a * 13) + 0.025 * Math.sin(a * 29 + 1); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  geo.computeVertexNormals(); return geo;
}
export const scoopGeo = makeScoopGeo(), skirtGeo = makeSkirtGeo();

/** A jelly scoop: wobble shader + squash/stretch springs. */
export function createScoop(flavor, { skirt = true } = {}) {
  const u = { uWob: { value: 0 } };
  const mat = new THREE.MeshPhysicalMaterial({ map: gelatoTexture(flavor), roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.6 });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uTime });
    sh.vertexShader = 'uniform float uWob,uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = position + normal * sin(position.y*11.0 + uTime*17.0) * uWob * 0.024;');
  };
  const group = new THREE.Group(), pop = new THREE.Group();
  const mesh = new THREE.Mesh(scoopGeo, mat); pop.add(mesh);
  let sk = null; if (skirt) { sk = new THREE.Mesh(skirtGeo, mat); sk.position.y = -0.22; pop.add(sk); }
  group.add(pop); group.rotation.y = Math.random() * 6;
  const s = { group, mesh, mat, flavor, wob: 0, pop: 0, popV: 0,
    kick(k = 6) { s.popV = k; s.wob = 1; },
    set(f) { s.flavor = f; mat.map = gelatoTexture(f); mat.needsUpdate = true; s.kick(7); },
    update(dt) {
      s.popV += (0 - s.pop) * 140 * dt; s.popV *= 0.9; s.pop += s.popV * dt; s.wob *= Math.pow(0.15, dt);
      u.uWob.value = s.wob; const q = s.pop * 0.12; pop.scale.set(1 + q, 1 - q, 1 + q);
    } };
  return s;
}

/** Shared waffle cone mesh group (rim at y=0, tip at y=-2.5 before scaling). */
export function makeCone() {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.64, 2.5, 48, 1, true), new THREE.MeshStandardMaterial({ map: waffleTexture(), roughness: 0.75, side: THREE.DoubleSide }));
  cone.rotation.x = Math.PI; cone.position.y = -1.25;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 16, 64), new THREE.MeshStandardMaterial({ color: '#c98a45', roughness: 0.7 }));
  rim.rotation.x = Math.PI / 2; g.add(cone, rim); return g;
}
