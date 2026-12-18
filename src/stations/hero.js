import * as THREE from 'three';
import { FLAVORS, SPRINKLES } from '../config.js';
import { mottleTexture, lerp } from '../materials.js';
import { sfx } from '../audio.js';

/** Scene 0 — a living cloud of gelato scoops that flees from your cursor and explodes on click. */
export function createHero(ctx) {
  const group = new THREE.Group();
  const N = 78;
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 36, 28),
    new THREE.MeshPhysicalMaterial({ map: mottleTexture(), roughness: 0.55, clearcoat: 0.18, clearcoatRoughness: 0.5 }), N);
  const home = [], pos = [], vel = [], sc = [], ph = [];
  const cols = FLAVORS.map(f => new THREE.Color(f.color));
  for (let i = 0; i < N; i++) {
    const a = Math.random() * 6.283, r = 1.0 + Math.pow(Math.random(), 0.8) * 3.7, y = (Math.random() - 0.5) * 6.5;
    const h = new THREE.Vector3(4.3 + Math.cos(a) * r * 0.95, y * (1 - r / 14), -4.5 + Math.sin(a) * r * 0.9);
    home.push(h); pos.push(h.clone().add(new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, -12)));
    vel.push(new THREE.Vector3()); sc.push(0.2 + Math.random() * 0.45 + (i < 6 ? 0.35 : 0)); ph.push(Math.random() * 6.28);
    im.setColorAt(i, cols[i % cols.length].clone().offsetHSL(0, 0, (Math.random() - 0.5) * 0.05));
  }
  im.frustumCulled = false; group.add(im);

  // drifting sprinkles
  const SP = 150, spr = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.02, 0.12, 2, 5), new THREE.MeshStandardMaterial({ roughness: 0.5 }), SP);
  const sp = [];
  for (let i = 0; i < SP; i++) { sp.push({ x: (Math.random() - 0.5) * 22, y: (Math.random() - 0.5) * 12, z: -4 + Math.random() * 9, s: 0.3 + Math.random(), r: Math.random() * 6 }); spr.setColorAt(i, new THREE.Color(SPRINKLES[i % 6])); }
  spr.frustumCulled = false; group.add(spr);

  const d = new THREE.Object3D(), P = new THREE.Vector3(), O = new THREE.Vector3(), D = new THREE.Vector3();
  let clickGate = false;

  return {
    group, anchor: new THREE.Vector3(0, 0, 0), bg: new THREE.Color('#ffe6d6'),
    camAt(f, fit, out) { out.pos.set(0, 0.2, lerp(10.5, 8.6, f) * fit); out.look.set(1.2, 0, 0); out.fov = 38; },
    update({ dt, t, active }) {
      // cursor point on the z=0 plane
      const ray = ctx.ray(ctx.input.x, ctx.input.y); O.copy(ray.ray.origin); D.copy(ray.ray.direction);
      const k = -O.z / D.z; P.copy(O).addScaledVector(D, k);
      const clicked = active && ctx.input.clicked;
      const scrollKick = ctx.scrollVel * 0.02;
      for (let i = 0; i < N; i++) {
        const p = pos[i], v = vel[i], h = home[i];
        const hx = h.x + Math.sin(t * 0.5 + ph[i]) * 0.35, hy = h.y + Math.cos(t * 0.45 + ph[i] * 1.3) * 0.4;
        v.x += (hx - p.x) * 4.5 * dt; v.y += (hy - p.y) * 4.5 * dt; v.z += (h.z - p.z) * 4.5 * dt;
        if (ctx.input.over || ctx.input.down) {
          const dx = p.x - P.x, dy = p.y - P.y, dist = Math.hypot(dx, dy);
          const R = 2.8 + sc[i];
          if (dist < R) { const f = Math.pow(1 - dist / R, 2) * 70 * dt; v.x += (dx / (dist + 0.01)) * f; v.y += (dy / (dist + 0.01)) * f; v.z -= f * 0.3; }
          if (clicked && dist < 5) { const f = (1 - dist / 5) * 14; v.x += (dx / (dist + 0.01)) * f; v.y += (dy / (dist + 0.01)) * f; v.z += f * 0.5; }
        }
        v.y += scrollKick * (0.5 + (i % 5) * 0.2);
        v.multiplyScalar(Math.pow(0.06, dt)); p.addScaledVector(v, dt);
        const sq = 1 + Math.min(0.12, v.length() * 0.012);
        d.position.copy(p); d.scale.set(sc[i] / Math.sqrt(sq), sc[i] * sq, sc[i] / Math.sqrt(sq)); d.rotation.set(0, t * 0.1 + ph[i], 0);
        d.updateMatrix(); im.setMatrixAt(i, d.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
      if (clicked) { sfx.pop(300 + Math.random() * 300); ctx.burst?.(P, 30); }
      for (let i = 0; i < SP; i++) {
        const s = sp[i]; s.y -= (0.12 + Math.abs(ctx.scrollVel) * 0.04) * s.s * dt; if (s.y < -6) s.y = 6;
        d.position.set(s.x + ctx.input.x * s.s * 0.6, s.y, s.z); d.rotation.set(t * s.s + s.r, t * 0.6 * s.s, s.r); d.scale.setScalar(1); d.updateMatrix(); spr.setMatrixAt(i, d.matrix);
      }
      spr.instanceMatrix.needsUpdate = true;
    },
  };
}
