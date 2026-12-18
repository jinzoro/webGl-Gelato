import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BRAND, FLAVORS, FORMATS, SCENES, MOVE_LEN, SPRINKLES, INGREDIENTS } from './config.js';
import { loadShop, openStatus, DAYS } from './shop.js';
import { t as tr, L, cur as curLabel, lang, setLang, onLang, applyStatic, days, statusText } from './i18n.js';
import { uTime, easeInOut, clamp } from './materials.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { createHero } from './stations/hero.js';
import { createVetrina } from './stations/vetrina.js';
import { createLab } from './stations/lab.js';
import { createFormats } from './stations/formats.js';
import { createIngredients } from './stations/ingredients.js';
import { createFinale } from './stations/finale.js';

const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
{ const c = document.createElement('canvas');
  if (!(c.getContext('webgl2') || c.getContext('webgl'))) { applyStatic(); $('nogl').hidden = false; $('loader').remove(); throw new Error('WebGL unavailable'); } }
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ------------------------------------------------------------------ *
 *  Renderer, scene, camera
 * ------------------------------------------------------------------ */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color(SCENES[0].bg); scene.fog = new THREE.Fog(SCENES[0].bg, 28, 95);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 220); scene.add(camera);
const key = new THREE.DirectionalLight('#fff0dd', 1.6); key.position.set(4, 8, 6); camera.add(key);
scene.add(new THREE.HemisphereLight('#ffffff', '#ffd9bf', 0.55));

/* ------------------------------------------------------------------ *
 *  Input + shared context
 * ------------------------------------------------------------------ */
const input = { x: 0, y: 0, sx: 0, sy: 0, vx: 0, down: false, over: false, clicked: false };
let downX = 0, downY = 0, lastX = 0, px = -100, py = -100, domCursor = null, stCursor = null;
addEventListener('pointermove', e => {
  input.x = e.clientX / innerWidth * 2 - 1; input.y = -(e.clientY / innerHeight) * 2 + 1;
  input.vx += e.clientX - lastX; lastX = e.clientX; input.over = e.target === canvas; px = e.clientX; py = e.clientY;
  $('tip').style.left = px + 'px'; $('tip').style.top = py + 'px';
});
addEventListener('pointerdown', e => {
  input.x = e.clientX / innerWidth * 2 - 1; input.y = -(e.clientY / innerHeight) * 2 + 1; lastX = e.clientX; px = e.clientX; py = e.clientY;
  input.over = e.target === canvas; input.down = input.over; downX = e.clientX; downY = e.clientY; cursorEl.classList.add('down');
});
addEventListener('pointerup', e => {
  if (input.down && Math.hypot(e.clientX - downX, e.clientY - downY) < 9) input.clicked = true;
  input.down = false; cursorEl.classList.remove('down');
});
document.addEventListener('pointerleave', () => { input.over = false; });
const SHOP = await loadShop();
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
const ctx = {
  camera, scene, input, shop: SHOP, scrollVel: 0,
  ray: (x, y) => { ray.setFromCamera(v2.set(x, y), camera); return ray; },
  setCursor: name => { if (name) stCursor = name; },
  setTip: f => { const el = $('tip'); if (!f) el.classList.remove('show'); else { el.innerHTML = `<b>${f.name}</b><span>${L(f.note)}</span>${f.id === SHOP.flavorOfDay ? `<span style="display:block;margin-top:4px;color:#e8743b;font-weight:800">★ ${tr('tip.today')}</span>` : ''}${SHOP.soldOut.includes(f.id) ? `<span style="display:block;margin-top:4px;color:#b3002d;font-weight:800">${tr('tip.soldout')}</span>` : ''}`; el.classList.add('show'); } },
  toast: msg => { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); },
};
const toast = ctx.toast;

/* confetti burst pool */
const BURST = 220, burst = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.02, 0.12, 2, 5), new THREE.MeshStandardMaterial({ roughness: 0.4 }), BURST);
burst.frustumCulled = false; scene.add(burst);
const bp = Array.from({ length: BURST }, (_, i) => { burst.setColorAt(i, new THREE.Color(SPRINKLES[i % 6])); return { p: new THREE.Vector3(0, -999, 0), v: new THREE.Vector3(), r: new THREE.Vector3(), life: 0 }; });
let bc = 0;
ctx.burst = (pt, n = 40) => { for (let k = 0; k < n; k++) { const b = bp[bc++ % BURST]; b.p.copy(pt); b.v.randomDirection().multiplyScalar(2 + Math.random() * 4); b.v.y = Math.abs(b.v.y) + 1.5; b.r.set(Math.random() * 8, Math.random() * 8, Math.random() * 8); b.life = 1.6 + Math.random(); } };

/* ------------------------------------------------------------------ *
 *  Stations (one per scene)
 * ------------------------------------------------------------------ */
const stations = [createHero(ctx), createVetrina(ctx), createLab(ctx), createFormats(ctx), createIngredients(ctx), createFinale(ctx)];
stations.forEach((s, i) => { s.group.position.copy(s.anchor); scene.add(s.group); s.cfg = SCENES[i]; s.color = new THREE.Color(SCENES[i].bg); if (!s.bg) s.bg = s.color; });

/* ------------------------------------------------------------------ *
 *  Scroll timeline: dwell on a scene, fly to the next
 * ------------------------------------------------------------------ */
let segs = [], total = 0; const dwellStart = [], dwellLen = [];
function buildTimeline() {
  const vh = innerHeight; segs = []; let y = 0;
  SCENES.forEach((s, i) => {
    dwellStart[i] = y; dwellLen[i] = s.dwell * vh; segs.push({ kind: 'dwell', i, start: y, len: dwellLen[i] }); y += dwellLen[i];
    if (i < SCENES.length - 1) { const ml = MOVE_LEN * vh; segs.push({ kind: 'move', a: i, b: i + 1, start: y, len: ml }); y += ml; }
  });
  total = y; $('spacer').style.height = total + vh + 'px';
}
function locate(y) {
  for (const s of segs) if (y < s.start + s.len) return { ...s, f: clamp((y - s.start) / s.len) };
  const l = segs[segs.length - 1]; return { ...l, f: 1 };
}

/* ------------------------------------------------------------------ *
 *  Camera rig
 * ------------------------------------------------------------------ */
const mkPose = () => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 40 });
const pA = mkPose(), pB = mkPose(), cam = mkPose(), lookV = new THREE.Vector3(), tmpC = new THREE.Color(), perp = new THREE.Vector3();
let fit = 1, smoothY = 0, lastSmooth = 0, domActive = -2, themeIdx = 0;
function resize() {
  renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  const a = camera.aspect; fit = a < 1 ? 1 + (1 / a - 1) * 0.5 : 1; buildTimeline();
}
addEventListener('resize', resize);

function setDom(i) {
  if (i === domActive) return; domActive = i;
  SCENES.forEach((s, k) => $('s-' + s.id).classList.toggle('on', k === i));
  document.querySelectorAll('#rail button').forEach((b, k) => b.classList.toggle('on', k === i));
  if (i >= 0) { themeIdx = i; document.body.dataset.theme = SCENES[i].theme; document.documentElement.style.setProperty('--accent', SCENES[i].accent); document.documentElement.style.setProperty('--glow', SCENES[i].bg); }
}

/* ------------------------------------------------------------------ *
 *  Navigation: drip curtain jumps, menu, rail, keys
 * ------------------------------------------------------------------ */
const curtain = $('curtain');
for (let i = 0; i < 18; i++) { const d = document.createElement('i'); d.style.setProperty('--d', (Math.random() * 0.35).toFixed(2) + 's'); d.style.height = '100%'; curtain.append(d); }
let jumping = false;
async function jumpTo(i, frac = 0) {
  if (jumping) return; jumping = true; closeMenu();
  const target = dwellStart[i] + clamp(frac) * dwellLen[i] * 0.98 + 2;
  if (RM) { scrollTo({ top: target, behavior: 'instant' }); smoothY = lastSmooth = scrollY; jumping = false; return; }
  sfx.whoosh(); curtain.style.setProperty('--c', SCENES[i].accent); curtain.classList.add('cover');
  await wait(1000); scrollTo({ top: target, behavior: 'instant' }); smoothY = lastSmooth = scrollY;
  curtain.classList.add('exit'); await wait(1000);
  curtain.classList.add('reset'); curtain.classList.remove('cover', 'exit'); void curtain.offsetWidth; curtain.classList.remove('reset'); jumping = false;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { e.preventDefault(); jumpTo(+b.dataset.go); } });
const menu = $('menu'),
  openMenu = () => { document.body.classList.add('menu-open'); menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false'); sfx.pop(500); },
  closeMenu = () => { document.body.classList.remove('menu-open'); menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); };
$('menuBtn').onclick = openMenu; $('menuClose').onclick = closeMenu;
function buildNav() {
  $('menuList').innerHTML = ''; $('rail').innerHTML = '';
  SCENES.forEach((s, i) => {
    const label = L(s.label), li = document.createElement('li');
    li.innerHTML = `<button style="--i:${i}" data-go="${i}" data-cursor="Fly"><small>0${i + 1}</small>${label}</button>`; $('menuList').append(li);
    const b = document.createElement('button'); b.setAttribute('aria-label', label); b.dataset.go = i; b.dataset.cursor = label; b.innerHTML = `<span>${label}</span>`; b.classList.toggle('on', i === domActive); $('rail').append(b);
  });
}
addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeMenu(); closeModal(); }
  if (modalEl.classList.contains('open') || menu.classList.contains('open') || /input|textarea|select/i.test(e.target.tagName)) return;
  if (['ArrowRight', 'PageDown'].includes(e.key)) jumpTo(Math.min(SCENES.length - 1, themeIdx + 1));
  if (['ArrowLeft', 'PageUp'].includes(e.key)) jumpTo(Math.max(0, themeIdx - 1));
});
const setMuteLabel = () => { $('mute').textContent = isMuted() ? tr('nav.soundoff') : tr('nav.sound'); };
$('mute').onclick = () => { toggleMute(); setMuteLabel(); };

/* ------------------------------------------------------------------ *
 *  Shop info: open/closed badge, hours, address, announcement, SEO data
 * ------------------------------------------------------------------ */
$('igLink').href = SHOP.instagram.url || BRAND.instagram;
function renderStatus() {
  const st = openStatus(SHOP), badge = $('openBadge');
  badge.hidden = !st; if (!st) { $('hoursNow').textContent = ''; return; }
  badge.innerHTML = `<i class="dot ${st.open ? 'on' : ''}"></i>${statusText(st)}`;
  $('hoursNow').textContent = statusText(st);
}
function renderShopInfo() {
  $('addrTxt').textContent = SHOP.address || tr('end.addrv');
  const ds = days('short'), order = [1, 2, 3, 4, 5, 6, 0];
  $('hoursList').innerHTML = DAYS.some(d => SHOP.hours[d]) ? order.map(d => `<li><span>${ds[d]}</span><span>${SHOP.hours[DAYS[d]] ? SHOP.hours[DAYS[d]].join(' – ') : tr('closed')}</span></li>`).join('') : `<li>${tr('end.hoursv')}</li>`;
  const map = SHOP.mapsUrl || (SHOP.address ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(SHOP.address) : '');
  $('mapLink').hidden = !map; if (map) $('mapLink').href = map;
  const an = L(SHOP.announcement); $('announce').hidden = !an; $('announce').textContent = an || '';
}
setInterval(renderStatus, 60000);
(function seoData() {
  const ld = { '@context': 'https://schema.org', '@type': 'IceCreamShop', name: 'Capriso — Passione di Gelato', url: location.origin, sameAs: [SHOP.instagram.url || BRAND.instagram] };
  if (SHOP.address) ld.address = SHOP.address; if (SHOP.phone) ld.telephone = SHOP.phone;
  const spec = DAYS.filter(d => SHOP.hours[d]).map(d => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: d[0].toUpperCase() + d.slice(1), opens: SHOP.hours[d][0], closes: SHOP.hours[d][1] }));
  if (spec.length) ld.openingHoursSpecification = spec;
  const el = document.createElement('script'); el.type = 'application/ld+json'; el.textContent = JSON.stringify(ld); document.head.append(el);
})();

/* ------------------------------------------------------------------ *
 *  Requests (gift cards, events, newsletter): endpoint → WhatsApp → email → demo
 * ------------------------------------------------------------------ */
async function sendRequest(kind, fields) {
  const R = SHOP.requests, payload = { kind, lang, page: location.href, ...fields };
  const text = `[${kind}]\n` + Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
  try {
    if (R.endpoint) { const r = await fetch(R.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) }); if (!r.ok) throw 0; toast(tr('r.sent')); }
    else if (R.whatsapp || SHOP.whatsapp) { window.open(`https://wa.me/${R.whatsapp || SHOP.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); toast(tr('r.sent')); }
    else if (R.email || SHOP.email) { location.href = `mailto:${R.email || SHOP.email}?subject=${encodeURIComponent('Capriso — ' + kind)}&body=${encodeURIComponent(text)}`; toast(tr('r.sent')); }
    else { console.info('[demo request]', payload); toast(tr('r.demo')); }
    return true;
  } catch { toast(tr('r.error')); return false; }
}

/* ------------------------------------------------------------------ *
 *  Modals: loyalty card, gift cards, events, newsletter
 * ------------------------------------------------------------------ */
const modalEl = $('modal'), mBody = $('mBody');
const closeModal = () => { modalEl.classList.remove('open'); modalEl.setAttribute('aria-hidden', 'true'); };
const field = (name, label, type = 'text', extra = '') => `<label>${label}<input name="${name}" type="${type}" ${extra}></label>`;
async function openModal(kind) {
  let html = '';
  if (kind === 'gift') html = `<h3>${tr('g.title')}</h3><p>${tr('g.lead')}</p><form data-kind="gift">
    <label>${tr('g.amount')}<span class="amounts">${[10, 20, 30, 50].map((v, i) => `<label class="amt"><input type="radio" name="amount" value="${v}€" ${i === 1 ? 'checked' : ''}><span>${v} €</span></label>`).join('')}</span></label>
    ${field('to', tr('g.to'))}${field('from', tr('g.from'))}<label>${tr('g.msg')}<textarea name="message" rows="2"></textarea></label>${field('contact', tr('g.email'), 'text', 'required')}<button class="btn big" type="submit">${tr('m.send')}</button></form>`;
  if (kind === 'events') html = `<h3>${tr('e.title')}</h3><p>${tr('e.lead')}</p><form data-kind="events">
    <label>${tr('e.type')}<select name="type">${[1, 2, 3, 4].map(i => `<option>${tr('e.t' + i)}</option>`).join('')}</select></label>
    <div class="two">${field('date', tr('e.date'), 'date')}${field('guests', tr('e.guests'), 'number', 'min="1"')}</div>
    ${field('contact', tr('e.contact'), 'text', 'required')}<label>${tr('e.msg')}<textarea name="message" rows="3"></textarea></label><button class="btn big" type="submit">${tr('m.send')}</button></form>`;
  if (kind === 'news') html = `<h3>${tr('n.title')}</h3><p>${tr('n.lead')}</p><form data-kind="newsletter">${field('email', tr('n.email'), 'email', 'required')}<button class="btn big" type="submit">${tr('m.send')}</button></form>`;
  if (kind === 'loyalty') html = loyaltyHTML();
  mBody.innerHTML = html; modalEl.classList.add('open'); modalEl.setAttribute('aria-hidden', 'false'); sfx.pop(520);
  if (kind === 'loyalty') wireLoyalty();
}
function loyaltyHTML() {
  const n = SHOP.loyalty.every, a = +(localStorage.getItem('capriso.stamps') || 0);
  return `<h3>${tr('l.title')}</h3><p>${tr('l.lead', { n })}</p>
    <div class="stamps">${Array.from({ length: n }, (_, i) => `<i class="${i < a ? 'on' : ''}">${i === n - 1 ? '★' : ''}</i>`).join('')}</div>
    <p class="count">${a >= n ? `<b>${tr('l.free')}</b>` : tr('l.count', { a, n })}</p>
    <div class="qr"><canvas id="qr" width="180" height="180"></canvas><small>${tr('l.qr')}</small></div>
    <details class="staff"><summary>${tr('l.staff')}</summary><div class="two"><input id="pin" type="password" placeholder="${tr('l.pin')}" inputmode="numeric"><button class="btn small" id="stampBtn" type="button">${a >= n ? tr('l.redeem') : tr('l.stamp')}</button></div></details>`;
}
async function wireLoyalty() {
  const QR = (await import('qrcode')).default, url = SHOP.loyalty.url || location.origin + location.pathname + '?carte=1';
  QR.toCanvas($('qr'), url, { margin: 1, width: 180, color: { dark: '#2b1a1f', light: '#ffffff' } });
  $('stampBtn').onclick = () => {
    if ($('pin').value !== String(SHOP.loyalty.pin)) { $('pin').value = ''; return toast(tr('l.badpin')); }
    const n = SHOP.loyalty.every; let a = +(localStorage.getItem('capriso.stamps') || 0);
    a = a >= n ? 0 : a + 1; localStorage.setItem('capriso.stamps', a); sfx.chime(a >= n ? 3 : 1); mBody.innerHTML = loyaltyHTML(); wireLoyalty();
    mBody.querySelector('.staff').open = true;
  };
}
document.addEventListener('click', e => {
  const m = e.target.closest('[data-modal]'); if (m) return openModal(m.dataset.modal);
  if (e.target.closest('[data-close]')) closeModal();
});
mBody.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, data = Object.fromEntries(new FormData(f)); const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  if (await sendRequest(f.dataset.kind, data)) { sfx.chime(3); closeModal(); } btn.disabled = false;
});
if (new URLSearchParams(location.search).has('carte') && SHOP.loyalty.enabled) setTimeout(() => openModal('loyalty'), 1600);

/* ------------------------------------------------------------------ *
 *  Scene UIs
 * ------------------------------------------------------------------ */
const vet = stations[1];
vet.onChange = () => {
  const names = vet.cup.map(s => s.flavor.name); $('cupCount').textContent = names.length;
  $('cupList').textContent = names.length ? names.join(' · ') : tr('cup.empty');
};
$('cupClear').onclick = () => vet.clear();
$('cupShare').onclick = async () => {
  const names = vet.cup.map(x => x.flavor.name); if (!names.length) return toast(tr('cup.pick'));
  const text = tr('cup.sharetext', { x: names.join(' · ') });
  try { if (navigator.share) await navigator.share({ title: 'Capriso', text, url: location.origin }); else { await navigator.clipboard.writeText(text + ' ' + location.origin); toast(tr('cup.shared')); } } catch {}
  ctx.burst(camera.localToWorld(new THREE.Vector3(1.8, -0.6, -4)), 70); sfx.chime(3);
};

const lab = stations[2];
FLAVORS.slice(0, 7).forEach((f, i) => {
  const b = document.createElement('button'); b.className = 'chip' + (i === 0 ? ' on' : ''); b.dataset.cursor = 'Pour';
  b.innerHTML = `<i style="background:${f.color}"></i>${f.name}`;
  b.onclick = () => { lab.setFlavor(i); document.querySelectorAll('#labChips .chip').forEach((c, k) => c.classList.toggle('on', k === i)); sfx.pop(350 + i * 50); };
  $('labChips').append(b);
});

const fmts = stations[3];
function renderFormat(i, anim) {
  const f = FORMATS[i], box = document.querySelector('.fm');
  $('fmIdx').textContent = '0' + (i + 1); $('fmName').textContent = f.name; $('fmSub').textContent = L(f.sub); $('fmDesc').textContent = L(f.desc);
  if (anim) { box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); }
}
fmts.onSelect = i => renderFormat(i, true);
const goFormat = i => scrollTo({ top: dwellStart[3] + ((clamp(i, 0, FORMATS.length - 1) + 0.5) / FORMATS.length) * dwellLen[3], behavior: RM ? 'instant' : 'smooth' });
$('fmPrev').onclick = () => goFormat(fmts.sel - 1); $('fmNext').onclick = () => goFormat(fmts.sel + 1);

const ing = stations[4], WCOL = ['#6f8f45', '#8a5a30', '#d9a800', '#d8153f', '#3b2314']; let ingIdx = 0;
function renderIng(i, anim) {
  $('ingWord').textContent = L(INGREDIENTS[i].word); $('ingWord').style.color = WCOL[i]; $('ingLine').textContent = L(INGREDIENTS[i].line);
  if (anim) { const box = document.querySelector('.ing'); box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); sfx.tick(); }
}
ing.onWord = i => { ingIdx = i; renderIng(i, true); };

/* language */
function refreshAll() {
  setMuteLabel(); $('langBtn').textContent = lang === 'fr' ? 'EN' : 'FR';
  buildNav(); renderFormat(fmts.sel, false); renderIng(ingIdx, false); vet.onChange(); renderStatus(); renderShopInfo(); vet.refreshBadge?.(); ctx.setTip(null);
}
$('langBtn').onclick = () => { setLang(lang === 'fr' ? 'en' : 'fr'); sfx.pop(600); };
onLang(refreshAll);
applyStatic(); refreshAll();

/* ------------------------------------------------------------------ *
 *  Cursor
 * ------------------------------------------------------------------ */
const cursorEl = $('cursor'), cs = cursorEl.querySelector('span'); let cx = -100, cy = -100;
document.addEventListener('pointerover', e => { domCursor = e.target.closest?.('button,a,[data-cursor]') ? '' : null; });
const CUR = { scoop: 'Scoop', full: 'Full', stir: 'Stir', soldout: 'Soldout', view: 'View' };

/* ------------------------------------------------------------------ *
 *  Main loop
 * ------------------------------------------------------------------ */
const clock = new THREE.Clock(), dummy = new THREE.Object3D();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime; uTime.value = t;

  // smooth scroll + velocity
  smoothY += (scrollY - smoothY) * (1 - Math.exp(-dt * 7)); ctx.scrollVel = clamp((smoothY - lastSmooth), -120, 120); lastSmooth = smoothY;
  input.sx += (input.x - input.sx) * 0.06; input.sy += (input.y - input.sy) * 0.06;

  // locate + pose
  const loc = locate(smoothY); let floatIdx, speedKick = 0;
  if (loc.kind === 'dwell') {
    const s = stations[loc.i]; s.camAt(loc.f, fit, cam); cam.pos.add(s.anchor); cam.look.add(s.anchor); floatIdx = loc.i; setDom(loc.i);
  } else {
    const A = stations[loc.a], B = stations[loc.b]; A.camAt(1, fit, pA); B.camAt(0, fit, pB); pA.pos.add(A.anchor); pA.look.add(A.anchor); pB.pos.add(B.anchor); pB.look.add(B.anchor);
    const e = easeInOut(loc.f); cam.pos.lerpVectors(pA.pos, pB.pos, e); cam.look.lerpVectors(pA.look, pB.look, e); cam.fov = pA.fov + (pB.fov - pA.fov) * e;
    perp.set(-(pB.pos.z - pA.pos.z), 0, pB.pos.x - pA.pos.x).normalize().multiplyScalar(Math.sin(Math.PI * e) * (loc.a % 2 ? 7 : -7)); cam.pos.add(perp); cam.pos.y += Math.sin(Math.PI * e) * 1.6;
    speedKick = Math.sin(Math.PI * loc.f); floatIdx = loc.a + e; setDom(loc.f > 0.62 ? loc.b : -1);
  }
  camera.position.copy(cam.pos); camera.position.x += input.sx * 0.45; camera.position.y += input.sy * 0.25;
  lookV.copy(cam.look); camera.lookAt(lookV);
  if (loc.kind === 'move' && !RM) camera.rotateZ(Math.sin(Math.PI * easeInOut(loc.f)) * (loc.a % 2 ? 0.1 : -0.1));
  const fov = cam.fov + (RM ? 0 : speedKick * 14); if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

  // background / fog blend
  const i0 = Math.floor(floatIdx), i1 = Math.min(stations.length - 1, i0 + 1), tf = floatIdx - i0;
  tmpC.copy(stations[i0].bg).lerp(stations[i1].bg, tf); scene.background.copy(tmpC); scene.fog.color.copy(tmpC);
  scene.fog.near = 28 + (stations[i0].cfg.id === 'ingredients' ? 20 : 0);

  // stations
  stCursor = null; ctx.setTip && 0;
  stations.forEach((s, i) => {
    const vis = Math.abs(i - floatIdx) < 0.999; s.group.visible = vis; if (!vis) return;
    const inDwell = loc.kind === 'dwell', f = inDwell ? (i < loc.i ? 1 : i > loc.i ? 0 : loc.f) : (i <= loc.a ? 1 : 0);
    s.update({ dt, t, f, active: inDwell && i === loc.i, fit });
  });

  // confetti
  bp.forEach((b, i) => {
    if (b.life > 0) { b.life -= dt; b.v.y -= 8 * dt; b.p.addScaledVector(b.v, dt); dummy.position.copy(b.p); dummy.rotation.set(b.r.x * t, b.r.y * t, b.r.z * t); dummy.scale.setScalar(Math.min(1, b.life * 2)); }
    else dummy.position.set(0, -999, 0);
    dummy.updateMatrix(); burst.setMatrixAt(i, dummy.matrix);
  });
  burst.instanceMatrix.needsUpdate = true;

  // cursor
  cx += (px - cx) * 0.22; cy += (py - cy) * 0.22; cursorEl.style.transform = `translate(${cx}px,${cy}px)`;
  const raw = stCursor ? CUR[stCursor] || stCursor : domCursor, label = raw === null ? null : curLabel(raw); cs.textContent = label || '';
  cursorEl.classList.toggle('label', !!label); cursorEl.classList.toggle('hover', label === '');

  input.vx *= 0.6; input.clicked = false;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

resize(); setDom(0);
window.__gelato = { jumpTo, dwellStart, dwellLen, total: () => total };
requestAnimationFrame(frame);
setTimeout(() => $('loader').classList.add('hide'), 1300);
