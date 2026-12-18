import * as THREE from 'three';
import { FLAVORS, PROCESS, FRUITS } from '../config.js';
import { glowTexture, uTime, lerp, clamp, smooth } from '../materials.js';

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


const S = 15; // spacing between the five stages along x
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const lathe = (fn, n = 24) => new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [x, y] = fn(t); return new THREE.Vector2(Math.max(0.0001, x), y); }), 24);
const GEO = {
  lemon: lathe(t => [0.5 * Math.pow(Math.sin(Math.PI * t), 0.8), (t - 0.5) * 1.5]),
  strawberry: lathe(t => [0.55 * Math.pow(1 - t, 0.55), (0.5 - t) * 1.1]),
  pistachio: new THREE.SphereGeometry(0.5, 20, 16),
};
function seedTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#e0173e'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffe28a'; for (let i = 0; i < 70; i++) g.fillRect(Math.random() * 128, Math.random() * 128, 3, 5); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const MAT = { lemon: M('#ffd92e', { roughness: 0.45 }), strawberry: new THREE.MeshStandardMaterial({ map: seedTex(), roughness: 0.35 }), pistachio: M('#a8c96d', { roughness: 0.55 }) };
const SC = { lemon: [1, 1, 1], strawberry: [1, 1, 1], pistachio: [0.7, 1, 0.7] };
const KINDS = ['lemon', 'strawberry', 'pistachio'];

function badgeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#3f8f5a'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; g.setLineDash([2, 10]); g.lineCap = 'round'; g.beginPath(); g.arc(128, 128, 106, 0, 7); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 56); g.bezierCurveTo(176, 78, 176, 130, 128, 150); g.bezierCurveTo(80, 130, 80, 78, 128, 56); g.fill();
  g.strokeStyle = '#3f8f5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(128, 70); g.lineTo(128, 142); g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 54px system-ui, sans-serif'; g.fillText('BIO', 128, 212);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Scene 2 — orchard to cup. Five calm stages (organic fruit → harvest → blend → churn → display); hover the fruit for its organic note. */
export function createProcess(ctx) {
  const group = new THREE.Group(), stages = [];
  const stage = i => { const g = new THREE.Group(); g.position.x = i * S; group.add(g); stages.push(g); return g; };
  const steel = new THREE.MeshStandardMaterial({ color: '#cfd6dc', metalness: 1, roughness: 0.22, side: THREE.DoubleSide });
  const mkFruit = (kind, s = 1) => { const m = new THREE.Mesh(GEO[kind], MAT[kind]); m.scale.set(SC[kind][0] * s, SC[kind][1] * s, SC[kind][2] * s); m.userData.kind = kind; m.userData.s = s; return m; };
  const hoverables = [], flyers = [], crateFruits = [], clickables = [];
  const ground = (g, col, r = 7) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.4, 0.5, 64), M(col, { roughness: 0.9 })); d.position.y = -2.6; g.add(d); return d; };

  /* 1 — orchard: lemon tree, strawberry bushes, BIO badge */
  const g1 = stage(0); ground(g1, '#8cc46a');
  const tree = new THREE.Group(); tree.position.set(-1.2, -2.3, -0.5); g1.add(tree);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 3.2, 12), M('#7a4f2d')); trunk.position.y = 1.6; tree.add(trunk);
  [[0, 4, 0, 2.2], [-1.3, 3.4, 0.3, 1.5], [1.3, 3.5, -0.2, 1.6], [0.2, 5.2, 0.2, 1.3]].forEach(([x, y, z, r]) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), M('#4f9a45', { roughness: 0.8 })); b.position.set(x, y, z); b.scale.y = 0.85; tree.add(b); });
  const treeFruits = [];
  for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 1.8 + (k % 3) * 0.35, f = mkFruit('lemon', 0.42); f.position.set(Math.cos(a) * r, 3.2 + (k % 5) * 0.42, Math.sin(a) * r * 0.8 + 0.3); f.rotation.z = Math.random() * 2; tree.add(f); hoverables.push({ m: f, base: f.position.y }); treeFruits.push(f); }
  for (let k = 0; k < 4; k++) { // strawberry bushes
    const bush = new THREE.Group(); bush.position.set(1.8 + (k % 2) * 1.6, -2.3, 1.2 + Math.floor(k / 2) * 1.5); g1.add(bush);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), M('#3f8f4a', { roughness: 0.85 })); leaves.scale.y = 0.55; leaves.position.y = 0.25; bush.add(leaves);
    for (let j = 0; j < 3; j++) { const f = mkFruit('strawberry', 0.34); f.position.set(Math.cos(j * 2.1 + k) * 0.5, 0.35, Math.sin(j * 2.1 + k) * 0.5); f.rotation.x = Math.PI; bush.add(f); hoverables.push({ m: f, base: 0.35 }); }
  }
  const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTexture(), transparent: true })); badge.scale.setScalar(1.8); badge.position.set(3.4, 3.0, 0.5); g1.add(badge);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,236,150,1)', 'rgba(255,236,150,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sun.scale.setScalar(8); sun.position.set(-4.5, 5.5, -2); g1.add(sun);

  /* 2 — harvest: crate catching falling fruit */
  const g2 = stage(1); ground(g2, '#d9b97a');
  const crate = new THREE.Group(); crate.position.y = -2.0; g2.add(crate);
  const wood = M('#b07a3e', { roughness: 0.85 });
  const bot = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 3), wood); crate.add(bot);
  [[0, 0.7, 1.45, 4.2, 1.4, 0.15], [0, 0.7, -1.45, 4.2, 1.4, 0.15], [2.05, 0.7, 0, 0.15, 1.4, 3], [-2.05, 0.7, 0, 0.15, 1.4, 3]].forEach(([x, y, z, w, h, d]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); p.position.set(x, y, z); crate.add(p); });
  for (let k = 0; k < 18; k++) { const f = mkFruit(KINDS[k % 3], 0.62); f.position.set((Math.random() - 0.5) * 3.2, 0.35 + Math.random() * 0.4, (Math.random() - 0.5) * 2.2); f.rotation.set(Math.random() * 6, Math.random() * 6, 0); crate.add(f); hoverables.push({ m: f, base: f.position.y }); crateFruits.push(f); }
  for (let k = 0; k < 7; k++) { const f = mkFruit(KINDS[k % 3], 0.55); g2.add(f); flyers.push({ m: f, k, ex: (Math.random() - 0.5) * 3, ez: (Math.random() - 0.5) * 1.8 }); hoverables.push({ m: f, base: null }); }
  const basketLeaf = new THREE.Sprite(new THREE.SpriteMaterial({ map: badge.material.map, transparent: true })); basketLeaf.scale.setScalar(1.7); basketLeaf.position.set(-3.6, 2.2, 0.8); g2.add(basketLeaf);

  /* 3 — blend: jug of fruit purée + fresh milk stream */
  const g3 = stage(2); ground(g3, '#f5b7c4');
  const glass = new THREE.Mesh(lathe(t => [1.7 - 0.2 * Math.sin(Math.PI * t) * 0 - t * 0.2, t * 4.4 - 2.2]), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); glass.position.y = -0.2; g3.add(glass);
  const puree = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 2.2, 40), M('#e0173e', { roughness: 0.4 })); puree.position.y = -1.3; g3.add(puree);
  const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 5, 12), M('#fffaf0', { roughness: 0.3 })); milk.position.set(0.2, 2.6, 0); g3.add(milk);
  const pitcher = new THREE.Mesh(lathe(t => [0.9 + 0.4 * t, t * 1.8]), M('#fffaf0', { roughness: 0.3 })); pitcher.position.set(0.2, 5.2, 0); pitcher.rotation.z = 0.25; g3.add(pitcher);
  const orbiters = []; for (let k = 0; k < 6; k++) { const f = mkFruit(KINDS[k % 3], 0.6); g3.add(f); orbiters.push({ m: f, a: (k / 6) * 6.283, r: 3.3 + (k % 2) * 0.5, y: 0.6 + (k % 3) * 0.9 }); hoverables.push({ m: f, base: null }); }

  /* 4 — churn: the swirling vessel (drag to stir, for fun) */
  const g4 = stage(3); g4.scale.setScalar(0.62); g4.position.y = 0.4;
  const prof = [[0, -1.9], [2.2, -1.9], [3.0, -1.6], [3.45, -0.8], [3.5, 0.2], [3.38, 0.24], [3.3, 0.0], [3.3, -0.6], [0, -0.6]].map(([x, y]) => new THREE.Vector2(x, y));
  const vessel = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), steel); g4.add(vessel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.08, 16, 96), steel); rim.rotation.x = Math.PI / 2; rim.position.y = 0.22; g4.add(rim);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.5, 64), M('#17383e', { metalness: 0.4, roughness: 0.5 })); base.position.y = -2.15; g4.add(base);
  const uni = { uTime, uStir: { value: 0 }, uSwirl: { value: 1 }, uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uA: { value: new THREE.Color(FLAVORS[3].color) }, uB: { value: new THREE.Color('#fff1d8') }, uC: { value: new THREE.Color(FLAVORS[3].fleck) } };
  const disc = new THREE.Mesh(new THREE.CircleGeometry(3.25, 96), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = -0.12; g4.add(disc);
  const paddle = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.6, 16), steel); shaft.position.y = 1.9; paddle.add(shaft);
  for (let i = 0; i < 3; i++) { const arm = new THREE.Group(); arm.rotation.y = (i / 3) * Math.PI * 2; const bar = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.14), steel); bar.position.set(1.35, 0.15, 0); arm.add(bar); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.06), steel); blade.position.set(2.6, 0, 0); blade.rotation.y = 0.5; arm.add(blade); paddle.add(arm); }
  paddle.position.y = -0.05; g4.add(paddle);
  const gantry = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.7, 24), M('#17383e', { metalness: 0.6, roughness: 0.4 })); gantry.position.y = 4.4; g4.add(gantry);
  const MC = 70, mp = new Float32Array(MC * 3), mi = []; for (let i = 0; i < MC; i++) mi.push({ a: Math.random() * 6.28, r: Math.random() * 3.1, y: Math.random() * 4, s: 0.2 + Math.random() * 0.4 });
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const mist = new THREE.Points(mg, new THREE.PointsMaterial({ map: glowTexture('rgba(255,255,255,.7)', 'rgba(255,255,255,0)'), size: 1.2, opacity: 0.7, transparent: true, depthWrite: false })); mist.frustumCulled = false; g4.add(mist);

  /* 5 — display: tub of finished gelato + tower cup */
  const g5 = stage(4); ground(g5, '#e7c99a');
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.2, 1.5, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#cfd6dc', metalness: 1, roughness: 0.25, side: THREE.DoubleSide })); tub.position.set(-2, -1.6, 0); g5.add(tub);
  const fill = new THREE.Mesh(new THREE.SphereGeometry(2.55, 40, 20, 0, 6.283, 0, 0.9), M('#a8c96d', { roughness: 0.4 })); fill.scale.y = 0.45; fill.position.set(-2, -1.0, 0); g5.add(fill);
  const cup = new THREE.Mesh(lathe(t => [0.95 + t * 0.55, t * 1.8 - 0.9]), M('#ffffff', { roughness: 0.5 })); cup.position.set(3, -1.5, 1); g5.add(cup);
  const scoops = [];
  [['#e0173e', 0], ['#a8c96d', 1], ['#ffd92e', 2]].forEach(([col, k]) => { const sc = new THREE.Mesh(new THREE.SphereGeometry(0.95 - k * 0.06, 32, 24), M(col, { roughness: 0.4 })); sc.position.set(3, -0.45 + k * 1.15, 1); sc.userData.k = k; g5.add(sc); scoops.push(sc); });
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), M('#b3002d', { roughness: 0.25 })); cherry.position.set(3, 3.2, 1); g5.add(cherry);

  const lights = [new THREE.HemisphereLight('#ffffff', '#bfd9a0', 1.5), new THREE.DirectionalLight('#fff3d6', 2.6)]; lights[1].position.set(-6, 12, 8); group.add(...lights);


  // ambient particle systems: pollen (orchard), splash droplets (blend), glitter (display)
  const pts = (n, col, size, parent, blend = THREE.AdditiveBlending) => { const a = new Float32Array(n * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const o = new THREE.Points(geo, new THREE.PointsMaterial({ map: glowTexture(col, col.replace(/[\d.]+\)$/, '0)')), size, transparent: true, depthWrite: false, blending: blend })); o.frustumCulled = false; parent.add(o); return { a, geo, o }; };
  const pollen = pts(60, 'rgba(255,236,120,.95)', 0.26, g1), pD = Array.from({ length: 60 }, () => ({ x: (Math.random() - 0.5) * 12, y: Math.random() * 7 - 1.5, z: (Math.random() - 0.5) * 6, s: 0.2 + Math.random() * 0.5, p: Math.random() * 6 }));
  const drops = pts(70, 'rgba(255,255,255,.95)', 0.3, g3, THREE.NormalBlending), dD = Array.from({ length: 70 }, () => ({ x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })); let dc = 0;
  const splash = (n, x = 0, y = 2.3, z = 0) => { drops.o.material.color.copy(puree.material.color).lerp(new THREE.Color('#ffffff'), 0.35); for (let k = 0; k < n; k++) { const d = dD[dc++ % dD.length]; d.x = x + (Math.random() - 0.5) * 0.8; d.y = y; d.z = z + (Math.random() - 0.5) * 0.8; d.vx = (Math.random() - 0.5) * 3.2; d.vy = 3 + Math.random() * 3.5; d.vz = (Math.random() - 0.5) * 3.2; d.life = 1.4; } };
  const glitter = pts(70, 'rgba(255,220,130,1)', 0.2, g5), gD = Array.from({ length: 70 }, () => ({ x: -4 + Math.random() * 9, y: -2 + Math.random() * 6, z: (Math.random() - 0.5) * 4, s: 0.2 + Math.random() * 0.4 }));

  // click targets (besides fruit): tree shakes, jug splashes, churn speeds up, scoops bounce
  const grab = (obj, fn) => { obj.traverse(o => { o.userData.act = fn; }); clickables.push(obj); };
  let shake = 0, wob = 0, boost = 0; const scoopPop = [0, 0, 0];
  grab(tree, () => { shake = 1; const w = new THREE.Vector3(); tree.getWorldPosition(w); w.y += 4.5; ctx.burst(w, 36); ctx.sfx?.pop?.(420); });
  grab(glass, () => { wob = 1; splash(26); ctx.sfx?.pop?.(300); });
  grab(vessel, () => { boost = 1; ctx.sfx?.pop?.(260); });
  scoops.forEach((sc, k) => grab(sc, () => { scoopPop[k] = 1; const w = new THREE.Vector3(); sc.getWorldPosition(w); ctx.burst(w, 26); ctx.sfx?.pop?.(520 + k * 90); }));
  const bounce = x => { const n1 = 7.5625, d1 = 2.75; if (x < 1 / d1) return n1 * x * x; if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75; if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375; return n1 * (x -= 2.625 / d1) * x + 0.984375; };
  const entries = orbiters.map(() => false); let landed = false;

  // cinematography: one shot per stage, scrubbed by the scroll position inside that stage; a swooping move in between
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = { pos: V(), look: V() }, B = { pos: V(), look: V() };
  const orbit = (o, a, R, h, lx, ly, lz) => { o.pos.set(lx + Math.sin(a) * R, h, lz + Math.cos(a) * R); o.look.set(lx, ly, lz); };
  function shot(i, u, fit, o) {
    const K = fit > 1 ? fit * 1.3 : 1, e = u * u * (3 - 2 * u);
    if (i === 0) orbit(o, lerp(-1.0, 0.7, e), 12 * K, lerp(-1.2, 4.4, e), -0.5, lerp(0.6, 3.4, e), 0);
    else if (i === 1) orbit(o, lerp(0.8, -0.6, e), 12.5 * K, lerp(6.8, 2.0, e), 0, lerp(0.4, -1.1, e), 0);
    else if (i === 2) orbit(o, lerp(-1.1, 1.0, e), lerp(15, 8.5, e) * K, lerp(6.6, 0.6, e), 0, lerp(0.8, -0.2, e), 0);
    else if (i === 3) orbit(o, lerp(-0.5, 2.0, e), lerp(13.5, 7.5, e) * K, lerp(7, 2.8, e), 0, 0.2, 0);
    else orbit(o, lerp(-0.9, 0.2, e), lerp(14, 18, e) * K, lerp(2.4, 5, e), 0.4, lerp(-0.2, 0.9, e), 0);
    if (fit > 1) o.look.y -= 3;
  }
  let step = -1, hov = null, us = 0; const tmp = new THREE.Color(), world = new THREE.Vector3(), right = new THREE.Vector3(), PUR = [new THREE.Color('#e0173e'), new THREE.Color('#ffd92e'), new THREE.Color('#a8c96d')];
  const api = {
    group, anchor: new THREE.Vector3(0, 0, -105), bg: new THREE.Color(PROCESS[0].bg), onStep: null, step: 0,
    camAt(f, fit, out) {
      const p = clamp(f, 0, 0.9999) * PROCESS.length, i = Math.floor(p), u = p - i, last = i >= PROCESS.length - 1, tr = last ? 0 : smooth(0.74, 1, u), bump = Math.sin(Math.PI * tr);
      shot(i, Math.min(u / 0.9, 1), fit, A); A.pos.x += i * S; A.look.x += i * S;
      if (tr > 0) { shot(i + 1, 0, fit, B); B.pos.x += (i + 1) * S; B.look.x += (i + 1) * S; A.pos.lerp(B.pos, tr); A.look.lerp(B.look, tr); }
      A.pos.y += bump * 3.2; A.pos.z += bump * 4 * (fit > 1 ? 1.4 : 1);
      if (fit <= 1) { right.set(A.look.z - A.pos.z, 0, 0); right.set(-(A.look.z - A.pos.z), 0, A.look.x - A.pos.x).setY(0).normalize().multiplyScalar(-3.4); A.pos.add(right); A.look.add(right); }
      out.pos.copy(A.pos); out.look.copy(A.look); out.fov = 40 + bump * 14; api._x = (i + tr) * S;
    },
    update({ dt, t, f, active, fit }) {
      const p = clamp(f, 0, 0.9999) * PROCESS.length, s = clamp(Math.floor(p + 0.2), 0, PROCESS.length - 1), u = Math.min((p - Math.floor(p)) / 0.9, 1);
      if (s !== step) { step = s; api.step = s; api.onStep?.(s); }
      const cx = (api._x || 0) / S; stages.forEach((g, i) => { g.visible = Math.abs(i - cx) < 0.8; });
      tmp.set(PROCESS[s].bg); api.bg.lerp(tmp, 1 - Math.pow(0.02, dt));
      // pointer: fruit (hover tip + pop) and clickable props
      let h = null, act = null;
      if (active && ctx.input.over) {
        const ray = ctx.ray(ctx.input.x, ctx.input.y), hit = ray.intersectObjects(hoverables.map(o => o.m), false)[0];
        if (hit) h = hoverables.find(o => o.m === hit.object);
        else { const c = ray.intersectObjects(clickables, true)[0]; if (c) { let o = c.object; while (o && !o.userData.act) o = o.parent; act = o?.userData.act || null; } }
      }
      if (h !== hov) { hov = h; ctx.setTip?.(h ? { fruit: FRUITS[h.m.userData.kind] } : null); }
      if (h) { ctx.setCursor?.('view'); if (ctx.input.clicked) { h.m.getWorldPosition(world); ctx.burst(world, 28); ctx.sfx?.pop?.(500 + Math.random() * 300); h.m.userData.pop = 1; } }
      else if (act) { ctx.setCursor?.('view'); if (ctx.input.clicked) act(); }
      hoverables.forEach(o => { const ud = o.m.userData, pop = (ud.pop = Math.max(0, (ud.pop || 0) - dt * 2.2)), vis = ud.vis ?? 1, k = ud.s * (o === h ? 1.35 : 1) * vis * (1 + Math.sin(pop * 9) * pop * 0.35), sc = SC[ud.kind]; o.m.visible = vis > 0.02; o.m.scale.set(sc[0] * k, sc[1] * k, sc[2] * k); });

      // 1 · orchard — sway, shake, lazy pollen, badge bob, rays
      shake = Math.max(0, shake - dt * 1.4); tree.rotation.z = Math.sin(t * 0.8) * 0.015 + Math.sin(t * 38) * shake * 0.05; tree.rotation.x = Math.cos(t * 31) * shake * 0.03;
      treeFruits.forEach((fr, i) => { fr.rotation.z = Math.sin(t * 1.4 + i) * 0.2; fr.position.y += Math.sin(t * 2 + i) * 0.0015; });
      badge.position.y = 3.0 + Math.sin(t * 1.6) * 0.15; badge.material.rotation = Math.sin(t * 0.9) * 0.1; basketLeaf.position.y = 2.2 + Math.sin(t * 1.6 + 1) * 0.15; sun.scale.setScalar(8 + Math.sin(t * 0.7) * 0.6);
      pD.forEach((d, i) => { d.y += dt * d.s * 0.5; if (d.y > 6.5) d.y = -1.5; pollen.a[i * 3] = d.x + Math.sin(t * 0.6 + d.p) * 0.8; pollen.a[i * 3 + 1] = d.y; pollen.a[i * 3 + 2] = d.z + Math.cos(t * 0.5 + d.p) * 0.6; }); pollen.geo.attributes.position.needsUpdate = true;

      // 2 · harvest — fruit arcs from the orchard into the crate; the crate fills as you scroll
      flyers.forEach(o => { const ph = (t * 0.3 + o.k / flyers.length) % 1, x = lerp(-9, o.ex, ph), z = lerp(-2, o.ez, ph), y = lerp(5.5, -1.1, ph) + 5.5 * 4 * ph * (1 - ph) - 0.2; o.m.position.set(x, y, z); o.m.rotation.x += dt * 3; o.m.rotation.z += dt * 2; o.m.userData.vis = ph > 0.96 ? 0 : 1; });
      crateFruits.forEach((fr, i) => { const e = clamp((u * 1.15 - i / crateFruits.length) * 6, 0, 1); fr.userData.vis = s === 1 ? e : 1; });

      // 3 · blend — fruit spirals in and splashes, the jug fills, milk pours
      const lvl = clamp(0.25 + u * 0.8, 0.25, 1); puree.scale.y += (lvl - puree.scale.y) * 0.1; puree.position.y = -2.4 + 1.1 * puree.scale.y;
      puree.material.color.lerp(PUR[Math.floor(t / 2.5) % 3], 0.04); wob = Math.max(0, wob - dt * 1.2); puree.scale.x = puree.scale.z = 1 + Math.sin(t * 22) * wob * 0.06; glass.rotation.z = Math.sin(t * 18) * wob * 0.05;
      milk.visible = u < 0.85; milk.scale.y = 0.95 + Math.sin(t * 6) * 0.04; milk.scale.x = milk.scale.z = 1 + Math.sin(t * 9) * 0.15; pitcher.rotation.z = 0.25 + Math.sin(t) * 0.04 + Math.max(0, u - 0.85) * 2; pitcher.position.y = 5.2 + Math.max(0, u - 0.85) * 12;
      orbiters.forEach((o, i) => { const te = 0.08 + i * 0.1, e = smooth(te, te + 0.22, u); o.a += dt * (0.5 + e * 3); const r = lerp(o.r, 0.15, e), y = lerp(o.y, 2.6, Math.min(1, e * 1.1)); o.m.position.set(Math.cos(o.a) * r, y + Math.sin(t * 1.3 + i) * 0.25 * (1 - e), Math.sin(o.a) * r); o.m.rotation.y += dt * (1 + e * 6); o.m.userData.vis = e > 0.92 ? 0 : 1 - e * 0.35; if (e > 0.92 && !entries[i]) { entries[i] = true; if (s === 2) { splash(10); wob = Math.max(wob, 0.5); } } if (e < 0.5) entries[i] = false; });
      dD.forEach((d, i) => { if (d.life > 0) { d.life -= dt; d.vy -= 9 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; } else d.y = -999; drops.a[i * 3] = d.x; drops.a[i * 3 + 1] = d.y; drops.a[i * 3 + 2] = d.z; }); drops.geo.attributes.position.needsUpdate = true;

      // 4 · churn — paddle speeds up with the scroll (and with a click / drag); the mix goes from pale to fruity
      let stirring = false;
      if (active && ctx.input.over && s === 3) { const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObject(disc, false)[0]; if (hit) { stirring = true; uni.uMouse.value.set((hit.uv.x - 0.5) * 2, (hit.uv.y - 0.5) * 2); if (ctx.input.down) uni.uStir.value += ctx.input.vx * 0.012; } }
      if (stirring) ctx.setCursor?.('stir');
      boost = Math.max(0, boost - dt * 0.8); uni.uHover.value += ((stirring ? 1 : 0) - uni.uHover.value) * 0.1;
      const sp = 0.7 + u * 2.4 + boost * 4 + (stirring && ctx.input.down ? 2 : 0); uni.uSwirl.value = 0.8 + sp * 0.5; paddle.rotation.y -= dt * sp; uni.uStir.value -= dt * sp * 0.35;
      uni.uA.value.lerp(tmp.set('#f4d4dc').lerp(new THREE.Color('#e8587f'), smooth(0.05, 0.9, u)), 0.08); uni.uC.value.lerp(tmp.set('#fff3e0').lerp(new THREE.Color('#ffd0dc'), u), 0.08);
      g4.rotation.y = Math.sin(t * 0.3) * 0.2; gantry.position.y = 4.4 + Math.sin(t * sp * 2) * 0.03;
      for (let i = 0; i < MC; i++) { const m = mi[i]; m.y += dt * m.s; if (m.y > 4) m.y = 0.5; m.a += dt * 0.1 * sp; mp[i * 3] = Math.cos(m.a) * m.r; mp[i * 3 + 1] = m.y - 0.2; mp[i * 3 + 2] = Math.sin(m.a) * m.r; } mg.attributes.position.needsUpdate = true;

      // 5 · display — scoops drop in one by one, the cherry lands, then glitter
      scoops.forEach((sc, k) => { const e = clamp((u - (0.06 + k * 0.16)) / 0.2, 0, 1); scoopPop[k] = Math.max(0, scoopPop[k] - dt * 2.5); const b = 1 - bounce(e); sc.visible = e > 0 || s !== 4; sc.position.y = -0.45 + k * 1.15 + (s === 4 ? b * 7 : 0) + Math.sin(t * 1.5 + k) * 0.05; sc.scale.setScalar(1 + Math.sin(scoopPop[k] * 10) * scoopPop[k] * 0.25); });
      const ce = clamp((u - 0.62) / 0.2, 0, 1); cherry.visible = ce > 0 || s !== 4; cherry.position.y = 3.2 + (s === 4 ? (1 - bounce(ce)) * 8 : 0) + Math.sin(t * 2) * 0.08;
      if (s === 4 && ce >= 1 && !landed) { landed = true; cherry.getWorldPosition(world); ctx.burst(world, 70); ctx.sfx?.chime?.(3); } if (s !== 4 || u < 0.4) landed = false;
      fill.rotation.y = t * 0.1; tub.rotation.y = t * 0.05;
      gD.forEach((d, i) => { d.y += dt * d.s; if (d.y > 4.5) d.y = -2; glitter.a[i * 3] = d.x + Math.sin(t + i) * 0.3; glitter.a[i * 3 + 1] = d.y; glitter.a[i * 3 + 2] = d.z; }); glitter.geo.attributes.position.needsUpdate = true; glitter.o.material.opacity = 0.6 + Math.sin(t * 3) * 0.3;
    },
  };
  return api;
}
