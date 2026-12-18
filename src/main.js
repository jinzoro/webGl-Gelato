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

const scoops = [];   // { group, mesh, flavor, pop, vel }
const toppingsGroup = new THREE.Group();
const toppings = { sprinkles: true, cherry: false, drizzle: false };

function scoopY(i) { return 0.42 + i * 0.84; }

function addScoop(flavorIdx) {
  const f = FLAVORS[flavorIdx];
  const mat = new THREE.MeshPhysicalMaterial({
    map: gelatoTexture(f), roughness: 0.62, clearcoat: 0.12, clearcoatRoughness: 0.6,
  });
  const mesh = new THREE.Mesh(scoopGeo, mat);
  const skirt = new THREE.Mesh(skirtGeo, mat);
  skirt.position.y = -0.22;
  const group = new THREE.Group();
  group.add(mesh, skirt);
  group.position.y = scoopY(scoops.length) + 1.5; // drops in
  group.scale.setScalar(0.01);
  group.rotation.y = Math.random() * 6;
  mesh.userData.scoop = group;
  const s = { group, mesh, skirt, mat, flavor: flavorIdx, pop: 0, popV: 6, targetY: scoopY(scoops.length), vy: 0 };
  group.userData.s = s;
  scoops.push(s); inner.add(group);
  rebuildToppings(); refreshUI();
}
function removeScoop() {
  if (scoops.length <= 1) return;
  const s = scoops.pop(); inner.remove(s.group);
  rebuildToppings(); refreshUI();
}
function setFlavor(s, idx) {
  s.flavor = idx; s.mat.map = gelatoTexture(FLAVORS[idx]); s.mat.needsUpdate = true;
  s.popV = 7; // squash & stretch kick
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
function doBurst(point, n = 40, colors) {
  for (let k = 0; k < n; k++) {
    const b = bp[burstCursor++ % BURST];
    b.p.copy(point); b.v.randomDirection().multiplyScalar(1.2 + Math.random() * 2.4); b.v.y = Math.abs(b.v.y) * 1.2 + 1;
    b.r.set(Math.random() * 8, Math.random() * 8, Math.random() * 8); b.life = 1.6 + Math.random();
    if (colors) burst.setColorAt(burstCursor % BURST, new THREE.Color(colors[k % colors.length]));
  }
  burst.instanceColor.needsUpdate = true;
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
 *  Interaction: drag-rotate, click scoops, parallax
 * ------------------------------------------------------------------ */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let spin = 0.3, spinV = 0, dragging = false, lastX = 0, downX = 0, downY = 0, userTouched = false;
const mouse = { x: 0, y: 0 };

canvas.addEventListener('pointerdown', e => {
  dragging = true; lastX = downX = e.clientX; downY = e.clientY; canvas.classList.add('drag');
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
  mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight) * 2 + 1;
  if (!dragging) return;
  spinV = (e.clientX - lastX) * 0.012; spin += spinV; lastX = e.clientX;
});
canvas.addEventListener('pointerup', e => {
  dragging = false; canvas.classList.remove('drag');
  if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) clickAt(e.clientX, e.clientY);
});
function clickAt(x, y) {
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(scoops.map(s => s.mesh))[0];
  if (hit) {
    userTouched = true;
    const s = hit.object.userData.scoop.userData.s;
    const next = (s.flavor + 1) % FLAVORS.length;
    setFlavor(s, next);
    doBurst(hit.point, 45, [FLAVORS[next].color, ...SPRINKLE_COLORS]);
    tint(FLAVORS[scoops[scoops.length - 1].flavor].color);
    refreshUI();
  } else {
    doBurst(ray.ray.at(8, new THREE.Vector3()), 14);
  }
}
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = -(e.clientY / innerHeight) * 2 + 1; });

/* ------------------------------------------------------------------ *
 *  Scroll-driven poses
 * ------------------------------------------------------------------ */
const mobile = () => innerWidth < 800;
const POSES = {
  hero:    () => mobile() ? { x: 0, y: -1.0, s: 0.68, tilt: 0.0 } : { x: 2.1, y: -0.1, s: 1.0, tilt: 0.12 },
  flavors: () => mobile() ? { x: 0, y: 2.3,  s: 0.5, tilt: 0.0 } : { x: -2.3, y: 0, s: 0.95, tilt: -0.15 },
  story:   () => mobile() ? { x: 0, y: 2.3,  s: 0.55, tilt: 0.3 } : { x: 2.2, y: 0.1, s: 1.15, tilt: 0.35 },
  build:   () => mobile() ? { x: 0, y: 2.3,  s: 0.5,  tilt: 0.0 } : { x: 2.4, y: 0, s: 1.05, tilt: 0.0 },
};
const sections = [...document.querySelectorAll('section[data-pose]')];
let current = POSES.hero(), pose = { ...current };
function activePose() {
  const mid = innerHeight * 0.5;
  for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) return { id: s.id, p: POSES[s.dataset.pose]() }; }
  return { id: 'end', p: { x: 0, y: -4, s: 0.7, tilt: 0 } };
}
let lastScroll = scrollY, scrollVel = 0;

/* ------------------------------------------------------------------ *
 *  UI
 * ------------------------------------------------------------------ */
const $ = id => document.getElementById(id);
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
  if (top) tint(FLAVORS[top.flavor].color);
}
function pickFlavor(i) {
  userTouched = true;
  const top = scoops[scoops.length - 1]; setFlavor(top, i);
  doBurst(new THREE.Vector3(...modelTopWorld()), 28, [FLAVORS[i].color, '#fff']);
  refreshUI();
}
function modelTopWorld() { const v = new THREE.Vector3(); scoops[scoops.length - 1].group.getWorldPosition(v); return [v.x, v.y + 0.5, v.z + 0.4]; }

FLAVORS.forEach((f, i) => {
  const card = document.createElement('button'); card.className = 'card'; card.style.setProperty('--c', f.color);
  card.innerHTML = `<i></i><span><b>${f.name}</b><small>${f.note}</small></span>`;
  card.onclick = () => pickFlavor(i); $('flavorCards').append(card);
  const chip = document.createElement('button'); chip.className = 'chip';
  chip.innerHTML = `<i style="background:${f.color}"></i>${f.name}`; chip.onclick = () => pickFlavor(i); $('chips').append(chip);
});
$('addScoop').onclick = () => { userTouched = true; if (scoops.length < MAX_SCOOPS) addScoop((scoops[scoops.length - 1].flavor + 3) % FLAVORS.length); };
$('rmScoop').onclick = removeScoop;
document.querySelectorAll('[data-top]').forEach(b => b.onclick = () => {
  const k = b.dataset.top; toppings[k] = !toppings[k]; b.classList.toggle('on', toppings[k]);
  rebuildToppings(); refreshUI(); userTouched = true;
});
let cartCount = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }
$('order').onclick = () => {
  cartCount++; $('cartCount').textContent = cartCount; $('cartBtn').classList.remove('bump'); void $('cartBtn').offsetWidth; $('cartBtn').classList.add('bump');
  doBurst(new THREE.Vector3(...modelTopWorld()), 120);
  toast(`Added: ${scoops.length}-scoop cone · €${price().toFixed(2)}`);
};
$('cartBtn').onclick = () => toast(cartCount ? `${cartCount} cone${cartCount > 1 ? 's' : ''} in your order (demo)` : 'Your order is empty — build a cone!');

/* ------------------------------------------------------------------ *
 *  Resize + loop
 * ------------------------------------------------------------------ */
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock(); let autoTimer = 0;
const tmpV = new THREE.Vector3();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;

  // scroll velocity & pose
  scrollVel += ((scrollY - lastScroll) - scrollVel) * 0.2; lastScroll = scrollY;
  const { id, p } = activePose(); current = p;
  const k = 1 - Math.pow(0.0015, dt);
  for (const key of ['x', 'y', 's', 'tilt']) pose[key] += (current[key] - pose[key]) * k;

  // auto-cycle hero flavors until user plays
  autoTimer += dt;
  if (!userTouched && id === 'hero' && autoTimer > 2.8) {
    autoTimer = 0; const top = scoops[scoops.length - 1]; setFlavor(top, (top.flavor + 1) % FLAVORS.length);
    tint(FLAVORS[top.flavor].color); refreshUI();
  }

  // spin with inertia
  if (!dragging) { spinV *= 0.94; spin += spinV + (0.25 + Math.abs(scrollVel) * 0.02) * dt; }
  model.rotation.y += (spin - model.rotation.y) * 0.18;
  model.rotation.z += (pose.tilt + mouse.x * 0.06 - model.rotation.z) * 0.06;
  model.rotation.x += (-mouse.y * 0.08 - model.rotation.x) * 0.06;
  model.position.set(pose.x, pose.y + Math.sin(t * 1.2) * 0.08, 0);
  model.scale.setScalar(pose.s);

  // recenter by scoop count
  const topY = scoopY(scoops.length - 1) + 0.7, cy = (-2.5 + topY) / 2;
  inner.position.y += (-cy - inner.position.y) * 0.08;
  shadow.position.y = -2.55 + (-cy) - 0.65;

  // scoop physics: drop-in spring + squash/stretch
  scoops.forEach((s, i) => {
    s.vy += (s.targetY - s.group.position.y) * 90 * dt; s.vy *= 0.88; s.group.position.y += s.vy * dt;
    s.popV += (0 - s.pop) * 140 * dt; s.popV *= 0.9; s.pop += s.popV * dt;
    const sq = s.pop * 0.12, base = Math.min(1, s.group.scale.x + dt * 6);
    const g = base; s.group.scale.set(g * (1 + sq), g * (1 - sq), g * (1 + sq));
  });

  // burst particles
  bp.forEach((b, i) => {
    if (b.life > 0) {
      b.life -= dt; b.v.y -= 7 * dt; b.p.addScaledVector(b.v, dt);
      dummy.position.copy(b.p); dummy.rotation.set(b.r.x * t, b.r.y * t, b.r.z * t);
      dummy.scale.setScalar(Math.min(1, b.life * 2));
    } else { dummy.position.set(0, -99, 0); }
    dummy.updateMatrix(); burst.setMatrixAt(i, dummy.matrix);
  });
  burst.instanceMatrix.needsUpdate = true;

  // floating confetti, parallax with mouse + scroll
  fl.forEach((f, i) => {
    f.y -= (0.15 + Math.abs(scrollVel) * 0.05) * f.s * dt;
    if (f.y < -5) f.y = 5; if (f.y > 5) f.y = -5;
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
refreshUI(); tint(FLAVORS[2].color);
requestAnimationFrame(frame);
setTimeout(() => $('loader').classList.add('hide'), 700);
