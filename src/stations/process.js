import * as THREE from 'three';
import { FLAVORS, PROCESS, FRUITS, ORCHARD } from '../config.js';
import { glowTexture, gelatoTexture, uTime, lerp, clamp, smooth, createScoop, makeCone } from '../materials.js';

const FRAG = /* glsl */`
uniform float uTime, uStir, uSwirl, uHover; uniform vec2 uMouse; uniform vec3 uA, uB, uC; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<5;i++){ v += a*noise(p); p = p*2.02 + 11.7; a *= 0.5; } return v; }
float field(vec2 p){
  float r = length(p);
  float ang = uStir + uSwirl*(1.35-r)*(1.35-r)*1.1 + uTime*0.18*(1.3-r);
  float dm = length(p - uMouse); ang += exp(-dm*dm*7.0) * 2.2 * uHover;
  float c = cos(ang), s = sin(ang); vec2 q = mat2(c,-s,s,c) * p;
  vec2 w = q*1.9; w += 0.65*vec2(fbm(w + uTime*0.08), fbm(w + 7.3 - uTime*0.1));
  return fbm(w*1.25 + vec2(0.0, uTime*0.04));
}
void main(){
  vec2 p = (vUv - 0.5) * 2.0; float r = length(p); if (r > 1.0) discard;
  float v = field(p), e = 0.012;
  float h = field(p + vec2(e, 0.0)) - v, h2 = field(p + vec2(0.0, e)) - v;
  vec3 col = mix(uA, uB, smoothstep(0.35, 0.65, v));
  col = mix(col, uC, smoothstep(0.55, 0.85, field(p*1.7 + 3.0)) * 0.85);
  float light = clamp(0.5 + (h + h2) * 22.0, 0.0, 1.0);
  col *= 0.78 + 0.5 * light; col += pow(light, 6.0) * 0.12;
  col *= 0.8 + 0.2 * smoothstep(1.0, 0.55, r);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';



const S = 22, GY = -2.8; // spacing between stages, ground height
const rnd = Math.random, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const Phy = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, ...o });
const cv = (w, h, fn, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const lathe = (fn, n = 40, seg = 40) => new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const [x, y] = fn(i / n); return new THREE.Vector2(Math.max(0.0001, x), y); }), seg);
const easeOut = x => 1 - Math.pow(1 - x, 3);

/* ---------- procedural textures ---------- */
const peelBump = cv(256, 256, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1200; i++) { const x = rnd() * w, y = rnd() * h, r = 1 + rnd() * 2.6, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#202020'); gr.addColorStop(1, '#8a8a8a'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, false);
const berryDraw = (bump) => (g, w, h) => { if (bump) { g.fillStyle = '#a0a0a0'; g.fillRect(0, 0, w, h); } else { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c20f34'); gr.addColorStop(1, '#f2314f'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  for (let y = 0; y < 18; y++) for (let x = 0; x < 16; x++) { const px = (x + (y % 2) * 0.5) * w / 16, py = (y + 0.5) * h / 18; if (bump) { g.fillStyle = '#303030'; g.beginPath(); g.ellipse(px, py, 4.5, 6, 0, 0, 7); g.fill(); } else { g.fillStyle = '#a00b26'; g.beginPath(); g.ellipse(px, py + 1, 5.5, 7, 0, 0, 7); g.fill(); g.fillStyle = '#ffe9a6'; g.beginPath(); g.ellipse(px, py, 2, 3.4, 0, 0, 7); g.fill(); } } };
const berryMap = cv(256, 256, berryDraw(false)), berryBump = cv(256, 256, berryDraw(true), false);
const leafTex = cv(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2f7a34'); gr.addColorStop(0.5, '#62b24c'); gr.addColorStop(1, '#2f7a34'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#d6efa6'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.lineWidth = 1.3; g.globalAlpha = 0.5; for (let i = 1; i < 11; i++) { const y = i * h / 11; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w * 0.96, y - h * 0.08); g.moveTo(w / 2, y); g.lineTo(w * 0.04, y - h * 0.08); g.stroke(); } });
const weave = bump => cv(256, 128, (g, w, h) => { g.fillStyle = bump ? '#555' : '#7c4f22'; g.fillRect(0, 0, w, h); const bw = 32, bh = 16; for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const x = c * bw + (r % 2) * bw / 2, y = r * bh, gr = g.createLinearGradient(0, y, 0, y + bh); if (bump) { gr.addColorStop(0, '#444'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, '#444'); } else { gr.addColorStop(0, '#9a6a34'); gr.addColorStop(0.5, '#d9a95e'); gr.addColorStop(1, '#8a5a2a'); } g.fillStyle = gr; g.beginPath(); g.roundRect(x + 2, y + 1.5, bw - 4, bh - 3, 6); g.fill(); } }, !bump);
const sliceTex = kind => cv(256, 256, (g) => { g.translate(128, 128);
  if (kind === 'lemon') { g.fillStyle = '#f0c20a'; g.beginPath(); g.arc(0, 0, 124, 0, 7); g.fill(); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(0, 0, 114, 0, 7); g.fill(); for (let i = 0; i < 9; i++) { g.save(); g.rotate(i * 0.698); g.fillStyle = '#ffe14d'; g.beginPath(); g.moveTo(8, -3); g.bezierCurveTo(60, -52, 100, -34, 104, 0); g.bezierCurveTo(100, 34, 60, 52, 8, 3); g.fill(); g.strokeStyle = '#fff0a0'; g.globalAlpha = 0.6; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(20 + k * 14, 0); g.lineTo(34 + k * 14, (k % 2 ? 8 : -8)); g.stroke(); } g.restore(); } }
  else { g.fillStyle = '#c0102f'; g.beginPath(); g.ellipse(0, 4, 112, 122, 0, 0, 7); g.fill(); g.fillStyle = '#f0405a'; g.beginPath(); g.ellipse(0, 4, 100, 110, 0, 0, 7); g.fill(); g.fillStyle = '#ffd9df'; g.beginPath(); g.ellipse(0, 6, 34, 52, 0, 0, 7); g.fill(); g.strokeStyle = '#ffb4c0'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.save(); g.rotate(i * 0.45); g.beginPath(); g.moveTo(34, 0); g.lineTo(88, 0); g.stroke(); g.restore(); } } });
const badgeTex = cv(256, 256, (g) => { g.fillStyle = '#3f8f5a'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.arc(128, 128, 106, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 50); g.bezierCurveTo(178, 74, 178, 130, 128, 150); g.bezierCurveTo(78, 130, 78, 74, 128, 50); g.fill(); g.strokeStyle = '#3f8f5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 64); g.lineTo(128, 142); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 56px system-ui, sans-serif'; g.fillText('BIO', 128, 214); });
const rayTex = cv(64, 256, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,244,190,.9)'); v.addColorStop(1, 'rgba(255,244,190,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const hz = g.createLinearGradient(0, 0, w, 0); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.5, 'rgba(0,0,0,1)'); hz.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hz; g.fillRect(0, 0, w, h); });
const swirlBump = cv(256, 256, (g, w, h) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, h); g.lineWidth = 7; for (let i = 0; i < 14; i++) { g.strokeStyle = i % 2 ? '#ddd' : '#333'; g.beginPath(); for (let a = 0; a < 6.3; a += 0.15) { const r = 14 + i * 8 + Math.sin(a * 3 + i) * 5; g.lineTo(128 + Math.cos(a + i * 0.3) * r, 128 + Math.sin(a + i * 0.3) * r); } g.stroke(); } }, false);

/* ---------- reusable models ---------- */
const LEMON_GEO = lathe(t => [0.5 * Math.pow(Math.sin(Math.PI * t), 0.72) * (1 + 0.05 * Math.sin(t * 12)), (t - 0.5) * 1.45], 40), BERRY_GEO = lathe(t => [0.56 * Math.pow(1 - t, 0.5) * (1 + 0.05 * Math.sin(t * 9)), (0.5 - t) * 1.15], 36);
const LEMON_MAT = Phy('#ffd21c', { roughness: 0.42, bumpMap: peelBump, bumpScale: 2.2, clearcoat: 0.35, clearcoatRoughness: 0.4 }), BERRY_MAT = Phy('#ffffff', { map: berryMap, bumpMap: berryBump, bumpScale: 2.5, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.25 });
const CALYX = Std('#3f9b46', { roughness: 0.7 });
function lemon(s = 1) { const g = new THREE.Group(), m = new THREE.Mesh(LEMON_GEO, LEMON_MAT); g.add(m); const nip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), LEMON_MAT); nip.position.y = 0.73; g.add(nip); g.scale.setScalar(s); g.userData.kind = 'lemon'; return g; }
function berry(s = 1) { const g = new THREE.Group(); g.add(new THREE.Mesh(BERRY_GEO, BERRY_MAT));
  for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 6), CALYX); c.scale.z = 0.35; const a = (i / 7) * 6.283; c.position.set(Math.cos(a) * 0.24, 0.6, Math.sin(a) * 0.24); c.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); g.add(c); }
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 8), CALYX); st.position.y = 0.72; g.add(st); g.scale.setScalar(s); g.userData.kind = 'strawberry'; return g; }
const leafGeo = (() => { const g = new THREE.PlaneGeometry(1, 1, 4, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), a = p.getY(i) + 0.5, w = 0.18 + 0.82 * Math.sin(Math.PI * Math.pow(a, 0.8)); p.setXYZ(i, x * 0.95 * w, a * 1.8, x * x * 0.8 + a * a * 0.4); } g.computeVertexNormals(); return g; })();
const LEAF_MAT = Std('#ffffff', { map: leafTex, roughness: 0.5, side: THREE.DoubleSide });
const leaf = (s = 1) => { const m = new THREE.Mesh(leafGeo, LEAF_MAT); m.scale.setScalar(s); return m; };

/* ---- more fruit: each builder returns a Group at ~1 unit size with userData.kind; `h` is the half height used for hanging ---- */
const gradTex = stops => cv(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const MAT = (map, o = {}) => Phy('#ffffff', { map, roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.35, ...o });
const STEM = Std('#6b4a2a', { roughness: 0.8 });
const mesh = (geo, mat, y = 0, sc = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.scale.set(...sc); return m; };
const stemOn = (g, y, len = 0.28) => { const s = mesh(new THREE.CylinderGeometry(0.03, 0.045, len, 8), STEM, y + len / 2 - 0.04); s.rotation.z = 0.2; g.add(s); const lf = leaf(0.35); lf.position.set(0.04, y + len * 0.5, 0); lf.rotation.set(0.4, 0, -1.2); g.add(lf); };
const wrap = (kind, s, body, h) => { const g = new THREE.Group(); body(g); g.scale.setScalar(s); g.userData.kind = kind; g.userData.h = h; return g; };
const SPH = new THREE.SphereGeometry(0.5, 40, 28);
const orangeMat = Phy('#ff9a1f', { roughness: 0.5, bumpMap: peelBump, bumpScale: 2.8, clearcoat: 0.25 });
const mangoGeo = lathe(t => [0.46 * Math.pow(Math.sin(Math.PI * t), 0.7) * (1.18 - 0.3 * t), (t - 0.5) * 1.5], 40);
const pearGeo = lathe(t => [(0.2 + 0.34 * Math.pow(1 - t, 1.3)) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.02 + t * 0.98)), 0.55), (t - 0.5) * 1.45], 44);
const figGeo = lathe(t => [0.46 * Math.pow(Math.sin(Math.PI * (0.1 + 0.8 * t)), 0.95) * (1 - 0.55 * t * t), (t - 0.5) * 1.2], 40);
const BUILDERS = {
  lemon: s => lemon(s), strawberry: s => berry(s),
  orange: s => wrap('orange', s, g => { g.add(mesh(SPH, orangeMat, 0, [1.08, 1, 1.08])); const n = mesh(new THREE.SphereGeometry(0.07, 10, 8), STEM, 0.5); g.add(n); stemOn(g, 0.5, 0.18); }, 0.55),
  mango: s => wrap('mango', s, g => { const m = mesh(mangoGeo, MAT(gradTex([[0, '#e5472c'], [0.35, '#ffb52e'], [0.75, '#f2c230'], [1, '#9cc83a']]), { roughness: 0.38 })); m.rotation.z = 0.25; g.add(m); stemOn(g, 0.7, 0.2); }, 0.75),
  peach: s => wrap('peach', s, g => { g.add(mesh(SPH, MAT(gradTex([[0, '#ff7f66'], [0.6, '#ffb07a'], [1, '#ffd9a0']]), { roughness: 0.6, bumpMap: peelBump, bumpScale: 0.6 }), 0, [1.05, 0.98, 1.05])); stemOn(g, 0.48, 0.2); }, 0.52),
  apricot: s => wrap('apricot', s * 0.78, g => { g.add(mesh(SPH, MAT(gradTex([[0, '#ff9a3d'], [1, '#ffc15a']]), { roughness: 0.6 }), 0, [1, 0.95, 1])); stemOn(g, 0.46, 0.2); }, 0.5),
  pear: s => wrap('pear', s, g => { g.add(mesh(pearGeo, MAT(gradTex([[0, '#d4c43c'], [0.5, '#c8d44a'], [1, '#9fbf3a']]), { roughness: 0.5, bumpMap: peelBump, bumpScale: 0.5 }))); stemOn(g, 0.72, 0.3); }, 0.74),
  apple: s => wrap('apple', s, g => { g.add(mesh(SPH, MAT(gradTex([[0, '#a3141d'], [0.5, '#d8262f'], [1, '#e8503a']]), { roughness: 0.28, clearcoat: 0.8 }), 0, [1.08, 0.98, 1.08])); stemOn(g, 0.46, 0.25); }, 0.5),
  cherry: s => wrap('cherry', s * 0.7, g => { const m = Phy('#b3002d', { roughness: 0.15, clearcoat: 1 }); [[-0.28, 0], [0.28, 0.1]].forEach(([x, z], i) => { const c = mesh(SPH, m, 0, [0.62, 0.6, 0.62]); c.position.set(x, -0.1 - i * 0.06, z); g.add(c); const st = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 6), CALYX, 0.38); st.position.set(x * 0.5, 0.3, z * 0.5); st.rotation.z = -x * 0.9; g.add(st); }); }, 0.6),
  pomegranate: s => wrap('pomegranate', s, g => { g.add(mesh(SPH, Phy('#bf2230', { roughness: 0.35, clearcoat: 0.6, bumpMap: peelBump, bumpScale: 0.8 }), 0, [1.02, 0.98, 1.02])); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, c = mesh(new THREE.ConeGeometry(0.06, 0.2, 5), Phy('#9c1c28', { roughness: 0.5 }), 0.52); c.position.x = Math.cos(a) * 0.09; c.position.z = Math.sin(a) * 0.09; g.add(c); } stemOn(g, 0.5, 0.12); }, 0.5),
  dragonfruit: s => wrap('dragonfruit', s, g => { g.add(mesh(SPH, Phy('#e5128c', { roughness: 0.4, clearcoat: 0.4 }), 0, [0.9, 1.22, 0.9])); const GA = 2.399963; for (let i = 0; i < 34; i++) { const y = 1 - (i / 33) * 2, r = Math.sqrt(1 - y * y), a = i * GA, n = V(Math.cos(a) * r, y, Math.sin(a) * r), c = mesh(new THREE.ConeGeometry(0.07, 0.3, 5), Std(i % 3 ? '#7ac24a' : '#5aa83a', { roughness: 0.6 })); c.position.set(n.x * 0.46, n.y * 0.6, n.z * 0.46); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(n.x * 0.9, n.y * 0.8 + 0.25, n.z * 0.9).normalize()); c.rotateX(0.5); g.add(c); } }, 0.65),
  pricklypear: s => wrap('pricklypear', s, g => { g.add(mesh(SPH, MAT(gradTex([[0, '#8fb34a'], [0.6, '#b4b84a'], [1, '#d44a60']]), { roughness: 0.55, bumpMap: peelBump, bumpScale: 1.4 }), 0, [0.78, 1.22, 0.78])); const crown = mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), STEM, 0.6); crown.rotation.x = Math.PI / 2; g.add(crown); }, 0.62),
  fig: s => wrap('fig', s, g => { const m = mesh(figGeo, MAT(gradTex([[0, '#3d1a47'], [0.55, '#6a2f66'], [1, '#8a4a70']]), { roughness: 0.5 })); m.rotation.x = Math.PI; g.add(m); stemOn(g, 0.62, 0.2); }, 0.62),
  pistachio: s => wrap('pistachio', s, g => { const shell = Phy('#c9d98a', { roughness: 0.5, bumpMap: peelBump, bumpScale: 0.8 }), tip = Phy('#e0788a', { roughness: 0.5 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.18 + (i % 3) * 0.08, y = -0.1 - (i % 4) * 0.18, nut = new THREE.Group(); nut.add(mesh(SPH, shell, 0, [0.5, 0.72, 0.5])); nut.add(mesh(new THREE.SphereGeometry(0.1, 10, 8), tip, -0.3)); nut.position.set(Math.cos(a) * r, y, Math.sin(a) * r); nut.rotation.set(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4); g.add(nut); const st = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 5), CALYX, 0.2); st.position.set(Math.cos(a) * r * 0.4, 0.15 + y * 0.2, Math.sin(a) * r * 0.4); g.add(st); } }, 0.5),
};
const makeFruit = (kind, s = 1) => (BUILDERS[kind] || BUILDERS.lemon)(s);
const GLASSDROP = Phy('#ffffff', { roughness: 0, transparent: true, opacity: 0.55, clearcoat: 1, envMapIntensity: 2.6 });
const sunMat = () => new THREE.SpriteMaterial({ map: glowTexture('rgba(255,240,170,1)', 'rgba(255,240,170,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });

/** Scene 2 — orchard to cup. Five cinematic stages, scrubbed by scroll: branch → basket → blend → churn → scooping. */
export function createProcess(ctx) {
  const group = new THREE.Group(), stages = [], hoverables = [], upd = [];
  const stage = i => { const g = new THREE.Group(); g.position.x = i * S; group.add(g); stages.push(g); return g; };
  const ground = (g, col, r = 11) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.6, 0.5, 80), Std(col, { roughness: 0.92 })); d.position.y = GY - 0.25; g.add(d); return d; };
  const steel = new THREE.MeshStandardMaterial({ color: '#e6ebee', metalness: 0.85, roughness: 0.28, side: THREE.DoubleSide });
  const hv = (o) => { hoverables.push(o); return o; };

  // lights (one shadow-casting key that follows the active stage)
  const key = new THREE.DirectionalLight('#fff1d6', 2.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); group.add(key, key.target);
  const rim = new THREE.DirectionalLight('#ffd7a0', 1.4); rim.position.set(0, 6, -12); group.add(rim, new THREE.HemisphereLight('#ffffff', '#cfe0b8', 0.8));

  /* ---------------- 1 · the orchard: a sunlit lemon branch ---------------- */
  const g1 = stage(0); ground(g1, '#7fbf5e', 14);
  const sunSpr = new THREE.Sprite(sunMat()); sunSpr.scale.setScalar(20); sunSpr.position.set(-7, 8, -12); g1.add(sunSpr);
  const rays = []; for (let k = 0; k < 6; k++) { const geo = new THREE.PlaneGeometry(2.6 + k * 0.4, 30); geo.translate(0, -15, 0); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.position.copy(sunSpr.position); m.rotation.z = 0.35 + k * 0.13; m.userData.b = m.rotation.z; g1.add(m); rays.push(m); }
  const bc = new THREE.CatmullRomCurve3([V(-14, 1.2, -1.5), V(-7, 2.8, -0.4), V(-1, 3.3, 0.5), V(5, 2.6, -0.5), V(14, 3.4, -1.5)]);
  const bark = Std('#6d4b2f', { roughness: 0.95, bumpMap: peelBump, bumpScale: 1.5 }); g1.add(new THREE.Mesh(new THREE.TubeGeometry(bc, 90, 0.24, 12), bark));
  const sway = [];
  for (let i = 0; i < 52; i++) { const t = 0.02 + (i / 52) * 0.96, p = bc.getPoint(t), side = i % 2 ? 1 : -1, d = V((rnd() - 0.5) * 0.9, -0.15 + rnd() * 0.7, side * (0.5 + rnd() * 0.9)).normalize(), piv = new THREE.Group(); piv.position.copy(p); piv.quaternion.setFromUnitVectors(V(0, 1, 0), d); piv.rotateY(rnd() * 6); piv.userData = { q: piv.quaternion.clone(), ph: rnd() * 6, k: 0.04 + rnd() * 0.05 };
    const l = leaf(0.8 + rnd() * 0.6); piv.add(l); g1.add(piv); sway.push(piv);
    if (i % 5 === 0) { const dr = new THREE.Mesh(new THREE.SphereGeometry(0.07 + rnd() * 0.03, 14, 10), GLASSDROP), a = 0.3 + rnd() * 0.5; dr.position.set((rnd() - 0.5) * 0.15, a * 1.8 * l.scale.y, a * a * 0.4 * l.scale.y + 0.05); dr.scale.y = 1.3; piv.add(dr); } }
  ORCHARD.forEach((kind, i) => { const t = 0.07 + (i / (ORCHARD.length - 1)) * 0.86 + (rnd() - 0.5) * 0.015, p = bc.getPoint(t), piv = new THREE.Group(); piv.position.copy(p); piv.position.z += (i % 2 ? 0.25 : -0.2); piv.userData = { ph: i * 1.7, rz: 1 };
    const f = hv(makeFruit(kind, 1.5 + rnd() * 0.35)), L = 0.45 + rnd() * 0.75, half = (f.userData.h || 0.55) * f.scale.x; const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, L, 8), CALYX); st.position.y = -L / 2; piv.add(st);
    f.position.set(0, -L - half * 0.92, 0); f.rotation.y = rnd() * 6; f.userData.base = f.scale.x; piv.add(f); const lf = leaf(1.0); lf.position.set(0, -0.05, 0.05); lf.rotation.set(2.3, 0.4, 0.2 + i); piv.add(lf); g1.add(piv); sway.push(piv); });
  { const piv = new THREE.Group(); piv.position.copy(bc.getPoint(0.5)); piv.userData = { ph: 0.4, rz: 1 }; const str = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 3.6, 6), Std('#d8c9a8')); str.position.y = -1.8; piv.add(str);
    const tag = new THREE.Mesh(new THREE.CircleGeometry(0.85, 48), new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.5, side: THREE.DoubleSide, transparent: true })); tag.position.set(0, -4.4, 0.4); piv.add(tag); g1.add(piv); sway.push(piv); }
  for (let k = 0; k < 2; k++) { const plant = new THREE.Group(); plant.position.set(5.5 + k * 3.2, GY, 1.6 - k * 0.6); g1.add(plant);
    const mound = new THREE.Mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, 6.283, 0, 1.3), Std('#5b3d26', { roughness: 1 })); mound.scale.y = 0.4; plant.add(mound);
    for (let j = 0; j < 8; j++) { const l = leaf(0.6 + rnd() * 0.3), a = (j / 8) * 6.283; l.position.set(Math.cos(a) * 0.3, 0.3, Math.sin(a) * 0.3); l.rotation.set(Math.sin(a) * 1.15 + 0.15, 0, -Math.cos(a) * 1.15); plant.add(l); }
    for (let j = 0; j < 3; j++) { const b = hv(berry(0.8)), a = j * 2.1 + k; b.position.set(Math.cos(a) * 0.95, 0.35, Math.sin(a) * 0.95); b.rotation.set(Math.PI + Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4); b.userData.base = 0.8; plant.add(b); } }
  const bokeh = []; for (let k = 0; k < 16; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,250,200,.55)', 'rgba(255,250,200,0)'), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(0.8 + rnd() * 2.2); sp.position.set((rnd() - 0.5) * 22, rnd() * 9 - 1, 3 + rnd() * 4); sp.userData = { y: sp.position.y, s: 0.1 + rnd() * 0.2, p: rnd() * 6 }; g1.add(sp); bokeh.push(sp); }
  upd[0] = (u, t, dt) => { sway.forEach(p => { const d = p.userData; if (d.q) { p.quaternion.copy(d.q).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.sin(t * 1.1 + d.ph) * d.k)); } else p.rotation.z = Math.sin(t * 1.2 + d.ph) * 0.05; }); rays.forEach((r, i) => { r.rotation.z = r.userData.b + Math.sin(t * 0.2 + i) * 0.04; r.material.opacity = 0.12 + 0.07 * Math.sin(t * 0.6 + i * 1.3); }); bokeh.forEach(b => { b.position.y = b.userData.y + Math.sin(t * b.userData.s + b.userData.p) * 0.8; b.position.x += dt * 0.15; if (b.position.x > 12) b.position.x = -12; }); };

  /* ---------------- 2 · the harvest: wicker basket filling with fruit ---------------- */
  const g2 = stage(1); ground(g2, '#d9bd7a');
  const wickMap = weave(false), wickBump = weave(true); wickMap.repeat.set(10, 2.2); wickBump.repeat.set(10, 2.2);
  const wickMat = Phy('#ffffff', { map: wickMap, bumpMap: wickBump, bumpScale: 3, roughness: 0.75, side: THREE.DoubleSide });
  const basket = new THREE.Group(); basket.position.y = GY; g2.add(basket);
  basket.add(new THREE.Mesh(lathe(t => { const pr = [[0, 0.05], [1.9, 0.05], [2.25, 0.4], [2.9, 1.7], [3.05, 2.35], [2.92, 2.35], [2.8, 1.8], [2.15, 0.55], [0, 0.3]]; const f = t * (pr.length - 1), i = Math.min(Math.floor(f), pr.length - 2), k = f - i; return [lerp(pr[i][0], pr[i + 1][0], k), lerp(pr[i][1], pr[i + 1][1], k)]; }, 64, 72), wickMat));
  const brim = new THREE.Mesh(new THREE.TorusGeometry(2.99, 0.13, 14, 72), Std('#b98443', { roughness: 0.7 })); brim.rotation.x = Math.PI / 2; brim.position.y = 2.35; basket.add(brim);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-3, 2.35, 0), V(-2.2, 4.4, 0), V(0, 5.2, 0), V(2.2, 4.4, 0), V(3, 2.35, 0)]), 40, 0.14, 10), Std('#b98443', { roughness: 0.7 })); basket.add(handle);
  const slots = []; [[0.75, 7, 1.8], [1.3, 7, 1.7], [1.85, 6, 1.5], [2.4, 5, 1.2], [2.95, 3, 0.7], [3.4, 1, 0.1]].forEach(([y, n, r], L) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + L * 0.7 + rnd() * 0.3; slots.push({ x: Math.cos(a) * r * (n === 1 ? 0 : 1), y, z: Math.sin(a) * r * (n === 1 ? 0 : 1) }); } });
  const fruitsB = slots.map((sl, k) => { const kind = k % 4 === 0 ? 'strawberry' : ORCHARD[(k * 3) % ORCHARD.length], f = hv(makeFruit(kind, 0.85 + rnd() * 0.15)); f.userData.base = f.scale.x; f.userData.t0 = 0.03 + (k / slots.length) * 0.82 + rnd() * 0.02; f.userData.sx = (rnd() - 0.5) * 6; f.userData.sz = (rnd() - 0.5) * 4; f.userData.rot = [rnd() * 6, rnd() * 6, rnd() * 6]; f.userData.tr = [rnd() * 6, rnd() * 6, rnd() * 6]; basket.add(f); return { f, sl }; });
  for (let k = 0; k < 6; k++) { const l = leaf(1.3), a = k * 1.1; l.position.set(Math.cos(a) * 4.4, GY + 0.05, Math.sin(a) * 4.4); l.rotation.set(1.45, 0, a); g2.add(l); }
  [[-5.2, 0.5], [5.6, 1.4], [-4, 3.3]].forEach(([x, z], k) => { const f = hv(makeFruit(['mango', 'orange', 'dragonfruit'][k], 1)); f.position.set(x, GY + 0.5, z); f.rotation.set(k * 1.3, k, 1.4); f.userData.base = f.scale.x; g2.add(f); });
  upd[1] = (u, t, dt) => { fruitsB.forEach(({ f, sl }) => { const d = f.userData, T = d.t0, dur = 0.12, e = clamp((u - T) / dur), b = (u - T - dur) / 0.07;
      f.visible = u > T - 0.002 || stages[1].userData.done; if (!f.visible) return; const fallY = 12;
      if (e < 1) { const q = e * e; f.position.set(lerp(sl.x + d.sx, sl.x, easeOut(e)), lerp(fallY, sl.y, q), lerp(sl.z + d.sz, sl.z, easeOut(e))); f.rotation.set(lerp(d.rot[0] + 5, d.tr[0], e), lerp(d.rot[1] + 4, d.tr[1], e), lerp(d.rot[2] + 5, d.tr[2], e)); f.scale.setScalar(d.base); }
      else { const dec = Math.exp(-Math.max(0, b) * 3.2); f.position.set(sl.x, sl.y + Math.abs(Math.sin(Math.max(0, b) * 6.2)) * 0.55 * dec, sl.z); f.rotation.set(d.tr[0], d.tr[1], d.tr[2]); const sq = 1 - 0.22 * Math.exp(-Math.max(0, b) * 9) * (b < 0.35 ? 1 : 0); f.scale.set(d.base * (2 - sq), d.base * sq, d.base * (2 - sq)); } }); basket.rotation.y = Math.sin(t * 0.3) * 0.05; };

  /* ---------------- 3 · the blend: glass jug, vortex of sliced fruit, milk ---------------- */
  const g3 = stage(2); ground(g3, '#eeaabb');
  const jug = new THREE.Group(); jug.position.y = GY; g3.add(jug);
  const glassMat = Phy('#eaf6f8', { transparent: true, opacity: 0.2, roughness: 0.02, envMapIntensity: 2.4, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const glassBody = new THREE.Mesh(lathe(t => { const pr = [[0, 0], [1.75, 0], [1.98, 0.2], [2.02, 4.5], [2.2, 4.75]], f = t * (pr.length - 1), i = Math.min(Math.floor(f), pr.length - 2), k = f - i; return [lerp(pr[i][0], pr[i + 1][0], k), lerp(pr[i][1], pr[i + 1][1], k)]; }, 40, 64), glassMat); glassBody.renderOrder = 4; jug.add(glassBody);
  const jugHandle = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.13, 12, 40, Math.PI), glassMat); jugHandle.position.set(2.0, 2.5, 0); jugHandle.rotation.z = -Math.PI / 2; jugHandle.renderOrder = 4; jug.add(jugHandle); const jr = new THREE.Mesh(new THREE.TorusGeometry(2.17, 0.07, 12, 72), Phy('#f4fafb', { roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.7 })); jr.rotation.x = Math.PI / 2; jr.position.y = 4.75; jug.add(jr);
  const liquidMat = Phy('#ffeede', { roughness: 0.25, clearcoat: 1 }), liquid = new THREE.Mesh(new THREE.CylinderGeometry(1.84, 1.74, 1, 48), liquidMat); jug.add(liquid);
  const uni3 = { uTime, uStir: { value: 0 }, uSwirl: { value: 1.4 }, uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) }, uA: { value: new THREE.Color('#fff1e0') }, uB: { value: new THREE.Color('#ffffff') }, uC: { value: new THREE.Color('#ffd0da') } };
  const surf = new THREE.Mesh(new THREE.CircleGeometry(1.84, 64), new THREE.ShaderMaterial({ uniforms: uni3, vertexShader: VERT, fragmentShader: FRAG })); surf.rotation.x = -Math.PI / 2; jug.add(surf);
  const pitcher = new THREE.Group(); pitcher.position.set(2.5, GY + 7.2, 0); g3.add(pitcher);
  const pitBody = new THREE.Mesh(lathe(t => [0.85 + 0.3 * t * t, t * 2.1], 20, 40), Phy('#fffaf0', { roughness: 0.2, clearcoat: 0.8, side: THREE.DoubleSide })); pitcher.add(pitBody);
  const pitHandle = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.09, 10, 28, Math.PI), pitBody.material); pitHandle.position.set(1.1, 1.0, 0); pitHandle.rotation.z = -Math.PI / 2; pitcher.add(pitHandle);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1, 14), Phy('#fffdf6', { roughness: 0.1, clearcoat: 1, emissive: '#fff6e0', emissiveIntensity: 0.25 })); g3.add(stream);
  const pieces = []; for (let k = 0; k < 15; k++) { const kind = k % 3 === 0 ? 'berry' : k % 3 === 1 ? 'lemon' : 'sberry', hole = kind === 'sberry';
    let m; if (hole) { m = berry(0.85); } else { m = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 40), [Phy(kind === 'lemon' ? '#f0c20a' : '#c0102f', { roughness: 0.4 }), Phy('#ffffff', { map: sliceTex(kind === 'lemon' ? 'lemon' : 'berry'), roughness: 0.3, clearcoat: 0.6 }), Phy('#ffffff', { map: sliceTex(kind === 'lemon' ? 'lemon' : 'berry'), roughness: 0.3, clearcoat: 0.6 })]); m.userData.kind = kind === 'lemon' ? 'lemon' : 'strawberry'; hv(m); }
    m.userData.base = m.scale.x; m.userData.te = 0.04 + k * 0.052; m.userData.a0 = k * 2.4; m.userData.tilt = rnd() * 3; m.userData.entered = false; g3.add(m); pieces.push(m); }
  const rings = Array.from({ length: 8 }, () => { const r = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.36, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.userData.life = 0; jug.add(r); return r; }); let ringI = 0;
  const DR = 46, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.08, 10, 8), Phy('#ffd6df', { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85 }), DR), dd = Array.from({ length: DR }, () => ({ p: V(0, -999, 0), v: V(), life: 0 })), dummy = new THREE.Object3D(); drops.frustumCulled = false; g3.add(drops); let dc = 0;
  const splash = (n, x, y) => { for (let i = 0; i < n; i++) { const d = dd[dc++ % DR]; d.p.set(x + (rnd() - 0.5) * 0.9, y, (rnd() - 0.5) * 0.9); d.v.set((rnd() - 0.5) * 2.6, 3 + rnd() * 3, (rnd() - 0.5) * 2.6); d.life = 1.3; } };
  const ripple = () => { const r = rings[ringI++ % rings.length]; r.userData.life = 1; };
  const PINK = new THREE.Color('#f27a95'), CREAM = new THREE.Color('#fff1e0'), tc = new THREE.Color();
  upd[2] = (u, t, dt, s) => {
    const level = lerp(1.2, 3.5, smooth(0.05, 0.92, u)), sy = GY + 0.2 + level; liquid.scale.y = level; liquid.position.y = 0.2 + level / 2; surf.position.y = 0.2 + level + 0.01; jug.rotation.y = 0;
    const mix = smooth(0.1, 0.9, u); tc.copy(CREAM).lerp(PINK, mix); liquidMat.color.copy(tc); uni3.uA.value.copy(tc); uni3.uB.value.copy(tc).lerp(new THREE.Color('#ffffff'), 0.55); uni3.uSwirl.value = 1.2 + u * 2.4;
    const pour = smooth(0.12, 0.26, u) * (1 - smooth(0.8, 0.92, u)), th = 0.95 * pour; pitcher.rotation.z = th;
    const rx = -0.9 * Math.cos(th) - 2.1 * Math.sin(th), ry = -0.9 * Math.sin(th) + 2.1 * Math.cos(th), sx = pitcher.position.x + rx, sy0 = pitcher.position.y + ry;
    stream.visible = pour > 0.55; const len = Math.max(0.1, sy0 - sy); stream.scale.set(1 + Math.sin(t * 14) * 0.12, len, 1 + Math.sin(t * 11) * 0.12); stream.position.set(sx, sy + len / 2, 0);
    if (stream.visible && (Math.floor(t * 12) !== Math.floor((t - dt) * 12))) { splash(1, sx, sy); if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) ripple(); }
    pieces.forEach((m, i) => { const d = m.userData, e = smooth(d.te, d.te + 0.32, u), ee = Math.pow(e, 1.25), a = d.a0 + ee * 11, r = lerp(4.4, 0.25, ee), y = lerp(GY + 9 + (i % 4) * 0.4, sy + 0.12, ee * ee * (3 - 2 * ee));
      m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); m.rotation.set(d.tilt + ee * 3, a * 0.5, d.tilt * 0.5 + ee * 4); const vis = e < 0.965 && u > 0.005; m.visible = vis;
      if (e >= 0.965 && !d.entered) { d.entered = true; if (s === 2) { splash(8, m.position.x, sy); ripple(); } } if (e < 0.6) d.entered = false; });
    rings.forEach(r => { if (r.userData.life > 0) { r.userData.life -= dt * 0.8; const q = 1 - r.userData.life; r.scale.setScalar(1 + q * 5); r.position.y = 0.2 + level + 0.03; r.material.opacity = r.userData.life * 0.5; } else r.material.opacity = 0; });
    dd.forEach((d, i) => { if (d.life > 0) { d.life -= dt; d.v.y -= 9 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < sy) d.life = 0; dummy.position.copy(d.p); dummy.scale.setScalar(Math.min(1, d.life * 3)); } else { dummy.position.set(0, -999, 0); dummy.scale.setScalar(1); } dummy.updateMatrix(); drops.setMatrixAt(i, dummy.matrix); }); drops.instanceMatrix.needsUpdate = true; };

  /* ---------------- 4 · the churn ---------------- */
  const g4 = stage(3); ground(g4, '#8ec9bb'); const churn = new THREE.Group(); churn.scale.setScalar(0.85); churn.position.y = -0.4; g4.add(churn);
  const prof = [[0, -1.9], [2.2, -1.9], [3.0, -1.6], [3.45, -0.8], [3.5, 0.2], [3.38, 0.24], [3.3, 0.0], [3.3, -0.6], [0, -0.6]].map(([x, y]) => new THREE.Vector2(x, y));
  churn.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 96), steel)); const rimT = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.09, 16, 96), steel); rimT.rotation.x = Math.PI / 2; rimT.position.y = 0.22; churn.add(rimT);
  const cbase = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.7, 64), Std('#17383e', { metalness: 0.5, roughness: 0.4 })); cbase.position.y = -2.25; churn.add(cbase);
  const uni = { uTime, uStir: { value: 0 }, uSwirl: { value: 1 }, uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) }, uA: { value: new THREE.Color('#f4d4dc') }, uB: { value: new THREE.Color('#fff1d8') }, uC: { value: new THREE.Color('#fff3e0') } };
  const disc = new THREE.Mesh(new THREE.CircleGeometry(3.25, 96), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG })); disc.rotation.x = -Math.PI / 2; disc.position.y = -0.12; churn.add(disc);
  const paddle = new THREE.Group(); const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 4.8, 16), steel); shaft.position.y = 2; paddle.add(shaft);
  for (let i = 0; i < 3; i++) { const arm = new THREE.Group(); arm.rotation.y = (i / 3) * Math.PI * 2; const bar = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.14), steel); bar.position.set(1.35, 0.15, 0); arm.add(bar); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.06), steel); blade.position.set(2.6, 0, 0); blade.rotation.y = 0.5; arm.add(blade); paddle.add(arm); }
  paddle.position.y = -0.05; churn.add(paddle); const gantry = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.8, 24), Std('#17383e', { metalness: 0.6, roughness: 0.4 })); gantry.position.y = 4.6; churn.add(gantry);
  const frost = []; for (let k = 0; k < 16; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,255,255,.55)', 'rgba(255,255,255,0)'), transparent: true, opacity: 0.4, depthWrite: false })); sp.scale.setScalar(4 + rnd() * 4); sp.userData = { a: rnd() * 6.28, r: 2 + rnd() * 4, y: rnd() * 4, s: 0.15 + rnd() * 0.25 }; g4.add(sp); frost.push(sp); }
  const glint = []; for (let k = 0; k < 24; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(0.25); sp.userData = { a: rnd() * 6.28, r: 1 + rnd() * 3, y: rnd() * 3, s: 0.2 + rnd() * 0.5 }; g4.add(sp); glint.push(sp); }
  upd[3] = (u, t, dt, s, h) => {
    let hov = false; if (s === 3 && h.active && ctx.input.over) { const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObject(disc, false)[0]; if (hit) { hov = true; uni.uMouse.value.set((hit.uv.x - 0.5) * 2, (hit.uv.y - 0.5) * 2); } }
    uni.uHover.value += ((hov ? 1 : 0) - uni.uHover.value) * 0.1; const sp = 0.8 + u * 2.8; uni.uSwirl.value = 0.8 + sp * 0.5; paddle.rotation.y -= dt * sp; uni.uStir.value -= dt * sp * 0.35;
    tc.set('#f6d9e0').lerp(new THREE.Color('#ea5a80'), smooth(0.05, 0.9, u)); uni.uA.value.lerp(tc, 0.08); uni.uC.value.lerp(tc.set('#fff3e0').lerp(new THREE.Color('#ffd0dc'), u), 0.08);
    churn.rotation.y = Math.sin(t * 0.3) * 0.15; churn.position.y = -0.4 + Math.sin(t * 2.4) * 0.012 * sp;
    frost.forEach(f => { const d = f.userData; d.y += dt * d.s; d.a += dt * 0.12; if (d.y > 5) d.y = 0; f.position.set(Math.cos(d.a) * d.r, GY + 0.6 + d.y, Math.sin(d.a) * d.r); f.material.opacity = 0.3 * Math.sin(Math.PI * d.y / 5); });
    glint.forEach(f => { const d = f.userData; d.a += dt * d.s; f.position.set(Math.cos(d.a) * d.r, 1 + d.y + Math.sin(t * 2 + d.a * 5) * 0.2, Math.sin(d.a) * d.r); f.material.opacity = 0.5 + 0.5 * Math.sin(t * 4 + d.a * 9); }); };

  /* ---------------- 5 · the display: scooping into a cone ---------------- */
  const g5 = stage(4); ground(g5, '#d9b57e', 13);
  const FL = [FLAVORS[0], FLAVORS[2], FLAVORS[4]], PX = [-6.2, -3.5, -0.8], pans = [];
  FL.forEach((f, k) => { const pan = new THREE.Group(); pan.position.set(PX[k], GY, 0); g5.add(pan);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.32, 0.75, 56), steel); tray.position.y = 0.375; pan.add(tray);
    const tx = gelatoTexture(f).clone(); tx.needsUpdate = true; tx.repeat.set(1.4, 1);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.42, 48, 24, 0, 6.283, 0, 0.7), Phy('#ffffff', { map: tx, bumpMap: swirlBump, bumpScale: 3.5, roughness: 0.5, clearcoat: 0.15 })); dome.scale.y = 0.5; dome.position.y = 0.62; pan.add(dome); pans.push({ pan, dome });
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.6 })); tag.position.set(0, 0.2, 1.4); tag.rotation.x = -0.15; pan.add(tag); });
  const cone = makeCone(); cone.scale.setScalar(1.25); cone.position.set(2.9, GY + 3.2, 0.4); g5.add(cone);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.8, 1.0, 24), steel); holder.position.set(2.9, GY + 0.5, 0.4); g5.add(holder);
  const sc3 = FL.map(f => { const sc = createScoop(f, { skirt: false }); sc.group.scale.setScalar(1.35); g5.add(sc.group); return sc; }), TOPY = [GY + 3.6, GY + 4.7, GY + 5.8];
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18), Phy('#b3002d', { roughness: 0.15, clearcoat: 1 })); g5.add(cherry);
  const tool = new THREE.Group(); { const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 16, 0, 6.283, 0, 1.6), steel); bowl.rotation.x = Math.PI; tool.add(bowl); const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.2, 12), Std('#2b1a1f', { roughness: 0.4 })); hnd.position.set(0, 1.7, 0.2); hnd.rotation.x = 0.2; tool.add(hnd); } g5.add(tool);
  const ball = createScoop(FL[0], { skirt: false }); ball.group.scale.setScalar(0.001); g5.add(ball.group);
  const twinkles = []; for (let k = 0; k < 40; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,225,140,1)', 'rgba(255,225,140,0)'), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(0.16); sp.userData = { x: -9 + rnd() * 18, y: GY + rnd() * 7, z: -3 + rnd() * 6, p: rnd() * 6 }; g5.add(sp); twinkles.push(sp); }
  const bez = (a, b, c, k) => V((1 - k) * (1 - k) * a.x + 2 * (1 - k) * k * b.x + k * k * c.x, (1 - k) * (1 - k) * a.y + 2 * (1 - k) * k * b.y + k * k * c.y, (1 - k) * (1 - k) * a.z + 2 * (1 - k) * k * b.z + k * k * c.z);
  let landed = [false, false, false], crowned = false;
  upd[4] = (u, t, dt, s) => {
    const stackP = k => V(2.9, TOPY[k], 0.4); const W = 0.2; let toolPos = V(-3, GY + 8, 2), carry = -1, carryScale = 0;
    for (let k = 0; k < 3; k++) { const a = 0.04 + k * 0.23, kk = (u - a) / W, sc = sc3[k]; // 0..1 across this scoop's cycle
      const dip = V(PX[k], GY + 1.45, 0.2), hover = V(PX[k], GY + 3.2, 0.8), over = V(2.9, TOPY[k] + 1.2, 0.6), land = stackP(k);
      let landedNow = false;
      if (kk <= 0) { sc.group.visible = false; }
      else if (kk < 0.32) { const q = kk / 0.32; toolPos = hover.clone().lerp(dip, smooth(0.2, 1, q)); if (q < 0.2) toolPos = V(lerp(PX[k] - 3, PX[k], smooth(0, 0.2, q)), hover.y + (1 - smooth(0, 0.2, q)) * 2, 0.8); carry = k; carryScale = smooth(0.55, 1, q); sc.group.visible = false; pans[k].dome.scale.y = lerp(0.5, 0.4, smooth(0.5, 1, q)); }
      else if (kk < 0.7) { const q = (kk - 0.32) / 0.38; toolPos = bez(dip, V((PX[k] + 2.9) / 2, GY + 6.5, 1.2), over, smooth(0, 1, q)); carry = k; carryScale = 1; sc.group.visible = false; pans[k].dome.scale.y = 0.4; }
      else { const q = (kk - 0.7) / 0.3; toolPos = over.clone().lerp(V(2.9 + 2, over.y + 3, 1.2), smooth(0.3, 1, Math.min(1, q))); sc.group.visible = true; pans[k].dome.scale.y = 0.4;
        const fall = clamp(q / 0.45), b = (q - 0.45) / 0.55, y = fall < 1 ? lerp(over.y, land.y, fall * fall) : land.y + Math.abs(Math.sin(Math.max(0, b) * 5.5)) * 0.5 * Math.exp(-Math.max(0, b) * 4);
        sc.group.position.set(land.x, y, land.z); const sq = fall >= 1 ? 1 - 0.18 * Math.exp(-Math.max(0, b) * 9) : 1; sc.group.scale.set(1.35 * (2 - sq), 1.35 * sq, 1.35 * (2 - sq)); if (fall >= 1 && !landed[k]) { landed[k] = true; if (s === 4) { ctx.burst?.(sc.group.getWorldPosition(V()), 22); ctx.sfx?.pop?.(420 + k * 110); } } }
      if (kk >= 1) { sc.group.position.copy(land); sc.group.scale.setScalar(1.35); sc.group.visible = true; pans[k].dome.scale.y = 0.4; }
      if (u < a - 0.02) landed[k] = false; }
    if (u > 0.04 + 2 * 0.23 + W) toolPos = V(-3, GY + 11, 2).lerp(toolPos, 0); if (u > 0.04 + 2 * 0.23 + W) { const q = smooth(0.0, 0.1, u - (0.04 + 2 * 0.23 + W)); toolPos = V(5, TOPY[2] + 4, 1.2).lerp(V(10, GY + 14, 2), q); }
    tool.position.copy(toolPos); tool.rotation.z = carry >= 0 ? -0.25 : -0.4; ball.group.visible = carry >= 0 && carryScale > 0.02; if (carry >= 0) { ball.set(FL[carry]); ball.group.position.set(toolPos.x, toolPos.y + 0.55 * carryScale, toolPos.z); ball.group.scale.setScalar(0.001 + 1.35 * carryScale); } else ball.group.visible = false;
    const ce = clamp((u - 0.8) / 0.12); cherry.visible = ce > 0; cherry.position.set(2.9, lerp(GY + 14, TOPY[2] + 1.0, ce * ce) + (ce >= 1 ? 0 : 0), 0.4); if (ce >= 1 && !crowned) { crowned = true; if (s === 4) { ctx.burst?.(cherry.getWorldPosition(V()), 80); ctx.sfx?.chime?.(3); } } if (u < 0.7) crowned = false;
    const turn = smooth(0.84, 1, u); cone.rotation.y = turn * 0.8; sc3.forEach(sc => { sc.group.rotation.y += dt * 0.0; });
    twinkles.forEach((w, i) => { const d = w.userData; w.position.set(d.x, d.y + Math.sin(t * 0.8 + d.p) * 0.4, d.z); w.material.opacity = smooth(0.82, 0.95, u) * (0.4 + 0.6 * Math.abs(Math.sin(t * 2.5 + d.p))); }); };

  // lit & shadowed objects
  stages.forEach(g => g.traverse(o => { if (o.isMesh && !o.material.transparent && !o.material.isShaderMaterial && !o.material.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true; } }));
  sc3.forEach(sc => sc.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }));
  stages.forEach(g => { const d = g.children.find(c => c.geometry && c.geometry.type === 'CylinderGeometry'); if (d) d.castShadow = false; });

  // cinematography: one shot per stage, scrubbed by the scroll position inside it; a sweeping move between stages
  const A = { pos: V(), look: V() }, B = { pos: V(), look: V() };
  const orbit = (o, a, R, h, lx, ly, lz) => { o.pos.set(lx + Math.sin(a) * R, h, lz + Math.cos(a) * R); o.look.set(lx, ly, lz); };
  function shot(i, u, fit, o) {
    const K = fit > 1 ? fit * 1.25 : 1, e = u * u * (3 - 2 * u);
    if (i === 0) orbit(o, lerp(-0.3, 0.25, e), lerp(22, 15, e) * K, lerp(1.2, 2.2, e), lerp(-7, -0.5, e), lerp(0.2, 1.0, e), 0);
    else if (i === 1) orbit(o, lerp(0.7, -0.45, e), lerp(19, 13, e) * K, lerp(8, 3.6, e), 0, lerp(-0.4, 0.8, e), 0);
    else if (i === 2) orbit(o, lerp(-1.0, 0.95, e), lerp(19, 11.5, e) * K, lerp(5.6, 3.4, e), 0, lerp(1.4, 0.9, e), 0);
    else if (i === 3) orbit(o, lerp(-0.8, 1.7, e), lerp(21, 13, e) * K, lerp(4, 6.5, e), 0, -0.5, 0);
    else orbit(o, lerp(-0.05, 0.18, e), lerp(23, 18.5, e) * K, lerp(3.4, 5.2, e), lerp(-1.8, -0.5, e), lerp(0.2, 1.4, e), 0);
    if (fit > 1) o.look.y -= 3;
  }
  let step = -1, hov = null; const right = V(), world = V();
  const api = {
    group, anchor: new THREE.Vector3(0, 0, -105), bg: new THREE.Color(PROCESS[0].bg), onStep: null, step: 0, _x: 0,
    camAt(f, fit, out) {
      const p = clamp(f, 0, 0.9999) * PROCESS.length, i = Math.floor(p), u = p - i, last = i >= PROCESS.length - 1, tr = last ? 0 : smooth(0.76, 1, u), bump = Math.sin(Math.PI * tr);
      shot(i, Math.min(u / 0.9, 1), fit, A); A.pos.x += i * S; A.look.x += i * S;
      if (tr > 0) { shot(i + 1, 0, fit, B); B.pos.x += (i + 1) * S; B.look.x += (i + 1) * S; A.pos.lerp(B.pos, tr); A.look.lerp(B.look, tr); }
      A.pos.y += bump * 3; A.pos.z += bump * 5 * (fit > 1 ? 1.3 : 1);
      if (fit <= 1) { right.set(-(A.look.z - A.pos.z), 0, A.look.x - A.pos.x).setY(0).normalize().multiplyScalar(-3.6); A.pos.add(right); A.look.add(right); }
      out.pos.copy(A.pos); out.look.copy(A.look); out.fov = 38 + bump * 14; api._x = (i + tr) * S;
    },
    update({ dt, t, f, active, fit }) {
      const p = clamp(f, 0, 0.9999) * PROCESS.length, s = clamp(Math.floor(p + 0.2), 0, PROCESS.length - 1), u = Math.min((p - Math.floor(p)) / 0.9, 1), cx = (api._x || 0) / S, near = Math.round(cx);
      if (s !== step) { step = s; api.step = s; api.onStep?.(s); }
      stages.forEach((g, i) => { g.visible = Math.abs(i - cx) < 0.85; });
      key.position.set(near * S - 7, 15, 9); key.target.position.set(near * S, 0, 0); key.target.updateMatrixWorld();
      api.bg.lerp(new THREE.Color(PROCESS[s].bg), 1 - Math.pow(0.02, dt));
      // hover a fruit → organic note (no clicking in this scene)
      let h = null; if (active && ctx.input.over) { const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObjects(hoverables.filter(o => o.visible), true)[0]; if (hit) { let o = hit.object; while (o && !o.userData.kind) o = o.parent; h = o || null; } }
      if (h !== hov) { hov = h; ctx.setTip?.(h ? { fruit: FRUITS[h.userData.kind] } : null); }
      const hs = { active };
      [0, 1, 2, 3, 4].forEach(i => { if (stages[i].visible) upd[i](i === s || Math.abs(i - cx) < 0.85 ? (i === s ? u : (i < s ? 1 : 0)) : 0, t, dt, s, hs); });
    },
  };
  return api;
}
