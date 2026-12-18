import * as THREE from 'three';
import { FORMATS, FLAVORS, SPRINKLES } from '../config.js';
import { createScoop, lerp } from '../materials.js';
import { buildFormat } from './formats.js';

/** Scene 5 — a gelato planet with every format in orbit. */
export function createFinale(ctx) {
  const group = new THREE.Group(), planet = new THREE.Group(); planet.position.set(2.9, 0, 0); group.add(planet);
  // neapolitan-banded texture
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  ['#a9c97a', '#fff1d8', '#ff7a9a', '#6b3a26', '#ffe55c'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 52, 512, 52); });
  g.globalAlpha = 0.14; for (let i = 0; i < 400; i++) { g.fillStyle = Math.random() > 0.5 ? '#fff' : '#000'; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 12, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(2.7, 96, 64), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5, clearcoat: 0.2 })); planet.add(globe);
  // sprinkle ring
  const SP = 260, spr = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.03, 0.2, 2, 6), new THREE.MeshStandardMaterial({ roughness: 0.4 }), SP), d = new THREE.Object3D(), sd = [];
  for (let i = 0; i < SP; i++) { sd.push({ a: Math.random() * 6.283, r: 4.2 + Math.random() * 1.6, y: (Math.random() - 0.5) * 0.5, s: 0.2 + Math.random() * 0.2, rot: Math.random() * 6 }); spr.setColorAt(i, new THREE.Color(SPRINKLES[i % 6])); }
  spr.frustumCulled = false; planet.add(spr);
  // moons = formats
  const moons = FORMATS.map((fm, i) => { const m = buildFormat(fm.id); const h = new THREE.Group(); m.obj.scale.multiplyScalar(0.4); h.add(m.obj); planet.add(h); return { h, m, a: (i / FORMATS.length) * 6.283, r: 4.4 + (i % 2) * 0.9, tilt: (i % 3 - 1) * 0.3, spd: 0.25 + (i % 3) * 0.05 }; });
  return {
    group, anchor: new THREE.Vector3(0, 0, -262), bg: new THREE.Color('#ffc7d6'),
    camAt(f, fit, out) { out.pos.set(lerp(-1, 0.6, f), lerp(0.8, 0.2, f), lerp(14, 12.5, f) * fit); out.look.set(1.2, 0, 0); out.fov = 40; },
    update({ dt, t }) {
      globe.rotation.y += dt * 0.12; spr.rotation.y -= dt * 0.05; planet.rotation.z = 0.25;
      sd.forEach((s, i) => { d.position.set(Math.cos(s.a + t * 0.12) * s.r, s.y, Math.sin(s.a + t * 0.12) * s.r); d.rotation.set(t * s.s + s.rot, s.rot, t * 0.3); d.updateMatrix(); spr.setMatrixAt(i, d.matrix); });
      spr.instanceMatrix.needsUpdate = true;
      moons.forEach(mo => { mo.a += dt * mo.spd * 0.5; mo.h.position.set(Math.cos(mo.a) * mo.r, Math.sin(mo.a * 1.3) * mo.tilt * 3, Math.sin(mo.a) * mo.r); mo.h.rotation.y += dt * 0.6; mo.m.sc.forEach(s => s.update(dt)); });
    },
  };
}
