import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/* ------------------------------------------------------------------ *
 *  CONFIG — rebrand here
 * ------------------------------------------------------------------ */
const FLAVORS = [
  { name: 'Pistachio',     color: '#a9c97a', fleck: '#6f8f45', note: 'Bronte pistachios, nothing else' },
  { name: 'Stracciatella', color: '#fff4dc', fleck: '#3a2318', note: 'Fior di latte with choc shards' },
  { name: 'Fragola',       color: '#ff7a9a', fleck: '#ffc2d0', note: 'Sun-ripe strawberries' },
  { name: 'Cioccolato',    color: '#6b3a26', fleck: '#3b1d12', note: 'Single-estate dark cocoa' },
  { name: 'Limone',        color: '#ffe55c', fleck: '#fff6b0', note: 'Amalfi lemon, bright & sharp' },
  { name: 'Nocciola',      color: '#c89a68', fleck: '#8a5a30', note: 'Toasted Piedmont hazelnuts' },
  { name: 'Mango',         color: '#ffab2e', fleck: '#ffd27a', note: 'Alphonso mango, sunshine' },
  { name: 'Mirtillo',      color: '#8a7bd6', fleck: '#4a3a99', note: 'Wild blueberry swirl' },
];
const MAX_SCOOPS = 3;
const PRICE = { first: 4, extra: 2, topping: 0.5 };
const SPRINKLE_COLORS = ['#ff5d8f', '#ffd23f', '#3ec5ff', '#7ee081', '#ffffff', '#b07cff'];

/* ------------------------------------------------------------------ *
 *  Renderer / scene
 * ------------------------------------------------------------------ */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 0.3, 8.5);

const key = new THREE.DirectionalLight('#fff0dd', 2.2);
key.position.set(3, 5, 4);
scene.add(key, new THREE.HemisphereLight('#ffffff', '#ffcfa8', 0.6));

/* ------------------------------------------------------------------ *
 *  Procedural textures
 * ------------------------------------------------------------------ */
function waffleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#e0a45a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#a8692b'; g.lineWidth = 9;
  for (let i = -256; i < 512; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    g.beginPath(); g.moveTo(i, 256); g.lineTo(i + 256, 0); g.stroke();
  }
  g.fillStyle = '#ffffff10';
  for (let i = 0; i < 400; i++) g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const texCache = {};
function gelatoTexture(f) {
  if (texCache[f.name]) return texCache[f.name];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = f.color; g.fillRect(0, 0, 512, 256);
  g.globalAlpha = 0.07;
  for (let i = 0; i < 500; i++) { // creamy mottling
    g.fillStyle = Math.random() > 0.5 ? '#fff' : '#000';
    g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 14, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = f.fleck;
  const flecks = f.name === 'Stracciatella' ? 160 : 90;
  for (let i = 0; i < flecks; i++) {
    g.save(); g.translate(Math.random() * 512, Math.random() * 256); g.rotate(Math.random() * 6);
    const w = f.name === 'Stracciatella' ? 6 + Math.random() * 16 : 3 + Math.random() * 5;
    g.fillRect(0, 0, w, f.name === 'Stracciatella' ? 3 : w); g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return (texCache[f.name] = t);
}


/* ------------------------------------------------------------------ *
 *  Tiny WebAudio sound design (no files)
 * ------------------------------------------------------------------ */
let AC = null, muted = false;
function tone(f0, f1, dur, type = 'sine', vol = 0.12, delay = 0) {
  if (muted) return; AC ||= new (window.AudioContext || window.webkitAudioContext)();
  const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
}
const sfx = {
  pop:   f => { tone(f, f * 0.4, 0.14, 'sine', 0.14); },
  squish: () => tone(160, 70, 0.18, 'triangle', 0.1),
  drip:  () => tone(1100, 500, 0.07, 'sine', 0.05),
  land:  () => { tone(140, 50, 0.16, 'triangle', 0.18); },
  perfect: c => { [0, 4, 7, 12].slice(0, Math.min(4, 2 + c)).forEach((n, i) => tone(520 * 2 ** (n / 12), 520 * 2 ** (n / 12), 0.18, 'triangle', 0.1, i * 0.06)); },
  over:  () => { tone(330, 90, 0.5, 'sawtooth', 0.1); },
};

/* ------------------------------------------------------------------ *
 *  Geometry
 * ------------------------------------------------------------------ */
function noise3(x, y, z) {
  return Math.sin(x * 5.1 + y * 3.7) * Math.cos(y * 6.3 - z * 4.1) * 0.5 +
         Math.sin(z * 9.7 + x * 7.3) * 0.25 + Math.sin(x * 15 + y * 13 + z * 11) * 0.12;
}
function makeScoopGeo() {
  let geo = new THREE.IcosahedronGeometry(0.62, 6);
  geo.deleteAttribute('normal'); geo.deleteAttribute('uv');
  geo = mergeVertices(geo, 1e-4);           // indexed => smooth normals
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    v.addScaledVector(n, noise3(n.x, n.y, n.z) * 0.035);
    v.y *= 0.92;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  // spherical-ish UVs
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    uv.setXY(i, Math.atan2(v.z, v.x) / (Math.PI * 2) + 0.5, Math.asin(v.y) / Math.PI + 0.5);
  }
  return geo;
}
function makeSkirtGeo() {
  const pts = [[0.5, 0.0], [0.66, -0.07], [0.74, -0.16], [0.72, -0.26], [0.58, -0.32]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(pts, 64);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 + 0.045 * Math.sin(a * 13) + 0.025 * Math.sin(a * 29 + 1);
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  return geo;
}
const scoopGeo = makeScoopGeo();
const skirtGeo = makeSkirtGeo();

/* ------------------------------------------------------------------ *
 *  The cone model
 * ------------------------------------------------------------------ */
const model = new THREE.Group();          // posed by scroll
const inner = new THREE.Group();          // re-centered by scoop count
model.add(inner);
scene.add(model);

const cone = new THREE.Mesh(
  new THREE.ConeGeometry(0.64, 2.5, 48, 1, true),
  new THREE.MeshStandardMaterial({ map: waffleTexture(), roughness: 0.75, side: THREE.DoubleSide })
);
cone.rotation.x = Math.PI; cone.position.y = -1.25;
const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 16, 64),
  new THREE.MeshStandardMaterial({ color: '#c98a45', roughness: 0.7 }));
rim.rotation.x = Math.PI / 2;
inner.add(cone, rim);

// soft contact shadow
const sc = document.createElement('canvas'); sc.width = sc.height = 128;
const sg = sc.getContext('2d'); const gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
gr.addColorStop(0, 'rgba(60,20,30,.45)'); gr.addColorStop(1, 'rgba(60,20,30,0)');
sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = -3.2;
model.add(shadow);

const scoops = [];   // main-model scoops
const toppingsGroup = new THREE.Group();
const toppings = { sprinkles: true, cherry: false, drizzle: false };
const uTime = { value: 0 };

function scoopY(i) { return 0.42 + i * 0.84; }

/** Scoop with GPU jelly deformation (poke dent, wobble) + melting (sag, spread, drip tongues). */
function makeScoop(flavorIdx) {
  const f = FLAVORS[flavorIdx];
  const u = { uPoke: { value: new THREE.Vector3(0, 9, 0) }, uPokeAmt: { value: 0 }, uWob: { value: 0 }, uHeat: { value: 0 } };
  const mat = new THREE.MeshPhysicalMaterial({
    map: gelatoTexture(f), roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.6,
  });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uTime });
    sh.vertexShader = 'uniform vec3 uPoke;uniform float uPokeAmt,uWob,uHeat,uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3(position);
      float dd = distance(position, uPoke);
      transformed += normal * (-uPokeAmt * 0.24 * exp(-dd*dd*6.0));
      transformed += normal * sin(position.y*11.0 + uTime*17.0) * uWob * 0.022;
      float ang = atan(position.z, position.x);
      float low = smoothstep(0.25, -0.55, position.y);
      float tongue = max(0.0, sin(ang*4.0 + position.y*3.0 + uTime*0.6));
      transformed.xz *= 1.0 + uHeat*(0.10 + 0.38*low);
      transformed.y  *= 1.0 - uHeat*0.2;
      transformed.y  -= uHeat*low*tongue*0.32;
    `);
  };
  const mesh = new THREE.Mesh(scoopGeo, mat), skirt = new THREE.Mesh(skirtGeo, mat);
  skirt.position.y = -0.22;
  const group = new THREE.Group(); group.add(mesh, skirt);
  group.rotation.y = Math.random() * 6; group.scale.setScalar(0.01);
  const s = { group, mesh, skirt, mat, u, flavor: flavorIdx, pop: 0, popV: 6, pk: 0, pkV: 0, pkT: 0, wob: 0, targetY: 0, vy: 0 };
  group.userData.s = s; mesh.userData.s = s;
  return s;
}
function updateJelly(s, dt) {
  s.pkV += (s.pkT - s.pk) * 220 * dt; s.pkV *= 0.9; s.pk += s.pkV * dt;
  s.wob *= Math.pow(0.15, dt);
  s.u.uPokeAmt.value = s.pk; s.u.uWob.value = s.wob;
}

function addScoop(flavorIdx) {
  const s = makeScoop(flavorIdx);
  s.targetY = scoopY(scoops.length);
  s.group.position.y = s.targetY + 1.5;
  scoops.push(s); inner.add(s.group);
  rebuildToppings(); refreshUI();
}
function removeScoop() {
  if (scoops.length <= 1) return;
  const s = scoops.pop(); inner.remove(s.group);
  rebuildToppings(); refreshUI(); sfx.pop(300);
}
function setFlavor(s, idx) {
  s.flavor = idx; s.mat.map = gelatoTexture(FLAVORS[idx]); s.mat.needsUpdate = true;
  s.popV = 7; s.wob = 1; sfx.pop(380 + idx * 40);
}

function rebuildToppings() {
  toppingsGroup.parent?.remove(toppingsGroup);
  toppingsGroup.clear();
  const top = scoops[scoops.length - 1]; if (!top) return;
  top.group.add(toppingsGroup);
  const R = 0.655;
  if (toppings.sprinkles) {
    const geo = new THREE.CapsuleGeometry(0.011, 0.07, 3, 6);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.4 }), 110);
    const d = new THREE.Object3D(), n = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Quaternion();
    for (let i = 0; i < 110; i++) {
      const phi = Math.acos(1 - Math.random() * 0.75), th = Math.random() * 6.283;
      n.set(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th));
      t.crossVectors(n, new THREE.Vector3().randomDirection()).normalize();
      q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t);
      d.position.copy(n).multiplyScalar(R * (n.y > 0.1 ? 0.92 : 1) + 0.0); d.position.y *= 0.92;
      d.quaternion.copy(q); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
      im.setColorAt(i, new THREE.Color(SPRINKLE_COLORS[i % SPRINKLE_COLORS.length]));
    }
    toppingsGroup.add(im);
  }
  if (toppings.drizzle) {
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, phi = 0.12 + u * 0.95, th = u * Math.PI * 7;
      pts.push(new THREE.Vector3(Math.sin(phi) * Math.cos(th), Math.cos(phi) * 0.92, Math.sin(phi) * Math.sin(th)).multiplyScalar(0.665));
    }
    toppingsGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.014, 8),
      new THREE.MeshPhysicalMaterial({ color: '#3a1c10', roughness: 0.2, clearcoat: 1 })));
  }
  if (toppings.cherry) {
    const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 32),
      new THREE.MeshPhysicalMaterial({ color: '#b3002d', roughness: 0.15, clearcoat: 1 }));
    cherry.position.set(0, 0.64, 0);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0.05, 0.25, 0.02), new THREE.Vector3(0.12, 0.36, 0)]), 12, 0.012, 6),
      new THREE.MeshStandardMaterial({ color: '#3b6b2a' }));
    cherry.add(stem); toppingsGroup.add(cherry);
  }
}

/* ------------------------------------------------------------------ *
 *  Confetti burst + ambient floaters
 * ------------------------------------------------------------------ */
const BURST = 160;
const burst = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.012, 0.07, 2, 5),
  new THREE.MeshStandardMaterial({ roughness: 0.4 }), BURST);
burst.frustumCulled = false;
const bp = [], dummy = new THREE.Object3D();
for (let i = 0; i < BURST; i++) {
  bp.push({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), r: new THREE.Vector3(), life: 0 });
  burst.setColorAt(i, new THREE.Color(SPRINKLE_COLORS[i % 6]));
  dummy.position.set(0, -99, 0); dummy.updateMatrix(); burst.setMatrixAt(i, dummy.matrix);
}
scene.add(burst);
let burstCursor = 0;
function doBurst(point, n = 40, colors, spd = 1) {
  for (let k = 0; k < n; k++) {
    const idx = burstCursor++ % BURST, b = bp[idx];
    b.p.copy(point); b.v.randomDirection().multiplyScalar((1.2 + Math.random() * 2.4) * spd); b.v.y = Math.abs(b.v.y) * 1.2 + 1 * spd;
    b.r.set(Math.random() * 8, Math.random() * 8, Math.random() * 8); b.life = (1.6 + Math.random()) * (spd < 1 ? 0.6 : 1);
    if (colors) burst.setColorAt(idx, new THREE.Color(colors[k % colors.length]));
  }
  if (colors) burst.instanceColor.needsUpdate = true;
}

const FLOAT = 90;
const floaters = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.02, 0.1, 2, 5),
  new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, opacity: 0.85 }), FLOAT);
const fl = [];
for (let i = 0; i < FLOAT; i++) {
  fl.push({ x: (Math.random() - 0.5) * 14, y: (Math.random() - 0.5) * 9, z: -2 - Math.random() * 6,
            s: 0.3 + Math.random(), r: Math.random() * 6 });
  floaters.setColorAt(i, new THREE.Color(SPRINKLE_COLORS[i % 6]));
}
scene.add(floaters);

/* ------------------------------------------------------------------ *
 *  Sun (cursor) + melt system: drips + puddle
 * ------------------------------------------------------------------ */
const glow = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.25, 'rgba(255,200,80,.7)'); r.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthTest: false, transparent: true }));
sun.scale.setScalar(1.6); sun.renderOrder = 10;
const sunLight = new THREE.PointLight('#ffb35c', 0, 0, 1);
scene.add(sun, sunLight);
const sunPos = new THREE.Vector3(0, 0, 2), sunTarget = new THREE.Vector3();

const DRIPS = 48;
const drips = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }), DRIPS);
drips.frustumCulled = false;
const dd = [];
for (let i = 0; i < DRIPS; i++) { dd.push({ p: new THREE.Vector3(0, -99, 0), vy: 0, on: false }); drips.setColorAt(i, new THREE.Color('#fff')); }
scene.add(drips);
let dripCursor = 0, puddle = 0;
const puddleMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 48),
  new THREE.MeshPhysicalMaterial({ color: '#ff7a9a', roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.92 }));
puddleMesh.rotation.x = -Math.PI / 2; puddleMesh.scale.setScalar(0.001);
model.add(puddleMesh);
let heat = 0, mouseActive = false, lastDripSfx = 0;

/* ------------------------------------------------------------------ *
 *  Stack Attack mini-game (own group, shares geometry)
 * ------------------------------------------------------------------ */
const gameG = new THREE.Group(); scene.add(gameG);
const gCone = cone.clone(), gRim = rim.clone(); gameG.add(gCone, gRim);
const GY = i => 0.42 + i * 0.74;
const game = { state: 'idle', score: 0, combo: 0, best: +(localStorage.getItem('gelatoBest') || 0), tower: [], swing: null, drop: null, falling: [], t: 0, showY: -9, base: { x: 0, y: -0.8, s: 0.7 } };
$('gBest').textContent = game.best;
function gameReset() {
  [...game.tower, ...game.falling.map(f => f.s), game.swing?.s, game.drop?.s].forEach(s => s && gameG.remove(s.group));
  Object.assign(game, { tower: [], swing: null, drop: null, falling: [], score: 0, combo: 0, t: 0 });
}
function spawnSwing() {
  const s = makeScoop(Math.floor(Math.random() * FLAVORS.length));
  s.group.scale.setScalar(1); s.group.position.set(0, GY(game.tower.length) + 2.1, 0);
  gameG.add(s.group); game.swing = { s }; game.t = 0;
}
function gameStart() {
  gameReset(); game.state = 'play'; spawnSwing(); updateGameUI();
  $('gameMsg').textContent = 'Click, tap or press Space to drop the scoop.'; $('gameBtn').style.display = 'none';
}
function gameDrop() {
  if (game.state !== 'play' || !game.swing) return;
  game.drop = { s: game.swing.s, vy: 0 }; game.swing = null;
}
function gameLand(d) {
  const s = d.s, top = game.tower[game.tower.length - 1], tx = top ? top.baseX : 0, dx = s.group.position.x - tx;
  const wp = new THREE.Vector3(); s.group.getWorldPosition(wp);
  if (Math.abs(dx) < 0.62) {
    const perfect = Math.abs(dx) < 0.12;
    if (perfect) { s.group.position.x = tx; game.combo++; game.score += 1 + Math.min(game.combo - 1, 4); sfx.perfect(game.combo); doBurst(wp, 30, SPRINKLE_COLORS); }
    else { game.combo = 0; game.score += 1; sfx.land(); doBurst(wp, 8, SPRINKLE_COLORS, 0.5); }
    s.baseX = s.group.position.x; s.group.position.y = GY(game.tower.length); s.wob = 1; s.pkV = -7;
    game.tower.push(s); spawnSwing(); updateGameUI();
    if (perfect && game.combo > 1) toast(`Perfect ×${game.combo}!`);
  } else {
    sfx.over(); game.falling.push({ s, vx: Math.sign(dx || 1) * 2.4, vy: 1, rot: Math.sign(dx || 1) * -3 });
    game.state = 'over';
    if (game.score > game.best) { game.best = game.score; localStorage.setItem('gelatoBest', game.best); }
    $('gameMsg').textContent = `Splat! You stacked ${game.tower.length} scoop${game.tower.length === 1 ? '' : 's'} — ${game.score} points.`;
    $('gameBtn').textContent = 'Play again'; $('gameBtn').style.display = ''; updateGameUI();
  }
}
function updateGameUI() { $('gScore').textContent = game.score; $('gCombo').textContent = game.combo; $('gBest').textContent = game.best; }
$('gameBtn').onclick = gameStart;
addEventListener('keydown', e => { if (e.code === 'Space' && activeId === 'play' && game.state === 'play') { e.preventDefault(); gameDrop(); } });

/* ------------------------------------------------------------------ *
 *  Interaction: drag-rotate, squish/click scoops, sun
 * ------------------------------------------------------------------ */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let spin = 0.3, spinV = 0, dragging = false, lastX = 0, downX = 0, downY = 0, userTouched = false, held = null, activeId = 'hero';
const mouse = { x: 0, y: 0 };

function pickScoop(x, y) {
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  return ray.intersectObjects(scoops.map(s => s.mesh))[0];
}
function pokeAt(hit) {
  const s = hit.object.userData.s; s.u.uPoke.value.copy(s.mesh.worldToLocal(hit.point.clone())); return s;
}
canvas.addEventListener('pointerdown', e => {
  dragging = true; lastX = downX = e.clientX; downY = e.clientY; canvas.classList.add('drag');
  canvas.setPointerCapture(e.pointerId);
  if (activeId === 'play') { gameDrop(); return; }
  const hit = pickScoop(e.clientX, e.clientY);
  if (hit) { held = pokeAt(hit); held.pkT = 1.1; sfx.squish(); userTouched = true; }
});
canvas.addEventListener('pointermove', e => {
  if (activeId !== 'play') {
    const hit = pickScoop(e.clientX, e.clientY);
    scoops.forEach(s => { if (s !== held) s.pkT = 0; });
    if (hit) { const s = pokeAt(hit); if (s !== held) s.pkT = 0.28; }
    canvas.style.cursor = hit ? 'pointer' : '';
    if (held && hit && hit.object.userData.s === held) pokeAt(hit);
  }
  if (!dragging) return;
  spinV = (e.clientX - lastX) * 0.012; spin += spinV; lastX = e.clientX;
});
canvas.addEventListener('pointerup', e => {
  dragging = false; canvas.classList.remove('drag');
  if (held) { held.pkT = 0; held.pkV -= 9; held.wob = 1; held = null; }
  if (activeId === 'play') return;
  if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) clickAt(e.clientX, e.clientY);
});
function clickAt(x, y) {
  const hit = pickScoop(x, y);
  if (hit) {
    userTouched = true;
    const s = hit.object.userData.s, next = (s.flavor + 1) % FLAVORS.length;
    setFlavor(s, next);
    doBurst(hit.point, 45, [FLAVORS[next].color, ...SPRINKLE_COLORS]);
    refreshUI();
  } else {
    doBurst(ray.ray.at(8, new THREE.Vector3()), 14);
  }
}
addEventListener('pointermove', e => {
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight) * 2 + 1; mouseActive = true;
  if (activeId !== 'play' && !dragging && Math.random() < 0.5) {            // confetti trail
    const p = new THREE.Vector3(mouse.x, mouse.y, 0.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(6).add(camera.position);
    doBurst(p, 1, [FLAVORS[scoops[scoops.length - 1].flavor].color, ...SPRINKLE_COLORS], 0.18);
  }
});
addEventListener('pointerup', e => { if (e.pointerType === 'touch') mouseActive = false; });
document.addEventListener('mouseleave', () => { mouseActive = false; });

/* ------------------------------------------------------------------ *
 *  Scroll-driven poses
 * ------------------------------------------------------------------ */
const mobile = () => innerWidth < 800;
const POSES = {
  hero:    () => mobile() ? { x: 0, y: -1.0, s: 0.68, tilt: 0.0 } : { x: 2.1, y: -0.1, s: 1.0, tilt: 0.12 },
  flavors: () => mobile() ? { x: 0, y: 2.3,  s: 0.5, tilt: 0.0 } : { x: -2.3, y: 0, s: 0.95, tilt: -0.15 },
  story:   () => mobile() ? { x: 0, y: 2.3,  s: 0.55, tilt: 0.3 } : { x: 2.2, y: 0.1, s: 1.15, tilt: 0.35 },
  build:   () => mobile() ? { x: 0, y: 2.3,  s: 0.5,  tilt: 0.0 } : { x: 2.4, y: 0, s: 1.05, tilt: 0.0 },
  play:    () => ({ x: 0, y: -9, s: 0.6, tilt: 0 }),
};
const sections = [...document.querySelectorAll('section[data-pose]')];
let pose = { ...POSES.hero() };
function activePose() {
  const mid = innerHeight * 0.5;
  for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) return { id: s.id, p: POSES[s.dataset.pose]() }; }
  return { id: 'end', p: { x: 0, y: -4, s: 0.7, tilt: 0 } };
}
let lastScroll = scrollY, scrollVel = 0;

/* ------------------------------------------------------------------ *
 *  UI
 * ------------------------------------------------------------------ */
function $(id) { return document.getElementById(id); }
function tint(c) { $('bg').style.setProperty('--tint', c + 'aa'); }
function price() {
  return PRICE.first + PRICE.extra * (scoops.length - 1) + PRICE.topping * Object.values(toppings).filter(Boolean).length;
}
function refreshUI() {
  const top = scoops[scoops.length - 1];
  document.querySelectorAll('#chips .chip').forEach((el, i) => el.classList.toggle('on', top && top.flavor === i));
  document.querySelectorAll('.card').forEach((el, i) => el.classList.toggle('on', top && top.flavor === i));
  $('summary').textContent = scoops.map(s => FLAVORS[s.flavor].name).reverse().join(' · ') + ` — ${scoops.length} scoop${scoops.length > 1 ? 's' : ''}`;
  $('price').textContent = '€' + price().toFixed(2);
  $('addScoop').disabled = scoops.length >= MAX_SCOOPS; $('addScoop').style.opacity = scoops.length >= MAX_SCOOPS ? 0.4 : 1;
  $('rmScoop').disabled = scoops.length <= 1; $('rmScoop').style.opacity = scoops.length <= 1 ? 0.4 : 1;
  if (top) { tint(FLAVORS[top.flavor].color); puddleMesh.material.color.set(FLAVORS[top.flavor].color); }
}
function pickFlavor(i) {
  userTouched = true; setFlavor(scoops[scoops.length - 1], i);
  doBurst(modelTopWorld(), 28, [FLAVORS[i].color, '#fff']); refreshUI();
}
function modelTopWorld() { const v = new THREE.Vector3(); scoops[scoops.length - 1].group.getWorldPosition(v); return v.add(new THREE.Vector3(0, 0.5, 0.4)); }

FLAVORS.forEach((f, i) => {
  const card = document.createElement('button'); card.className = 'card'; card.style.setProperty('--c', f.color);
  card.innerHTML = `<i></i><span><b>${f.name}</b><small>${f.note}</small></span>`;
  card.onclick = () => pickFlavor(i); $('flavorCards').append(card);
  const chip = document.createElement('button'); chip.className = 'chip';
  chip.innerHTML = `<i style="background:${f.color}"></i>${f.name}`; chip.onclick = () => pickFlavor(i); $('chips').append(chip);
});
$('addScoop').onclick = () => { userTouched = true; if (scoops.length < MAX_SCOOPS) { addScoop((scoops[scoops.length - 1].flavor + 3) % FLAVORS.length); sfx.pop(500); } };
$('rmScoop').onclick = removeScoop;
document.querySelectorAll('[data-top]').forEach(b => b.onclick = () => {
  const k = b.dataset.top; toppings[k] = !toppings[k]; b.classList.toggle('on', toppings[k]);
  rebuildToppings(); refreshUI(); userTouched = true; sfx.pop(700);
});
let cartCount = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }
$('order').onclick = () => {
  cartCount++; $('cartCount').textContent = cartCount; $('cartBtn').classList.remove('bump'); void $('cartBtn').offsetWidth; $('cartBtn').classList.add('bump');
  doBurst(modelTopWorld(), 120); sfx.perfect(3);
  toast(`Added: ${scoops.length}-scoop cone · €${price().toFixed(2)}`);
};
$('cartBtn').onclick = () => toast(cartCount ? `${cartCount} cone${cartCount > 1 ? 's' : ''} in your order (demo)` : 'Your order is empty — build a cone!');
$('mute').onclick = () => { muted = !muted; $('mute').textContent = muted ? '🔇' : '🔊'; };

/* ------------------------------------------------------------------ *
 *  Resize + loop
 * ------------------------------------------------------------------ */
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock(); let autoTimer = 0, wasPlayActive = false;
const tmp = new THREE.Vector3(), dummyD = new THREE.Object3D();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime; uTime.value = t;

  scrollVel += ((scrollY - lastScroll) - scrollVel) * 0.2; lastScroll = scrollY;
  const ap = activePose(); activeId = ap.id; const current = ap.p;
  const k = 1 - Math.pow(0.0015, dt);
  for (const key of ['x', 'y', 's', 'tilt']) pose[key] += (current[key] - pose[key]) * k;
  const inPlay = activeId === 'play';
  model.visible = pose.y > -8;

  // auto-cycle hero flavors until user plays
  autoTimer += dt;
  if (!userTouched && activeId === 'hero' && autoTimer > 2.8) {
    autoTimer = 0; const top = scoops[scoops.length - 1]; setFlavor(top, (top.flavor + 1) % FLAVORS.length); refreshUI();
  }

  // spin with inertia
  if (!dragging) { spinV *= 0.94; spin += spinV + (0.25 + Math.abs(scrollVel) * 0.02) * dt; }
  model.rotation.y += (spin - model.rotation.y) * 0.18;
  model.rotation.z += (pose.tilt + mouse.x * 0.06 - model.rotation.z) * 0.06;
  model.rotation.x += (-mouse.y * 0.08 - model.rotation.x) * 0.06;
  model.position.set(pose.x, pose.y + Math.sin(t * 1.2) * 0.08, 0);
  model.scale.setScalar(pose.s);

  const topY = scoopY(scoops.length - 1) + 0.7, cy = (-2.5 + topY) / 2;
  inner.position.y += (-cy - inner.position.y) * 0.08;
  shadow.position.y = -2.55 + (-cy) - 0.65;
  puddleMesh.position.y = shadow.position.y + 0.02;

  // main scoops: drop-in spring, squash/stretch, jelly, melt uniform
  scoops.forEach(s => {
    s.vy += (s.targetY - s.group.position.y) * 90 * dt; s.vy *= 0.88; s.group.position.y += s.vy * dt;
    s.popV += (0 - s.pop) * 140 * dt; s.popV *= 0.9; s.pop += s.popV * dt;
    const sq = s.pop * 0.12, base = Math.min(1, s.group.scale.x + dt * 6);
    s.group.scale.set(base * (1 + sq), base * (1 - sq), base * (1 + sq));
    updateJelly(s, dt); s.u.uHeat.value = heat;
  });

  // ---------- sun + heat ----------
  const sunOn = mouseActive && !inPlay && model.visible;
  tmp.set(mouse.x, mouse.y, 0.5).unproject(camera).sub(camera.position).normalize();
  sunTarget.copy(camera.position).addScaledVector(tmp, 5.8);
  sunPos.lerp(sunTarget, 1 - Math.pow(0.0005, dt));
  sun.position.copy(sunPos); sunLight.position.copy(sunPos);
  const sunK = sunOn ? 1 : 0;
  sun.material.opacity += (sunK * 0.8 - sun.material.opacity) * 0.1; sun.visible = sun.material.opacity > 0.02;
  sun.scale.setScalar(0.9 + Math.sin(t * 6) * 0.05 + heat * 0.35);
  sunLight.intensity += (sunK * (1.8 + heat * 1.8) - sunLight.intensity) * 0.1;
  // proximity in screen space to the cone centre
  tmp.copy(model.position).project(camera);
  const prox = sunOn ? Math.max(0, 1 - Math.hypot((mouse.x - tmp.x) * camera.aspect, mouse.y - tmp.y) / (0.5 * pose.s + 0.2)) : 0;
  heat = Math.min(1, Math.max(0, heat + dt * (prox * 0.4 - 0.07)));
  $('heatFill').style.width = (heat * 100) + '%';
  $('heat').classList.toggle('hide', inPlay || activeId === 'end');
  $('heatTxt').textContent = heat > 0.85 ? 'MELTDOWN! move the sun away!' : heat > 0.35 ? 'it\'s sweating…' : 'cursor = sun · hold it near the cone';

  // drips + puddle
  if (heat > 0.45 && model.visible && Math.random() < dt * heat * 9) {
    const s = scoops[Math.floor(Math.random() * scoops.length)], d = dd[dripCursor++ % DRIPS], a = Math.random() * 6.283;
    s.group.getWorldPosition(d.p); d.p.x += Math.cos(a) * 0.55 * pose.s; d.p.z += Math.sin(a) * 0.55 * pose.s; d.p.y -= 0.3 * pose.s;
    d.vy = 0; d.on = true; drips.setColorAt((dripCursor - 1) % DRIPS, new THREE.Color(FLAVORS[s.flavor].color)); drips.instanceColor.needsUpdate = true;
    if (t - lastDripSfx > 0.25) { sfx.drip(); lastDripSfx = t; }
  }
  const floorY = shadow.getWorldPosition(tmp).y;
  dd.forEach((d, i) => {
    if (d.on) { d.vy -= 9 * dt; d.p.y += d.vy * dt; if (d.p.y < floorY) { d.on = false; puddle = Math.min(1.5, puddle + 0.04); } }
    dummyD.position.copy(d.on ? d.p : tmp.set(0, -99, 0)); dummyD.scale.set(1, d.on ? 1 + Math.min(1.5, -d.vy * 0.12) : 1, 1);
    dummyD.updateMatrix(); drips.setMatrixAt(i, dummyD.matrix);
  });
  drips.instanceMatrix.needsUpdate = true;
  puddle = Math.max(0, puddle - dt * (heat < 0.2 ? 0.09 : 0.01));
  puddleMesh.scale.setScalar(Math.max(0.001, puddle * 0.9 * (0.9 + Math.sin(t * 2) * 0.03)));

  // ---------- game ----------
  const gTarget = inPlay ? 0 : -9;
  game.showY += (gTarget - game.showY) * k;
  gameG.visible = game.showY > -8.5;
  if (!inPlay && game.state === 'play') { game.state = 'idle'; gameReset(); updateGameUI(); $('gameBtn').style.display = ''; $('gameBtn').textContent = 'Start stacking'; }
  const n = game.tower.length, mb = mobile();
  const gs = mb ? 0.5 : 0.7, gx = mb ? 0 : 2.2, gy0 = mb ? 0.9 : 0.1;
  gameG.scale.setScalar(gs);
  gameG.position.x += ((gx) - gameG.position.x) * 0.1;
  const gyT = gy0 - Math.max(0, n - 2) * 0.74 * gs;
  gameG.position.y += (gyT + game.showY - gameG.position.y) * 0.1;
  gCone.visible = gRim.visible = true;
  if (game.swing) {
    game.t += dt; const sp = Math.min(3.4, 1.6 + n * 0.12), amp = 1.15;
    const s = game.swing.s; s.group.position.x = Math.sin(game.t * sp) * amp; s.group.position.y = GY(n) + 2.1 + Math.sin(game.t * sp * 2) * 0.05;
    s.group.rotation.z = Math.cos(game.t * sp) * 0.12; updateJelly(s, dt);
  }
  if (game.drop) {
    const d = game.drop, s = d.s; d.vy -= 20 * dt; s.group.position.y += d.vy * dt; s.group.rotation.z *= 0.9; updateJelly(s, dt);
    if (s.group.position.y <= GY(n)) { game.drop = null; gameLand(d); }
  }
  game.tower.forEach((s, i) => {
    const sway = Math.sin(t * 2.1 + i * 0.7) * 0.012 * i * Math.min(1.8, 0.4 + i * 0.15);
    s.group.position.x = s.baseX + sway; s.group.rotation.z = sway * 0.5; updateJelly(s, dt);
  });
  game.falling = game.falling.filter(f => {
    f.vy -= 14 * dt; const g = f.s.group; g.position.x += f.vx * dt; g.position.y += f.vy * dt; g.rotation.z += f.rot * dt; updateJelly(f.s, dt);
    if (g.position.y < -8) { gameG.remove(g); return false; } return true;
  });

  // burst particles
  bp.forEach((b, i) => {
    if (b.life > 0) {
      b.life -= dt; b.v.y -= 7 * dt; b.p.addScaledVector(b.v, dt);
      dummy.position.copy(b.p); dummy.rotation.set(b.r.x * t, b.r.y * t, b.r.z * t); dummy.scale.setScalar(Math.min(1, b.life * 2));
    } else dummy.position.set(0, -99, 0);
    dummy.updateMatrix(); burst.setMatrixAt(i, dummy.matrix);
  });
  burst.instanceMatrix.needsUpdate = true;

  // floating confetti
  fl.forEach((f, i) => {
    f.y -= (0.15 + Math.abs(scrollVel) * 0.05) * f.s * dt; if (f.y < -5) f.y = 5;
    dummy.position.set(f.x + mouse.x * f.s * 0.4, f.y, f.z + mouse.y * 0.2);
    dummy.rotation.set(t * f.s + f.r, t * 0.6 * f.s, f.r); dummy.scale.setScalar(1);
    dummy.updateMatrix(); floaters.setMatrixAt(i, dummy.matrix);
  });
  floaters.instanceMatrix.needsUpdate = true;

  camera.position.x += (mouse.x * 0.35 - camera.position.x) * 0.05;
  camera.position.y += (0.3 + mouse.y * 0.2 - camera.position.y) * 0.05;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// init
addScoop(0); setTimeout(() => addScoop(2), 350);
refreshUI();
requestAnimationFrame(frame);
setTimeout(() => $('loader').classList.add('hide'), 700);
