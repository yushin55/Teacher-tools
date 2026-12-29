// 표지 3D 장면 도구: 블록 캐릭터, 소품, 조명, 렌더러
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7;
export const srand = (s) => { seed = s; };
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const t = seed / 2147483647; return b === undefined ? t * a : a + t * (b - a); };
export const pick = (list) => list[Math.floor(rnd(list.length))];

// ---- 재질·도형 ----
export const mat = (color, o = {}) => (color?.isMaterial ? color : new THREE.MeshStandardMaterial({
  color, roughness: o.rough ?? 0.72, metalness: o.metal ?? 0, emissive: o.glow ? (o.glowColor ?? color) : 0, emissiveIntensity: o.glow ?? 0,
  transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, side: o.double ? THREE.DoubleSide : THREE.FrontSide, map: o.map ?? null,
  depthWrite: o.opacity === undefined,
}));
export const gold = (o) => mat('#e2a33a', { metal: 0.75, rough: 0.32, ...o });
export const steel = (c = '#8b98a3', o) => mat(c, { metal: 0.7, rough: 0.38, ...o });
function mesh(geo, m, p = [0, 0, 0], r = [0, 0, 0], shadow = true) {
  const x = new THREE.Mesh(geo, m); x.position.set(...p); x.rotation.set(...r);
  const solid = shadow && !m.transparent; x.castShadow = solid; x.receiveShadow = true; return x;
}
export const box = (w, h, d, c, p, r, rad = 0.06, o) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(rad, w / 2.01, h / 2.01, d / 2.01)), mat(c, o), p, r);
export const cyl = (r1, r2, h, c, p, r, o, n = 40) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), mat(c, o), p, r);
export const ball = (r, c, p, o, s) => { const x = mesh(new THREE.SphereGeometry(r, 40, 28), mat(c, o), p); if (s) x.scale.set(...s); return x; };
export const ring = (r, t, c, p, rot, o, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(r, t, 18, 72, arc), mat(c, o), p, rot);
export const cone = (r, h, c, p, rot, o, n = 40) => mesh(new THREE.ConeGeometry(r, h, n), mat(c, o), p, rot);
export const lathe = (pts, c, p, r, o) => mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 56), mat(c, { double: true, ...o }), p, r);
export function extrude(pts, depth, c, p, r, o = {}) {
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: o.bevel ?? 0.03, bevelThickness: o.bevel ?? 0.03, bevelSegments: 3 });
  g.translate(0, 0, -depth / 2); return mesh(g, mat(c, o), p, r);
}
export const tube = (pts, r, c, o) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 120, r, 12), mat(c, o));
export const plane = (w, h, c, p, r, o) => mesh(new THREE.PlaneGeometry(w, h), mat(c, { double: true, ...o }), p, r);
export function group(items, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  const g = new THREE.Group(); items.flat(9).filter(Boolean).forEach((x) => g.add(x)); g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(s); return g;
}

// ---- 글자·그림 판 ----
export function drawTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
export const SERIF = '900 {}px "Noto Serif KR"', SANS = '900 {}px "Malgun Gothic", sans-serif';
export function label(text, w, h, { bg = '#f8efdc', ink = '#1f2a26', font = SANS, size = 0.62, edge, lines } = {}, p, r, o = {}) {
  const px = 512, t = drawTex(px, Math.round(px * h / w), (g, W, H) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = W * 0.035; g.strokeRect(W * 0.05, W * 0.05, W * 0.9, H - W * 0.1); }
    if (lines) lines(g, W, H);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font.replace('{}', H * size);
    const fit = Math.min(1, (W * 0.88) / g.measureText(text).width); g.translate(W / 2, H / 2 + H * size * 0.05); g.scale(fit, fit); g.fillText(text, 0, 0);
  });
  return plane(w, h, '#fff', p, r, { map: t, rough: 0.8, ...(bg ? {} : { opacity: 1 }), ...o, ...(o.glow ? { glowColor: '#fff' } : {}) });
}
// 두께 있는 카드. face(글자 또는 그리기 함수)
export function card(face, { w = 0.62, h = 0.88, bg = '#fbf3e2', ink = '#1f2a26', back = '#2d5f8f', glow = 0, size = 0.5, font = SERIF } = {}, p, r, s = 1) {
  const t = drawTex(400, Math.round(400 * h / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = ink; g.globalAlpha = 0.25; g.lineWidth = 8; g.strokeRect(22, 22, W - 44, H - 44); g.globalAlpha = 1;
    if (typeof face === 'function') return face(g, W, H);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font.replace('{}', H * size);
    const k = Math.min(1, W * 0.8 / g.measureText(face).width); g.translate(W / 2, H / 2 + H * 0.02); g.scale(k, k); g.fillText(face, 0, 0);
  });
  const m = mat('#fff', { map: t, rough: 0.6 }); if (glow) { m.emissive.set('#fff'); m.emissiveMap = t; m.emissiveIntensity = glow; }
  const f = mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.97), m, [0, 0, 0.0185]);
  return group([box(w, h, 0.034, back, [0, 0, 0], [0, 0, 0], 0.016), f], p, r, s);
}

// ---- 캐릭터 (발이 원점, 키 약 2.3) ----
function limb(from, to, t, color) {
  const d = to.clone().sub(from), g = box(t, t, d.length() + t * 0.55, color, [0, 0, 0], [0, 0, 0], t * 0.32);
  g.position.copy(from).addScaledVector(d, 0.5); g.lookAt(to); return g;
}
function arm(shoulder, hand, shirt, skin, pole, sleeve = 1) {
  const S = V(...shoulder), T = V(...hand), L = 0.44, d = T.clone().sub(S); if (d.length() > L * 1.98) T.copy(S).addScaledVector(d.normalize(), L * 1.98);
  const D = T.clone().sub(S), len = D.length(), n = D.clone().normalize(), P = V(...pole); P.addScaledVector(n, -P.dot(n)).normalize();
  const E = S.clone().addScaledVector(D, 0.5).addScaledVector(P, Math.sqrt(Math.max(0, L * L - len * len / 4)));
  const hnd = box(0.25, 0.25, 0.25, skin, T.toArray(), [0, 0, 0], 0.08); hnd.lookAt(T.clone().add(n));
  return [limb(S, E, 0.25, shirt), limb(E, T, 0.215, sleeve ? shirt : skin), hnd];
}
export function person(o = {}, p, r, s = 1) {
  const { skin = '#e9b48a', shirt = '#c8503c', pants = '#2c3a4a', hair = '#3a251c', style = 'short', mood = 'smile', look = [0, 0], tilt = 0, lean = 0,
    left = [0.62, 0.72, 0.12], right = [-0.62, 0.72, 0.12], hat, hatColor = '#7a3b2e', glasses, legs = true, shoes = '#231d1b', extra = [], headExtra = [], legPose = [0, 0], sleeve = 1 } = o;
  const H = [], dark = '#14100f';
  H.push(box(0.98, 0.9, 0.9, skin, [0, 0, 0], [0, 0, 0], 0.17));
  for (const x of [-1, 1]) {
    H.push(box(0.12, 0.24, 0.2, skin, [x * 0.52, -0.02, 0], [0, 0, 0], 0.05));
    const wide = mood === 'wow' || mood === 'scared';
    if (mood === 'joy') H.push(ring(0.085, 0.026, dark, [x * 0.22, 0.02, 0.455], [0, 0, 0], {}, Math.PI));
    else {
      if (wide) H.push(box(0.23, 0.27, 0.04, '#fffaf0', [x * 0.22, 0.06, 0.445], [0, 0, 0], 0.09));
      H.push(box(wide ? 0.11 : 0.12, wide ? 0.14 : mood === 'sly' ? 0.11 : 0.2, 0.05, dark, [x * 0.22 + look[0] * 0.05, 0.05 + look[1] * 0.05, 0.458], [0, 0, 0], 0.03));
      H.push(box(0.035, 0.05, 0.02, '#ffffff', [x * 0.22 + 0.03 + look[0] * 0.05, 0.1 + look[1] * 0.05, 0.486], [0, 0, 0], 0.01, { glow: 0.6 }));
    }
    const brow = { angry: -0.38, sly: -0.24, wow: 0.12, scared: 0.42, smile: 0.06, joy: 0.12, calm: 0 }[mood] ?? 0;
    H.push(box(0.24, 0.058, 0.06, hair, [x * 0.23, wide ? 0.3 : 0.235, 0.455], [0, 0, -x * brow], 0.025));
    H.push(box(0.15, 0.08, 0.02, '#e8775f', [x * 0.35, -0.13, 0.447], [0, 0, 0], 0.01, { opacity: 0.32 }));
  }
  H.push(box(0.13, 0.13, 0.13, skin, [0, -0.06, 0.48], [0, 0, 0], 0.05));
  if (['joy', 'shout', 'angry'].includes(mood)) H.push(box(0.36, 0.2, 0.05, '#5a1518', [0, -0.27, 0.44], [0, 0, 0], 0.08), box(0.28, 0.05, 0.03, '#fffaf0', [0, -0.2, 0.462], [0, 0, 0], 0.02), box(0.18, 0.06, 0.03, '#e06a62', [0, -0.335, 0.458], [0, 0, 0], 0.03));
  else if (mood === 'wow') H.push(box(0.17, 0.2, 0.05, '#5a1518', [0, -0.28, 0.44], [0, 0, 0], 0.075));
  else if (mood === 'scared') H.push(box(0.34, 0.1, 0.05, '#fffaf0', [0, -0.27, 0.44], [0, 0, 0], 0.03), box(0.35, 0.014, 0.055, dark, [0, -0.27, 0.442], [0, 0, 0], 0.005));
  else H.push(ring(0.13, 0.02, '#5a1f1c', [mood === 'sly' ? 0.05 : 0, -0.2, 0.455], [0, 0, Math.PI + (mood === 'sly' ? 0.35 : 0)], {}, Math.PI));
  if (glasses) for (const x of [-1, 1]) H.push(ring(0.17, 0.022, glasses, [x * 0.215, 0.05, 0.5]), box(0.09, 0.03, 0.03, glasses, [0, 0.07, 0.51]));
  if (style !== 'none') {
    H.push(box(1.05, 0.3, 0.97, hair, [0, 0.4, -0.02], [0, 0, 0], 0.13), box(1.04, 0.62, 0.32, hair, [0, 0.12, -0.35], [0, 0, 0], 0.12));
    for (const x of [-1, 1]) H.push(box(0.13, style === 'bob' || style === 'long' ? 0.86 : 0.34, 0.5, hair, [x * 0.5, style === 'bob' || style === 'long' ? 0.02 : 0.24, -0.12], [0, 0, 0], 0.06));
    if (!hat) {
      if (style === 'short') H.push(box(0.5, 0.2, 0.26, hair, [-0.2, 0.37, 0.4], [0.2, 0, 0.12], 0.08), box(0.44, 0.18, 0.24, hair, [0.24, 0.39, 0.4], [0.2, 0, -0.14], 0.08));
      if (style === 'spiky') for (let i = 0; i < 6; i++) H.push(cone(0.17, 0.42, hair, [-0.38 + i * 0.155, 0.6 + (i % 2) * 0.05, 0.12 - (i % 3) * 0.2], [0.25, 0, 0.5 - i * 0.2], {}, 5));
      if (style === 'bob' || style === 'long') H.push(box(0.98, 0.17, 0.2, hair, [0, 0.36, 0.41], [0, 0, 0], 0.07));
      if (style === 'bun') H.push(ball(0.27, hair, [0, 0.72, -0.1]), box(0.94, 0.14, 0.2, hair, [0, 0.38, 0.4], [0, 0, 0], 0.06));
    }
    if (style === 'long') H.push(box(0.92, 0.95, 0.26, hair, [0, -0.35, -0.42], [0, 0, 0], 0.12));
    if (style === 'tails') for (const x of [-1, 1]) H.push(box(0.24, 0.6, 0.24, hair, [x * 0.68, -0.08, -0.12], [0, 0, x * 0.28], 0.11), ball(0.09, '#e8b84a', [x * 0.59, 0.24, -0.12]));
    if (style === 'tails' && !hat) H.push(box(0.98, 0.15, 0.2, hair, [0, 0.37, 0.4], [0, 0, 0], 0.06));
  }
  const h = hatColor;
  if (hat === 'fedora') H.push(cyl(0.86, 0.86, 0.07, h, [0, 0.42, 0]), cyl(0.5, 0.58, 0.46, h, [0, 0.66, 0]), cyl(0.585, 0.595, 0.12, '#1d1716', [0, 0.51, 0]));
  if (hat === 'cap') H.push(box(1.08, 0.36, 1.02, h, [0, 0.44, -0.02], [0, 0, 0], 0.17), box(0.86, 0.08, 0.46, h, [0, 0.34, 0.62], [0.1, 0, 0], 0.04));
  if (hat === 'officer') H.push(cyl(0.6, 0.56, 0.24, h, [0, 0.46, 0]), cyl(0.74, 0.6, 0.18, h, [0, 0.65, 0]), box(0.86, 0.06, 0.36, '#17181c', [0, 0.38, 0.52], [0.18, 0, 0], 0.03, { rough: 0.25 }), ball(0.09, '#e2a33a', [0, 0.56, 0.6], { metal: 0.7, rough: 0.3 }), cyl(0.605, 0.605, 0.07, '#e2a33a', [0, 0.42, 0]));
  if (hat === 'top') H.push(cyl(0.8, 0.8, 0.06, h, [0, 0.44, 0]), cyl(0.56, 0.5, 0.8, h, [0, 0.84, 0]), cyl(0.52, 0.51, 0.15, '#b7352f', [0, 0.54, 0]));
  if (hat === 'beanie') H.push(box(1.1, 0.44, 1.04, h, [0, 0.45, -0.02], [0, 0, 0], 0.2), box(1.14, 0.18, 1.08, '#f3e7d0', [0, 0.27, -0.02], [0, 0, 0], 0.08), ball(0.16, '#f3e7d0', [0, 0.76, 0]));
  if (hat === 'helmet') H.push(box(1.14, 0.42, 1.08, h, [0, 0.42, 0], [0, 0, 0], 0.2), box(1.26, 0.07, 1.24, h, [0, 0.27, 0.04], [0, 0, 0], 0.03), box(0.16, 0.12, 1.02, h, [0, 0.63, 0], [0, 0, 0], 0.05));
  if (hat === 'visor') H.push(box(1.06, 0.14, 0.98, '#e9dcc0', [0, 0.3, 0], [0, 0, 0], 0.05), box(0.9, 0.05, 0.5, h, [0, 0.29, 0.66], [0.22, 0, 0], 0.02));
  if (hat === 'pirate') H.push(extrude([[-0.86, 0], [0.86, 0], [0.62, 0.36], [0.22, 0.5], [0, 0.66], [-0.22, 0.5], [-0.62, 0.36]], 0.12, h, [0, 0.3, 0.32], [-0.12, 0, 0]), box(1.04, 0.36, 0.9, h, [0, 0.44, -0.08], [0, 0, 0], 0.14), ball(0.12, '#f6ecd8', [0, 0.6, 0.38]), box(0.34, 0.05, 0.05, '#f6ecd8', [0, 0.45, 0.42], [0, 0, 0.5], 0.02), box(0.34, 0.05, 0.05, '#f6ecd8', [0, 0.45, 0.42], [0, 0, -0.5], 0.02));
  if (hat === 'hood') H.push(box(1.2, 1.1, 0.94, h, [0, 0.06, -0.2], [0, 0, 0], 0.26), box(1.22, 0.24, 0.42, h, [0, 0.5, 0.2], [0.14, 0, 0], 0.1), box(0.2, 1.0, 0.42, h, [-0.55, 0.02, 0.14], [0, 0, 0], 0.09), box(0.2, 1.0, 0.42, h, [0.55, 0.02, 0.14], [0, 0, 0], 0.09), cone(0.34, 0.5, h, [0, 0.62, -0.46], [-0.9, 0, 0]));
  if (hat === 'goggles') H.push(box(1.1, 0.11, 1.0, '#2a2320', [0, 0.29, -0.02], [0, 0, 0], 0.04), ...[-1, 1].flatMap((x) => [cyl(0.2, 0.2, 0.14, h, [x * 0.23, 0.31, 0.5], [Math.PI / 2, 0, 0], { metal: 0.6, rough: 0.35 }), cyl(0.15, 0.15, 0.15, '#9fe6ff', [x * 0.23, 0.31, 0.505], [Math.PI / 2, 0, 0], { rough: 0.1, glow: 0.35 })]));
  if (hat === 'phones') H.push(ring(0.62, 0.05, h, [0, 0.1, 0], [0, 0, 0], {}, Math.PI), ...[-1, 1].map((x) => box(0.17, 0.4, 0.4, h, [x * 0.6, 0, 0], [0, 0, 0], 0.08)));
  const head = group([...H, ...headExtra], [0, 1.88, 0.05], [-look[1] * 0.28, look[0] * 0.5, tilt]);
  const body = [box(0.84, 0.86, 0.54, shirt, [0, 1.02, 0], [0, 0, 0], 0.17), box(0.3, 0.16, 0.3, skin, [0, 1.46, 0.02], [0, 0, 0], 0.05)];
  body.push(...arm([0.42, 1.28, 0], left, shirt, skin, [0.7, -0.5, -0.5], sleeve), ...arm([-0.42, 1.28, 0], right, shirt, skin, [-0.7, -0.5, -0.5], sleeve));
  const top = group([head, ...body, ...extra], [0, 0, 0], [lean, 0, 0]);
  const low = !legs ? [] : [-1, 1].flatMap((x, i) => [group([box(0.32, 0.6, 0.36, pants, [0, -0.26, 0], [0, 0, 0], 0.1), box(0.36, 0.2, 0.54, shoes, [0, -0.55, 0.08], [0, 0, 0], 0.08)], [x * 0.21, 0.66, 0], [legPose[i], 0, 0])]);
  return group([top, ...low], p, r, s);
}

// ---- 배경 소품 ----
export function room({ floor = '#5b3b2a', wall = '#26352f', w = 16, h = 8, d = 12, planks = true, side = true, trim = '#3d271c' } = {}) {
  const g = [box(w, 0.2, d, floor, [0, -0.1, 0], [0, 0, 0], 0.01), box(w, h, 0.2, wall, [0, h / 2, -d / 2], [0, 0, 0], 0.01), box(w, 0.4, 0.3, trim, [0, 0.2, -d / 2 + 0.1])];
  if (planks) for (let i = 0; i < 14; i++) g.push(box(w / 14 - 0.03, 0.03, d, new THREE.Color(floor).multiplyScalar(0.86 + rnd(0.3)), [-w / 2 + (i + 0.5) * w / 14, 0.01, 0], [0, 0, 0], 0.01));
  if (side) for (const x of [-1, 1]) g.push(box(0.2, h, d, wall, [x * w / 2, h / 2, 0], [0, 0, 0], 0.01));
  return group(g);
}
export const beam = (from, to, r, color, strength = 0.16, r0 = 0.04) => { // 빛줄기
  const a = V(...from), b = V(...to), len = a.distanceTo(b), g = new THREE.CylinderGeometry(r0, r, len, 48, 1, true); g.translate(0, -len / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, k: { value: strength }, L: { value: len } },
    vertexShader: 'varying float t;varying vec3 n,v;uniform float L;void main(){t=-position.y/L;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying float t;varying vec3 n,v;uniform vec3 c;uniform float k;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(c*k*f*pow(1.-t,1.3),1.);}' });
  const x = new THREE.Mesh(g, m); x.position.copy(a); x.quaternion.setFromUnitVectors(V(0, -1, 0), b.sub(a).normalize()); return x;
};
export const halo = (color, size, p, k = 0.8) => { // 번지는 빛
  const t = drawTex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color(color).multiplyScalar(k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); s.scale.setScalar(size); s.position.set(...p); return s;
};
export const puff = (x, y, z, r, c = '#f3ead9', n = 7, o) => Array.from({ length: n }, () => ball(r * rnd(0.55, 1), c, [x + rnd(-r, r), y + rnd(-r * 0.5, r * 0.6), z + rnd(-r, r) * 0.6], { rough: 1, ...o }));
export const sky = (top, mid, low) => { // 하늘
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 d;uniform vec3 a,b,c;void main(){float y=normalize(d).y;gl_FragColor=vec4(y>.0?mix(b,a,smoothstep(0.,.55,y)):mix(b,c,smoothstep(0.,-.2,y)),1.);}' });
  return new THREE.Mesh(new THREE.SphereGeometry(90, 40, 24), m);
};
export const stars = (n = 260, r = 70, c = '#fff') => { const g = []; for (let i = 0; i < n; i++) { const a = rnd(Math.PI * 2), e = rnd(-0.2, 1.3); g.push(ball(rnd(0.05, 0.17), c, [Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], { glow: rnd(1, 4) })); g.at(-1).castShadow = false; } return g; };

// ---- 렌더러: 빛과 카메라를 조금씩 흔들며 여러 번 그려 평균을 냅니다 (부드러운 그림자·주변광 차폐·심도) ----
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
// def.over 장면과 달라진 곳(과 그 둘레 4px)만 남기고 투명하게. 같은 자리에 겹쳐 그릴 장면의 용량을 줄입니다
const under = new Map();
async function onlyChanged(canvas, def) {
  if (!under.has(def.over)) under.set(def.over, await render({ ...def.over, crop: def.crop, quality: 1 }));
  const img = new Image(); img.src = under.get(def.over); await img.decode();
  const { width: w, height: h } = canvas, c = document.createElement('canvas'), g = canvas.getContext('2d'), q = c.getContext('2d'); c.width = w; c.height = h; q.drawImage(img, 0, 0);
  const now = g.getImageData(0, 0, w, h), a = now.data, b = q.getImageData(0, 0, w, h).data, keep = new Uint8Array(w * h), r = 4;
  for (let i = 0; i < w * h; i++) if ([0, 1, 2, 3].some((k) => Math.abs(a[i * 4 + k] * (k < 3 ? a[i * 4 + 3] / 255 : 1) - b[i * 4 + k] * (k < 3 ? b[i * 4 + 3] / 255 : 1)) > 9)) {
    const x = i % w, y = (i - x) / w; for (let v = Math.max(0, y - r); v <= Math.min(h - 1, y + r); v++) keep.fill(1, v * w + Math.max(0, x - r), v * w + Math.min(w, x + r + 1));
  }
  for (let i = 0; i < w * h; i++) if (!keep[i]) a.fill(0, i * 4, i * 4 + 4);
  g.putImageData(now, 0, 0);
}
// def.alpha: 배경을 투명하게 · def.crop: [x, y, 너비, 높이] 만 잘라 저장
// def.raw: 그림 파일 대신 캔버스를 그대로 돌려줌 (keep 과 함께, 다음 장을 그리기 전에 써야 함) · userData.still 인 물건은 장마다 다시 쓰므로 버리지 않음
// keep: 영상처럼 여러 장을 이어 그릴 때 렌더러를 다시 만들지 않게 담아 두는 그릇 ({} 를 넘기면 채워 씀)
export async function render(def, { W = def.W ?? 1280, H = def.H ?? 800, N = 96, keep } = {}) {
  srand(def.seed ?? 11);
  const renderer = keep?.renderer ?? new THREE.WebGLRenderer({ antialias: false, alpha: !!def.alpha, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(); scene.background = def.alpha ? null : new THREE.Color(def.bg ?? '#0d1714');
  const envMap = keep?.env ?? new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = envMap; if (keep) Object.assign(keep, { renderer, env: envMap }); scene.environmentIntensity = def.env ?? 0.22;
  if (def.fog) scene.fog = new THREE.Fog(def.fog[0], def.fog[1], def.fog[2]);
  [def.build()].flat(9).filter(Boolean).forEach((x) => scene.add(x));
  const cam = new THREE.PerspectiveCamera(def.fov ?? 36, W / H, 0.1, 300), eye = V(...def.eye), at = V(...def.at), focus = def.focus ? V(...def.focus) : at;
  const R = def.range ?? 9, C = V(...(def.center ?? def.at));
  const sun = (size) => { const l = new THREE.DirectionalLight('#fff', 1); l.castShadow = true; l.shadow.mapSize.set(size, size); Object.assign(l.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: 80 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.025; scene.add(l, l.target); l.target.position.copy(C); return l; };
  const dome = sun(1024), key = def.key ? sun(2048) : null;
  const [skyC, groundC, domeI] = def.dome ?? ['#8fb4d8', '#3a2a20', 1.1], sc = new THREE.Color(skyC);
  scene.add(new THREE.HemisphereLight(skyC, groundC, def.fill ?? 0.28));
  const lamps = (def.lamps ?? []).map((l) => {
    const x = l.to ? new THREE.SpotLight(l.color, l.power, l.dist ?? 0, l.angle ?? 0.6, l.soft ?? 0.6, 1.6) : new THREE.PointLight(l.color, l.power, l.dist ?? 0, 1.6);
    x.position.set(...l.at); if (l.to) { x.target.position.set(...l.to); scene.add(x.target); }
    if (l.shadow !== false) { x.castShadow = true; x.shadow.mapSize.set(1024, 1024); x.shadow.bias = -0.002; x.shadow.normalBias = 0.03; x.shadow.camera.near = 0.15; x.shadow.autoUpdate = false; }
    scene.add(x); return [x, V(...l.at), l.size ?? 0.18];
  });
  const made = [], RT = (w, h, type = THREE.HalfFloatType) => { made.push(new THREE.WebGLRenderTarget(w, h, { type, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true })); return made.at(-1); };
  const one = RT(W, H), sum = RT(W, H, THREE.FloatType);
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(); qs.add(quad); quad.frustumCulled = false;
  const pass = (frag, uniforms, extra = {}) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;' + frag, ...extra });
  const blit = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(qs, quadCam); };
  const add = pass('uniform sampler2D t;uniform float k;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(min(c.rgb,vec3(24.)),c.a)*k;}', { t: { value: one.texture }, k: { value: 1 / N } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  renderer.setRenderTarget(sum); renderer.setClearColor(0, def.alpha ? 0 : 1); renderer.clear();
  for (let i = 0; i < N; i++) {
    const a = halton(i + 1, 2), b = halton(i + 1, 3), c = halton(i + 1, 5), e = halton(i + 1, 7);
    const th = Math.PI * 2 * a, el = Math.sqrt(1 - b), dir = V(Math.cos(th) * Math.sqrt(b), Math.max(0.12, el), Math.sin(th) * Math.sqrt(b)).normalize();
    dome.position.copy(C).addScaledVector(dir, 34); dome.color.copy(sc); dome.intensity = domeI * 1.5;
    if (key) { const k = def.key; key.color.set(k.color); key.intensity = k.power; key.position.set(k.at[0] + (c - 0.5) * (k.size ?? 2), k.at[1] + (e - 0.5) * (k.size ?? 2), k.at[2] + (a - 0.5) * (k.size ?? 2)); }
    if (i % 4 === 0) lamps.forEach(([x, q, z], j) => { x.shadow.needsUpdate = true; x.position.set(q.x + (halton(i + 1, 11 + j) - 0.5) * z, q.y + (halton(i + 1, 13) - 0.5) * z, q.z + (halton(i + 1, 17) - 0.5) * z); });
    const lens = (def.lens ?? 0.05) * Math.sqrt(c), la = Math.PI * 2 * e, f = focus.clone().sub(eye), right = V(0, 1, 0).cross(f).normalize(), up = f.clone().cross(right).normalize();
    cam.position.copy(eye); cam.up.set(def.roll ?? 0, 1, 0); cam.lookAt(at); cam.updateMatrixWorld();
    const off = right.multiplyScalar(-Math.cos(la) * lens).add(up.multiplyScalar(Math.sin(la) * lens)), local = off.clone().applyQuaternion(cam.quaternion.clone().invert());
    const depth = focus.clone().sub(eye).dot(at.clone().sub(eye).normalize()); cam.position.add(off);
    cam.setViewOffset(W, H, (a - 0.5) + local.x / depth * H / 2 / Math.tan(cam.fov * Math.PI / 360) * -1, (b - 0.5) + local.y / depth * H / 2 / Math.tan(cam.fov * Math.PI / 360), W, H);
    renderer.setRenderTarget(one); renderer.render(scene, cam); renderer.autoClear = false; blit(add, sum); renderer.autoClear = true;
  }
  const blur = pass('uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/24.);vec3 c=texture2D(t,u+d*float(i)).rgb;if(th>0.)c*=smoothstep(th,th*2.2,max(c.r,max(c.g,c.b)));s+=min(c,vec3(8.))*g;w+=g;}gl_FragColor=vec4(s/w,1.);}', { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } });
  const levels = [4, 10, 24].map((q) => { const w = Math.round(W / q), h = Math.round(H / q), A = RT(w, h), B = RT(w, h);
    blur.uniforms.t.value = sum.texture; blur.uniforms.d.value.set(1 / w, 0); blur.uniforms.th.value = def.bloomAt ?? 0.95; blit(blur, A); blur.uniforms.t.value = A.texture; blur.uniforms.d.value.set(0, 1 / h); blur.uniforms.th.value = 0; blit(blur, B); return B.texture; });
  const final = pass(`uniform sampler2D t,b0,b1,b2;uniform float ex,bl,sat,vig,al;uniform vec3 tint;
    vec3 aces(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x;}
    void main(){vec4 s=texture2D(t,u);float a=al>.5?clamp(s.a,0.,1.):1.;vec3 c=s.rgb/max(a,.001)+(texture2D(b0,u).rgb*.5+texture2D(b1,u).rgb*.35+texture2D(b2,u).rgb*.3)*bl;vec2 q=u-.5;c*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.15,1.)));c=clamp(aces(c*ex*1.5*tint),0.,1.);float l=dot(c,vec3(.2126,.7152,.0722));c=clamp(mix(vec3(l),c,sat),0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c*a,a);}`,
    { t: { value: sum.texture }, b0: { value: levels[0] }, b1: { value: levels[1] }, b2: { value: levels[2] }, ex: { value: def.exposure ?? 1 }, bl: { value: def.bloom ?? 0.7 }, sat: { value: def.sat ?? 1.12 }, vig: { value: def.vig ?? 0.45 }, al: { value: def.alpha ? 1 : 0 }, tint: { value: new THREE.Color(def.tint ?? '#ffffff') } });
  blit(final, null);
  let out = renderer.domElement;
  if (def.crop) { const [x, y, w, h] = def.crop; out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(renderer.domElement, -x, -y); }
  if (def.over) await onlyChanged(out, def);
  const url = def.raw ? out : out.toDataURL('image/webp', def.quality ?? 0.86);
  if (keep) { made.forEach((x) => x.dispose()); scene.traverse((x) => { if (!x.userData.still) x.geometry?.dispose(); x.shadow?.map?.dispose(); }); } else { renderer.dispose(); renderer.forceContextLoss(); }
  return url;
}
