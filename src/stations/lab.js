import * as THREE from 'three';
import { FLAVORS } from '../config.js';
import { glowTexture, uTime, lerp, clamp } from '../materials.js';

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

/** Scene 2 — the churn. A vessel of swirling gelato you can stir with the pointer; flavors change the swirl. */
export function createLab(ctx) {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#cfd6dc', metalness: 1, roughness: 0.22, side: THREE.DoubleSide });
  const prof = [[0, -1.9], [2.2, -1.9], [3.0, -1.6], [3.45, -0.8], [3.5, 0.2], [3.38, 0.24], [3.3, 0.0], [3.3, -0.6], [0, -0.6]].map(([x, y]) => new THREE.Vector2(x, y));
  const vessel = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), steel); group.add(vessel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.08, 16, 96), steel); rim.rotation.x = Math.PI / 2; rim.position.y = 0.22; group.add(rim);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.5, 64), new THREE.MeshStandardMaterial({ color: '#17383e', roughness: 0.5, metalness: 0.4 })); base.position.y = -2.15; group.add(base);

  const uni = { uTime, uStir: { value: 0 }, uSwirl: { value: 1 }, uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uA: { value: new THREE.Color(FLAVORS[0].color) }, uB: { value: new THREE.Color('#fff1d8') }, uC: { value: new THREE.Color(FLAVORS[0].fleck) } };
  const disc = new THREE.Mesh(new THREE.CircleGeometry(3.25, 96), new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = -0.12; group.add(disc);

  // paddle
  const paddle = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.6, 16), steel); shaft.position.y = 1.9; paddle.add(shaft);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group(); arm.rotation.y = (i / 3) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.1, 0.14), steel); bar.position.set(1.35, 0.15, 0); arm.add(bar);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.5, 0.06), steel); blade.position.set(2.6, 0.0, 0); blade.rotation.y = 0.5; arm.add(blade);
    paddle.add(arm);
  }
  paddle.position.y = -0.05; group.add(paddle);
  const gantry = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.7, 24), new THREE.MeshStandardMaterial({ color: '#17383e', metalness: 0.6, roughness: 0.4 })); gantry.position.y = 4.4; group.add(gantry);

  // cold mist
  const M = 90, mp = new Float32Array(M * 3), mi = [];
  for (let i = 0; i < M; i++) { mi.push({ a: Math.random() * 6.28, r: Math.random() * 3.1, y: Math.random() * 4, s: 0.2 + Math.random() * 0.4 }); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const mist = new THREE.Points(mg, new THREE.PointsMaterial({ map: glowTexture('rgba(190,255,240,.5)', 'rgba(190,255,240,0)'), size: 0.9, opacity: 0.6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); mist.frustumCulled = false; group.add(mist);

  const spot = new THREE.SpotLight('#bffff0', 55, 22, 0.8, 1, 1.6); spot.position.set(0, 9, 2); spot.target.position.set(0, 0, 0); group.add(spot, spot.target);
  const target = { a: new THREE.Color(FLAVORS[0].color), b: new THREE.Color('#fff1d8'), c: new THREE.Color(FLAVORS[0].fleck) };
  let speed = 0.7, hovering = false;
  const api = {
    group, anchor: new THREE.Vector3(0, 0, -105), bg: new THREE.Color('#0d2a2f'),
    camAt(f, fit, out) { const th = lerp(-0.55, 0.85, f), R = 10.5 * fit, h = lerp(6.2, 3.6, f); const sx = fit > 1 ? 0 : -3.4; out.pos.set(sx + Math.sin(th) * R, h, Math.cos(th) * R); out.look.set(sx, -0.6, 0); out.fov = 40; },
    setFlavor(i) { const f = FLAVORS[i]; target.a.set(f.color); target.c.set(f.fleck); target.b.set(f.color).lerp(new THREE.Color('#fff4e2'), 0.6); },
    update({ dt, t, active }) {
      uni.uA.value.lerp(target.a, 1 - Math.pow(0.02, dt)); uni.uB.value.lerp(target.b, 1 - Math.pow(0.02, dt)); uni.uC.value.lerp(target.c, 1 - Math.pow(0.02, dt));
      hovering = false;
      if (active && ctx.input.over) {
        const hit = ctx.ray(ctx.input.x, ctx.input.y).intersectObject(disc, false)[0];
        if (hit) { hovering = true; uni.uMouse.value.set((hit.uv.x - 0.5) * 2, (hit.uv.y - 0.5) * 2); if (ctx.input.down) uni.uStir.value += ctx.input.vx * 0.012; }
      }
      ctx.setCursor?.(hovering ? 'stir' : null);
      uni.uHover.value += ((hovering ? 1 : 0) - uni.uHover.value) * 0.1;
      const want = 0.7 + Math.abs(ctx.scrollVel) * 0.08 + (hovering && ctx.input.down ? 2 : 0); speed += (want - speed) * 0.05;
      uni.uSwirl.value = 0.8 + speed * 0.5; paddle.rotation.y -= dt * speed; uni.uStir.value -= dt * speed * 0.35;
      for (let i = 0; i < M; i++) { const m = mi[i]; m.y += dt * m.s; if (m.y > 4) m.y = 0.5; m.a += dt * 0.1; mp[i * 3] = Math.cos(m.a) * m.r; mp[i * 3 + 1] = m.y - 0.2; mp[i * 3 + 2] = Math.sin(m.a) * m.r; }
      mg.attributes.position.needsUpdate = true; vessel.rotation.y = t * 0.02;
    },
  };
  return api;
}
