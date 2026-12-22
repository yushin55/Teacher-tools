// 장면에서 함께 쓰는 작은 도구
import * as K from './kit.js';
export * from './kit.js';
const { THREE, mat, plane, drawTex, group, box, cyl, ball, ring, cone, rnd } = K;
export const PI = Math.PI;
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, n));
// 스스로 빛나는 화면
export function screen(w, h, draw, glow, p, r) {
  const t = drawTex(1024, Math.round(1024 * h / w), draw), m = new THREE.MeshStandardMaterial({ color: '#111', map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: glow, roughness: 0.4, side: THREE.DoubleSide });
  const x = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); x.position.set(...p); if (r) x.rotation.set(...r); return x;
}
// 빛나는 글자
export function neon(text, size, color, glow, p, r, font = K.SANS) {
  const t = drawTex(512, 512, (g) => { g.font = font.replace('{}', 400 / Math.max(1, text.length * 0.8)); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 280); });
  const x = plane(size, size, '#000', p, r, { map: t, opacity: 1, glow, glowColor: color }); x.castShadow = false; return x;
}
export const glass = (o) => mat('#cfeef5', { opacity: 0.14, rough: 0.05, metal: 0, ...o });
// 블록 동물
export function beast({ c = '#c98a4e', belly = '#f4e3c4', ear = 'round', nose = '#2a1c18', w = 0.9, h = 0.8, snout = 0.24, extra = [] } = {}, p, r, s = 1) {
  const g = [box(w, h, 0.8, c, [0, 0, 0], [0, 0, 0], 0.2), box(w * 0.55, h * 0.42, snout, belly, [0, -h * 0.16, 0.4 + snout * 0.3], [0, 0, 0], 0.1), box(0.16, 0.11, 0.1, nose, [0, -h * 0.02, 0.42 + snout * 0.8], [0, 0, 0], 0.04)];
  for (const x of [-1, 1]) {
    g.push(box(0.13, 0.19, 0.05, '#17110f', [x * w * 0.27, h * 0.16, 0.4], [0, 0, 0], 0.04), box(0.045, 0.06, 0.03, '#fff', [x * w * 0.27 + 0.03, h * 0.21, 0.42], [0, 0, 0], 0.01, { glow: 0.5 }));
    if (ear === 'round') g.push(ball(0.2, c, [x * w * 0.42, h * 0.52, 0], {}, [1, 1, 0.5]));
    if (ear === 'point') g.push(cone(0.2, 0.36, c, [x * w * 0.33, h * 0.62, 0], [0, 0, 0], {}, 4));
    if (ear === 'long') g.push(box(0.2, 0.75, 0.14, c, [x * 0.2, h * 0.8, 0], [0, 0, -x * 0.14], 0.08));
    if (ear === 'flop') g.push(box(0.2, 0.5, 0.26, c, [x * w * 0.54, h * 0.1, 0], [0, 0, x * 0.2], 0.08));
  }
  return group([...g, ...extra], p, r, s);
}
export const palm = (p, s = 1, lean = 0.2) => group([...many(8, (i) => cyl(0.13, 0.17, 0.58, i % 2 ? '#8a5c3a' : '#976845', [lean * i * i * 0.05, 0.22 + i * 0.42, 0], [0, 0, -lean * i * 0.22])), ...many(7, (i) => { const a = i / 7 * PI * 2; return group(many(4, (k) => box(0.62, 0.07, 0.46 - k * 0.09, '#3f9b5b', [0.26 + k * 0.42, 0.14 - k * k * 0.085, 0], [0, 0, 0.02 - k * 0.36], 0.03)), [lean * 2.6, 3.45, 0], [0, a, 0]); }), ball(0.17, '#6b4227', [lean * 2.6 + 0.2, 3.25, 0.15]), ball(0.17, '#6b4227', [lean * 2.6 - 0.15, 3.25, 0.2])], p, [0, 0, 0], s);
export const lantern = (c, p, s = 1, glow = 2) => group([ball(0.34, c, [0, 0, 0], { glow, rough: 0.9 }, [1, 0.86, 1]), cyl(0.17, 0.17, 0.08, '#2a1c18', [0, 0.3, 0]), cyl(0.17, 0.17, 0.08, '#2a1c18', [0, -0.3, 0])].map((x) => { x.castShadow = false; return x; }), p, [0, 0, 0], s);
// 화면 좌표(u,v: -1~1, 거리 d)를 장면 좌표로
export const spot = (eye, at, fov, u, v, d, ratio = 1.6) => { const e = K.V(...eye), f = K.V(...at).sub(e).normalize(), r = f.clone().cross(K.V(0, 1, 0)).normalize(), up = r.clone().cross(f), h = Math.tan(fov * PI / 360) * d; return e.addScaledVector(f, d).addScaledVector(r, u * h * ratio).addScaledVector(up, v * h).toArray(); };
