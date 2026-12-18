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
  const hoverables = [], falling = [];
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
  for (let k = 0; k < 18; k++) { const f = mkFruit(KINDS[k % 3], 0.62); f.position.set((Math.random() - 0.5) * 3.2, 0.35 + Math.random() * 0.4, (Math.random() - 0.5) * 2.2); f.rotation.set(Math.random() * 6, Math.random() * 6, 0); crate.add(f); hoverables.push({ m: f, base: f.position.y }); }
  for (let k = 0; k < 7; k++) { const f = mkFruit(KINDS[k % 3], 0.55); g2.add(f); falling.push({ m: f, x: (Math.random() - 0.5) * 3.4, z: (Math.random() - 0.5) * 2, y: Math.random() * 7, v: 1.6 + Math.random() }); hoverables.push({ m: f, base: null }); }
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

  let step = -1, hov = null, camX = 0; const tmp = new THREE.Color();
  const api = {
    group, anchor: new THREE.Vector3(0, 0, -105), bg: new THREE.Color(PROCESS[0].bg), onStep: null, step: 0,
    camAt(f, fit, out) {
      const p = clamp(f, 0, 0.9999) * PROCESS.length, i = Math.floor(p), x = (i + smooth(0.68, 1, p - i)) * S;
      const sx = fit > 1 ? 0 : -3.6;
      out.pos.set(x + sx + Math.sin(f * 3) * 0.6, fit > 1 ? 4.5 : 3.2, 14.5 * fit * (fit > 1 ? 1.3 : 1)); out.look.set(x + sx, fit > 1 ? -3.2 : -0.2, 0); out.fov = 40; api._x = x;
    },
    update({ dt, t, f, active, fit }) {
      const p = clamp(f, 0, 0.9999) * PROCESS.length, s = clamp(Math.floor(p + 0.2), 0, PROCESS.length - 1);
      if (s !== step) { step = s; api.step = s; api.onStep?.(s); }
      const cx = (api._x || 0) / S; stages.forEach((g, i) => { g.visible = Math.abs(i - cx) < 0.75; });
      tmp.set(PROCESS[s].bg); api.bg.lerp(tmp, 1 - Math.pow(0.02, dt));
      const world = new THREE.Vector3();
      // hover fruit → tip, wiggle; click → juice burst
      let h = null;
      if (active && ctx.input.over) { const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObjects(hoverables.map(o => o.m), false)[0]; if (hit) h = hoverables.find(o => o.m === hit.object); }
      if (h !== hov) { hov = h; ctx.setTip?.(h ? { fruit: FRUITS[h.m.userData.kind] } : null); }
      if (h) { ctx.setCursor?.('view'); if (ctx.input.clicked) { h.m.getWorldPosition(world); ctx.burst(world, 28); ctx.sfx?.pop?.(500 + Math.random() * 300); } }
      hoverables.forEach(o => { const want = o === h ? 1.35 : 1, k = o.m.userData.s * want; o.m.scale.x += (SC[o.m.userData.kind][0] * k - o.m.scale.x) * 0.2; o.m.scale.y += (SC[o.m.userData.kind][1] * k - o.m.scale.y) * 0.2; o.m.scale.z += (SC[o.m.userData.kind][2] * k - o.m.scale.z) * 0.2; });
      // tree sway + badge bob
      tree.rotation.z = Math.sin(t * 0.8) * 0.015; badge.position.y = 3.0 + Math.sin(t * 1.6) * 0.15; basketLeaf.position.y = 2.2 + Math.sin(t * 1.6 + 1) * 0.15; sun.material.opacity = 0.8 + Math.sin(t) * 0.1;
      // falling fruit
      falling.forEach(o => { o.y -= dt * o.v; if (o.y < -0.2) { o.y = 7; o.x = (Math.random() - 0.5) * 3.4; } o.m.position.set(o.x, o.y - 2, o.z); o.m.rotation.x += dt * 2; });
      // blend
      milk.scale.y = 0.9 + Math.sin(t * 3) * 0.04; puree.material.color.lerp(tmp.set(['#e0173e', '#ffd92e', '#a8c96d'][Math.floor(t / 2.5) % 3]), 0.03); pitcher.rotation.z = 0.25 + Math.sin(t) * 0.04;
      orbiters.forEach((o, i) => { o.a += dt * 0.5; o.m.position.set(Math.cos(o.a) * o.r, o.y + Math.sin(t * 1.3 + i) * 0.25, Math.sin(o.a) * o.r); o.m.rotation.y += dt; });
      // churn
      let stirring = false;
      if (active && ctx.input.over && s === 3) { const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObject(disc, false)[0]; if (hit) { stirring = true; uni.uMouse.value.set((hit.uv.x - 0.5) * 2, (hit.uv.y - 0.5) * 2); if (ctx.input.down) uni.uStir.value += ctx.input.vx * 0.012; } }
      if (stirring) ctx.setCursor?.('stir');
      uni.uHover.value += ((stirring ? 1 : 0) - uni.uHover.value) * 0.1;
      const sp = 0.8 + (stirring && ctx.input.down ? 2 : 0); uni.uSwirl.value = 0.8 + sp * 0.5; paddle.rotation.y -= dt * sp; uni.uStir.value -= dt * sp * 0.35;
      for (let i = 0; i < MC; i++) { const m = mi[i]; m.y += dt * m.s; if (m.y > 4) m.y = 0.5; m.a += dt * 0.1; mp[i * 3] = Math.cos(m.a) * m.r; mp[i * 3 + 1] = m.y - 0.2; mp[i * 3 + 2] = Math.sin(m.a) * m.r; } mg.attributes.position.needsUpdate = true;
      // display
      scoops.forEach(sc => { sc.position.y = -0.45 + sc.userData.k * 1.15 + Math.sin(t * 1.5 + sc.userData.k) * 0.05; }); cherry.position.y = 3.2 + Math.sin(t * 2) * 0.08; fill.rotation.y = t * 0.1;
    },
  };
  return api;
}
