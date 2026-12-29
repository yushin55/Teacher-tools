// 삼색 금고 게임 안에서 쓰는 3D 금고와 열쇠 (배경이 투명한 연속 장면).
//   npm run render:vault            →  backend/app/sample_apps/strategy/vault/*.webp (좋은 화질)
//   python ../worlds/squeeze.py     →  같은 폴더의 그림을 줄입니다. 게임 HTML 하나에 배경(art/vault)까지 모두 들어가야 해서입니다 (사이트 제한 50만 자)
//   key-off · key-on : 문제 화면의 열쇠 (꺼짐·켜짐)
//   base             : 닫힌 금고
//   k00~             : 열쇠가 돌아서며 꽂히고(k00~k16) 돌아가는(k17~k23) 장면. 금고에서 열쇠 둘레만 잘라 냅니다
//   o00~             : 뚜껑이 열리는 장면. 스쳐 가는 장면이라 마지막 한 장만 큰 크기로 그립니다
// 장면 수·크기·자른 자리를 바꾸면 scenes/vault.js 의 VT_ 값도 함께 고쳐야 합니다.
import { THREE, V, group, box, cyl, ring, gold, steel, many, PI } from './common.js';

const W = 720, H = 680, FOV = 30, EYE = [3.7, 4.3, 9.2], AT = [0.05, 1.32, 0];
const CROP = [30, 250, 510, 420];
const ease = (t) => t * t * (3 - 2 * t);

// 열쇠: 끝이 원점, 몸통은 -x 쪽으로 눕고 이빨은 아래
function key(m = gold({ rough: 0.28 })) {
  return group([
    ring(0.3, 0.115, m, [-1.62, 0, 0]),
    box(0.16, 0.36, 0.3, m, [-1.2, 0, 0], [0, 0, 0], 0.06), box(0.1, 0.27, 0.25, m, [-1.04, 0, 0], [0, 0, 0], 0.04),
    box(1.2, 0.17, 0.17, m, [-0.6, 0, 0], [0, 0, 0], 0.06),
    box(0.15, 0.34, 0.14, m, [-0.12, -0.17, 0], [0, 0, 0], 0.045), box(0.15, 0.27, 0.14, m, [-0.36, -0.14, 0], [0, 0, 0], 0.045),
  ]);
}

const wood = ['#7c4323', '#6a381d', '#874b28', '#623319'];
function chest(open) { // open: 0 닫힘 ~ 1 열림
  const w = 3.1, d = 2.05, h = 1.45, g = [];
  const glow = open * 2.6;
  for (let i = 0; i < 3; i++) {
    const y = 0.25 + i * 0.47;
    g.push(box(w, 0.45, 0.2, wood[i], [0, y, d / 2 - 0.1], [0, 0, 0], 0.06), box(w, 0.45, 0.2, wood[i + 1], [0, y, -d / 2 + 0.1], [0, 0, 0], 0.06));
    for (const x of [-1, 1]) g.push(box(0.2, 0.45, d - 0.1, wood[(i + 2) % 4], [x * (w / 2 - 0.1), y, 0], [0, 0, 0], 0.06));
  }
  g.push(box(w - 0.3, 0.1, d - 0.3, '#ffcf62', [0, 1.0, 0], [0, 0, 0], 0.02, { glow, glowColor: '#ffb63a' }));
  // 금테: 모서리 기둥, 위아래 테두리, 앞면 띠
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) g.push(box(0.34, h + 0.06, 0.34, gold(), [x * (w / 2 - 0.08), h / 2, z * (d / 2 - 0.08)], [0, 0, 0], 0.08), box(0.46, 0.24, 0.46, gold(), [x * (w / 2 - 0.07), 0.02, z * (d / 2 - 0.07)], [0, 0, 0], 0.08));
    g.push(box(0.17, 0.17, d, gold(), [x * (w / 2 - 0.04), h - 0.06, 0], [0, 0, 0], 0.05), box(0.17, 0.17, d, gold(), [x * (w / 2 - 0.04), 0.1, 0], [0, 0, 0], 0.05), box(0.24, h - 0.1, 0.12, gold(), [x * 0.82, h / 2, d / 2], [0, 0, 0], 0.045));
    for (const y of [0.4, 1.02]) g.push(cyl(0.055, 0.065, 0.07, gold({ rough: 0.2 }), [x * 0.82, y, d / 2 + 0.08], [PI / 2, 0, 0]), cyl(0.06, 0.07, 0.07, gold({ rough: 0.2 }), [x * (w / 2 - 0.08), y, d / 2 + 0.1], [PI / 2, 0, 0]));
  }
  for (const z of [-1, 1]) g.push(box(w, 0.17, 0.17, gold(), [0, h - 0.06, z * (d / 2 - 0.04)], [0, 0, 0], 0.05), box(w, 0.17, 0.17, gold(), [0, 0.1, z * (d / 2 - 0.04)], [0, 0, 0], 0.05));
  // 자물쇠
  g.push(box(0.74, 0.82, 0.2, gold({ rough: 0.26 }), [0, 0.86, d / 2 + 0.06], [0, 0, 0], 0.09), box(0.56, 0.64, 0.06, '#8a5a18', [0, 0.86, d / 2 + 0.15], [0, 0, 0], 0.03, { metal: 0.6, rough: 0.4 }),
    cyl(0.12, 0.12, 0.05, '#120a04', [0, 0.9, d / 2 + 0.17], [PI / 2, 0, 0]), box(0.1, 0.28, 0.05, '#120a04', [0, 0.77, d / 2 + 0.17], [0, 0, 0], 0.015));
  // 뚜껑: 널빤지 블록을 둥글게 이어 붙이고 뒤쪽 경첩에서 돌립니다
  const lid = [], n = 7, rz = d / 2 - 0.08, ry = 0.82, at = (a, k = 0) => [Math.sin(a) * (ry + k), Math.cos(a) * (rz + k)];
  const arc = (len, x, thick, k, m) => many(n, (i) => {
    const a = (i + 0.5) / n * PI, [y, z] = at(a, k), [y0, z0] = at(i / n * PI, k), [y1, z1] = at((i + 1) / n * PI, k);
    return box(len, thick, Math.hypot(y1 - y0, z1 - z0) + thick * 0.32, m ?? wood[i % 4], [x, y, z + rz], [Math.atan2(-(y1 - y0), z1 - z0), 0, 0], 0.055);
  });
  lid.push(arc(w - 0.1, 0, 0.18, -0.04));
  for (const x of [-1, 1]) {
    lid.push(arc(0.26, x * (w / 2 - 0.06), 0.24, 0.0, gold()), arc(0.24, x * 0.82, 0.16, 0.05, gold()));
    for (let i = 0; i < 3; i++) { const y = 0.14 + i * 0.24, half = rz * Math.sqrt(Math.max(0, 1 - ((y + 0.06) / ry) ** 2)) - 0.03; lid.push(box(0.14, 0.24, half * 2, wood[i], [x * (w / 2 - 0.12), y, rz], [0, 0, 0], 0.04)); }
    lid.push(box(0.17, 0.17, d, gold(), [x * (w / 2 - 0.04), 0.07, rz], [0, 0, 0], 0.05));
  }
  for (const z of [0, 1]) lid.push(box(w, 0.17, 0.17, gold(), [0, 0.07, z * rz * 2 + (z ? 0.05 : -0.02)], [0, 0, 0], 0.05));
  lid.push(box(0.36, 0.44, 0.2, gold({ rough: 0.26 }), [0, 0.02, rz * 2 + 0.19], [0, 0, 0], 0.06), cyl(0.07, 0.08, 0.07, gold({ rough: 0.2 }), [0, 0.1, rz * 2 + 0.31], [PI / 2, 0, 0]));
  g.push(group(lid, [0, h + 0.03, -rz], [-open * 1.72, 0, 0]));
  return group(g);
}

// 열쇠 자세. 시작은 화면을 마주 보고 누운 모습(문제 화면의 열쇠 그대로), 끝은 자물쇠에 꽂힌 모습
export const START = { u: -0.02, v: -0.62, dist: 7.6, len: 1.62 + 0.415 };
const eye = V(...EYE), look = new THREE.Matrix4().lookAt(eye, V(...AT), V(0, 1, 0));
const qCam = new THREE.Quaternion().setFromRotationMatrix(look), qLock = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PI / 2, 0));
const tan = Math.tan(FOV * PI / 360);
const p0 = V(START.u * tan * START.dist * W / H + START.len / 2, START.v * tan * START.dist, -START.dist).applyQuaternion(qCam).add(eye);
const HOLE = V(0, 0.9, 2.05 / 2 + 0.17), NEAR = HOLE.clone().add(V(0, 0, 0.42)), IN = HOLE.clone().add(V(0, 0, -0.5));
function posed(i) {
  const k = key();
  if (i <= 11) { const t = ease(i / 11); k.position.lerpVectors(p0, NEAR, t); k.position.y += Math.sin(t * PI) * 0.25; k.position.z += Math.sin(t * PI) * 0.5; k.quaternion.slerpQuaternions(qCam, qLock, t); }
  else { k.position.lerpVectors(NEAR, IN, ease(Math.min(1, (i - 11) / 5))); k.quaternion.copy(qLock); if (i > 16) k.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(ease((i - 16) / 7) * PI / 2, 0, 0))); }
  return k;
}
const look3d = (open) => ({
  W, H, alpha: true, eye: EYE, at: AT, fov: FOV, lens: 0, range: 4.5, env: 0.36, exposure: 0.9, bloom: 0.3, vig: 0, sat: 1.12, dome: ['#8fa8d4', '#2a1c12', 0.55], fill: 0.2, quality: 0.95,
  key: { at: [-6, 9, 9], color: '#ffdfb4', power: 2.7, size: 1.8 },
  lamps: [{ at: [6, 3, 4], color: '#5f86ff', power: 22, shadow: false }, ...(open > 0 ? [{ at: [0, 1.5, 0.1], color: '#ffb84a', power: 26 * open, size: 0.3, shadow: false }] : [])],
});
const keyView = (m) => ({ ...look3d(0), W: 480, H: 200, eye: [-0.985, 0, 9], at: [-0.985, 0, 0], fov: 5.8, range: 2, build: () => [key(m)] });
const lift = (x) => (x < 0.8 ? 1.06 * ease(x / 0.8) : 1 + 0.06 * (1 - ease((x - 0.8) / 0.2))); // 묵직하게 들려서 끝에서 살짝 젖혀졌다 돌아옴
const id = (p, i) => p + String(i).padStart(2, '0');
const base = { ...look3d(0), build: () => [chest(0)] };
export const scenes = {
  'key-on': keyView(gold({ rough: 0.28 })), 'key-off': keyView(steel('#5c5749', { rough: 0.5 })),
  base,
  ...Object.fromEntries(many(24, (i) => [id('k', i), { ...look3d(0), crop: CROP, over: base, build: () => [chest(0), posed(i)] }])),
  ...Object.fromEntries(many(15, (i) => { const t = lift((i + 1) / 15); return [id('o', i), { ...look3d(t), ...(i < 14 && { W: 450, H: 425 }), build: () => [chest(t), posed(23)] }]; })),
};
