// 수업 도구 표지 (frontend/public/covers/kit). 게임 표지와 같은 블록 캐릭터가 교실에서 도구를 쓰는 장면
import { THREE, box, cyl, ball, ring, cone, extrude, tube, group, label, card, person, beam, halo, puff, sky, stars, gold, steel, rnd, pick, SANS, PI, many, neon, glass, plane, drawTex } from './common.js';
const dark = '#17110f';
const day = { dome: ['#cfe4ff', '#d8b890', 1.0], key: { at: [-6, 9, 9], color: '#fff0d4', power: 2.7, size: 2 }, bloom: 0.35, exposure: 0.92, vig: 0.2, range: 11 };
const bits = (n, z = [1, 4], y = [2, 5]) => many(n, () => { const q = box(0.13, 0.08, 0.015, pick(['#ff5a4a', '#ffc83a', '#3aa0ff', '#4ac07a', '#ff8ac0']), [rnd(-5, 5), rnd(...y), rnd(...z)], [rnd(3), rnd(3), rnd(3)], 0.005); q.castShadow = false; return q; });
const classroom = (wall = '#8fc7b8', floor = '#d9a870') => [
  box(24, 0.2, 18, floor, [0, -0.1, 0], [0, 0, 0], 0.01), many(18, (i) => box(1.3, 0.02, 18, new THREE.Color(floor).multiplyScalar(rnd(0.92, 1.04)), [-11.5 + i * 1.34, 0.01, 0], [0, 0, 0], 0.005)),
  box(24, 9, 0.2, wall, [0, 4.5, -5], [0, 0, 0], 0.01), box(24, 0.5, 0.3, '#f5ead2', [0, 0.25, -4.85]),
  box(7.4, 2.9, 0.12, '#b27a45', [0, 3.35, -4.85], [0, 0, 0], 0.08), box(7, 2.5, 0.12, '#2c6a55', [0, 3.35, -4.8], [0, 0, 0], 0.04),
  [-6.6, 6.6].map((x) => [box(3.4, 3, 0.1, '#fff8ea', [x, 3.4, -4.88]), box(3.0, 2.6, 0.1, '#aee0ff', [x, 3.4, -4.83], [0, 0, 0], 0.02, { glow: 0.5 }), box(0.12, 2.6, 0.12, '#fff8ea', [x, 3.4, -4.78])]),
];
const chair = (c, p, r, s = 1) => group([box(0.8, 0.1, 0.75, c, [0, 0.6, 0]), box(0.8, 0.5, 0.1, c, [0, 1.15, -0.34], [-0.08, 0, 0]), [-0.33, 0.33].map((x) => [box(0.08, 0.6, 0.08, '#5a6470', [x, 0.3, 0.3]), box(0.08, 1.2, 0.08, '#5a6470', [x, 0.6, -0.32])])], p, r, s);
const desk = (p, r, s = 1) => group([box(1.5, 0.1, 0.95, '#e8b878', [0, 1, 0], [0, 0, 0], 0.04), box(1.3, 0.22, 0.8, '#b98a55', [0, 0.85, 0]), [-0.62, 0.62].map((x) => [-0.36, 0.36].map((z) => box(0.09, 0.95, 0.09, '#5a6470', [x, 0.48, z])))], p, r, s);

export const scenes = {
  // 의자를 번쩍 들고 새 자리로 달리는 아이들
  seats: {
    ...day, eye: [0.5, 1.9, 10.6], at: [0, 2.05, 0], fov: 38, lens: 0.05, focus: [0, 1.8, 2.4], bg: '#8fc7b8',
    build() {
      const run = (o, x, z, ry, s, c, h = 2.62) => [person({ ...o, left: [0.52, 2.35, 0.2], right: [-0.52, 2.35, 0.2], legPose: [-0.85, 0.7] }, [x, 0.12, z], [0, ry, 0], s), chair(c, [x, h * s, z], [0.1, ry + 0.3, 0.12], s * 1.05)];
      return [classroom('#8fc7b8', '#d9a870'), run({ shirt: '#f0503c', hair: '#2a1a14', style: 'spiky', mood: 'joy', skin: '#f0bd93', lean: 0.12, look: [0.4, 0] }, 0, 3, 0.55, 1.05, '#ffc23a'),
        run({ shirt: '#3a86e0', hair: '#6b3a1e', style: 'tails', mood: 'joy', skin: '#c08258', lean: 0.1, look: [-0.3, 0] }, -2.75, 1.9, 0.65, 1, '#4ac07a'), run({ shirt: '#ffb52e', hair: '#1d1716', style: 'bob', mood: 'wow', skin: '#f5cba6', look: [-0.5, 0] }, 2.75, 2.0, -0.6, 1, '#f0708a'),
        desk([-4.9, 0, 0.4], [0, 0.3, 0]), desk([4.9, 0, 0.2], [0, -0.3, 0]), desk([-1.5, 0, -1.8]), desk([1.5, 0, -1.8]), person({ shirt: '#8a5ac0', hair: '#3a251c', style: 'short', mood: 'joy', skin: '#e9b48a', left: [0.6, 2.4, 0.2] }, [1.5, 0, -2.7], [0, -0.1, 0]),
        many(7, (i) => { const q = box(0.42, 0.56, 0.02, '#fffdf4', [-4 + i * 1.4, 3.3 + Math.sin(i * 2.1) * 0.8, rnd(-1, 1)], [rnd(1), rnd(1), rnd(2)], 0.005); return q; }), puff(-0.8, 0.2, 2, 0.2, '#f6e4c8', 8), puff(-3.5, 0.2, 1.1, 0.2, '#f6e4c8', 8)];
    },
  },
  // 반장 후보와 커다란 투표함
  vote: {
    ...day, eye: [0, 1.95, 9.4], at: [0, 1.95, 0], fov: 38, lens: 0.05, focus: [0, 1.9, 2.4], bg: '#f2b04a',
    build() {
      const mark = (g, W, H, s) => { g.strokeStyle = '#d8301f'; g.lineWidth = W * 0.075 * s; const r = W * 0.3 * s; g.beginPath(); g.arc(W / 2, H / 2, r, 0, 7); g.moveTo(W / 2, H / 2 - r); g.lineTo(W / 2, H / 2 + r * 0.72); g.moveTo(W / 2, H / 2); g.lineTo(W / 2 + r * 0.62, H / 2 + r * 0.42); g.stroke(); };
      const slip = (p, r, s = 1) => card((g, W, H) => mark(g, W, H, 1), { w: 0.62, h: 0.62, bg: '#fffdf4', back: '#fffdf4' }, p, r, s);
      const bx = group([box(2.3, 1.7, 1.3, '#f6f1e4', [0, 0, 0], [0, 0, 0], 0.08), box(2.4, 0.16, 1.4, '#2f62b8', [0, 0.86, 0], [0, 0, 0], 0.05), box(1.1, 0.06, 0.18, dark, [0, 0.94, 0.1]), label('투표함', 1.7, 0.62, { bg: '#f6f1e4', ink: '#2f62b8', size: 0.74 }, [0, 0.28, 0.66])], [0, 1.0, 2.6]);
      const flag = (n, c, p, r) => group([cyl(0.04, 0.04, 1.7, '#c89058', [0, -0.7, -0.04]), box(1.15, 0.9, 0.07, c, [0, 0.3, 0], [0, 0, 0], 0.08), label(n, 1.0, 0.76, { bg: c, ink: '#fff', size: 0.86 }, [0, 0.3, 0.045])], p, r);
      const sash = (c) => box(0.26, 1.15, 0.04, c, [0, 1.02, 0.29], [0, 0, 0.72], 0.01);
      return [classroom('#f2b04a', '#c98f5c'), bx, slip([0, 2.42, 2.75], [0, 0.1, 0.16], 1.25), slip([-0.95, 3.35, 2.3], [0.3, 0.4, -0.5]), slip([0.9, 3.6, 2.0], [0.2, -0.4, 0.5]), slip([0.15, 4.0, 1.4], [0.4, 0.2, 0.2]),
        person({ shirt: '#e8483a', hair: '#2a1a14', style: 'bun', mood: 'joy', skin: '#f0bd93', left: [0.62, 2.3, 0.3], right: [-0.7, 2.45, 0.2], look: [0.3, 0], extra: [sash('#fff6e0')] }, [-2.15, 0.25, 2.0], [0, 0.2, 0], 1.08), person({ shirt: '#2f7ad0', hair: '#5a2f1a', style: 'spiky', mood: 'joy', skin: '#c08258', left: [0.7, 2.45, 0.2], right: [-0.55, 1.4, 0.55], look: [-0.3, 0], extra: [sash('#fff6e0')] }, [2.15, 0.25, 2.0], [0, -0.2, 0], 1.08),
        flag('1', '#e8483a', [-3.55, 3.15, 1.7], [0, 0.15, 0.14]), flag('2', '#2f7ad0', [3.55, 3.15, 1.7], [0, -0.15, -0.14]), person({ shirt: '#ffc23a', hair: '#1d1716', style: 'tails', mood: 'joy', skin: '#f5cba6', left: [0.5, 2.3, 0.2], right: [-0.5, 2.3, 0.2] }, [-3.75, 0, 0.9], [0, 0.3, 0]), person({ shirt: '#4aa870', hair: '#8a4a22', style: 'short', mood: 'joy', skin: '#e9b48a', left: [0.5, 2.3, 0.2], right: [-0.5, 2.3, 0.2] }, [3.75, 0, 0.9], [0, -0.3, 0]), bits(46, [0, 3.5], [2.6, 5])];
    },
  },
  // 거대한 뽑기 기계와 캡슐 속 얼굴들
  picker: {
    ...day, eye: [0, 2.0, 10.6], at: [0, 2.35, 0], fov: 38, lens: 0.05, focus: [0, 2, 2.2], bg: '#ffc23a',
    build() {
      const kid = (o, p, s) => { const g = person({ legs: false, ...o }, [0, 0, 0]); const head = g.children[0].children[0]; head.position.set(...p); head.scale.setScalar(s); head.rotation.set(rnd(-0.2, 0.2), rnd(-0.4, 0.4), rnd(-0.5, 0.5)); return head; };
      const looks = [['#f0bd93', '#2a1a14', 'spiky', 'joy'], ['#c08258', '#1d1716', 'tails', 'wow'], ['#f5cba6', '#8a4a22', 'bob', 'smile'], ['#e9b48a', '#3a251c', 'short', 'joy'], ['#f0bd93', '#e0a03a', 'bun', 'wow'], ['#c08258', '#2a1a14', 'short', 'joy'], ['#f5cba6', '#5a2f1a', 'tails', 'joy'], ['#e9b48a', '#1d1716', 'bob', 'joy']];
      const cs = ['#ff5a4a', '#3aa0ff', '#4ac07a', '#ff8ac0', '#a070e0', '#ff9a3a', '#2ab8b0', '#ffd23a'], at = [[-0.95, 2.05, 1.7], [0, 1.95, 2.1], [0.95, 2.05, 1.7], [-1.0, 2.95, 1.5], [-0.05, 2.9, 1.85], [0.95, 2.95, 1.5], [-0.5, 3.75, 1.5], [0.5, 3.75, 1.5]];
      const caps = at.map((p, i) => [kid({ skin: looks[i][0], hair: looks[i][1], style: looks[i][2], mood: looks[i][3] }, p, 0.56), group([new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 20, 0, PI * 2, PI * 0.62, PI * 0.38), box(1, 1, 1, cs[i]).material)], p, [0, 0, rnd(-0.4, 0.4)])]);
      const shell = [ball(2.0, glass({ opacity: 0.22 }), [0, 2.85, 1.3]), ring(2.0, 0.07, '#ffffff', [0, 2.85, 1.3]), ring(1.72, 0.06, '#ffffff', [0, 2.85, 2.2], [0, 0, 2.2], { glow: 0.5 }, 0.8)];
      const won = [group([new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 20, 0, PI * 2, PI * 0.55, PI * 0.45), box(1, 1, 1, '#ffd23a').material)], [2.75, 2.35, 2.9]), kid({ skin: '#f0bd93', hair: '#6b3a1e', style: 'spiky', mood: 'wow' }, [2.75, 2.5, 2.9], 0.78), group([new THREE.Mesh(new THREE.SphereGeometry(0.62, 40, 20, 0, PI * 2, 0, PI / 2), box(1, 1, 1, '#ffffff').material)], [3.1, 3.2, 2.7], [0.2, 0, -0.75])];
      return [box(30, 0.2, 20, '#f0a51e', [0, -0.1, 0]), box(30, 12, 0.2, '#ffcf4a', [0, 5, -5]), many(16, (i) => box(0.5, 16, 0.1, '#ffdc78', [Math.cos(i / 16 * PI) * 0.01, 2.6, -4.85], [0, 0, i / 16 * PI], 0.01)), cyl(1.75, 1.9, 1.7, '#e2432f', [0, 0.15, 1.3]), cyl(1.95, 1.95, 0.2, '#fff3dc', [0, 1.02, 1.3]), shell, caps, cyl(0.7, 0.95, 0.3, '#e2432f', [0, 4.78, 1.3]), ball(0.28, '#ffd23a', [0, 5.05, 1.3]), won,
        person({ shirt: '#3a86e0', hair: '#2a1a14', style: 'short', mood: 'joy', skin: '#e9b48a', left: [0.7, 1.35, 0.55], right: [-0.6, 2.4, 0.25], look: [0.6, 0.1] }, [-2.85, 0.1, 2.3], [0, 0.35, 0], 1.08), person({ shirt: '#4aa870', hair: '#1d1716', style: 'tails', mood: 'wow', skin: '#c08258', left: [0.45, 2.1, 0.4], right: [-0.45, 2.1, 0.4], look: [0.2, 0.3] }, [2.75, -0.55, 2.0], [0, -0.1, 0], 0.96), bits(34, [1.5, 4], [2.4, 5])];
    },
  },
  // 벽을 가득 채운 사다리 게임. 줄을 타고 내려오는 아이들
  ladder: {
    ...day, eye: [0, 2.1, 9.6], at: [0, 2.05, 0], fov: 38, lens: 0.045, focus: [0, 2.2, 1], bg: '#3c78c8',
    build() {
      const xs = [-3.3, -1.1, 1.1, 3.3], cs = ['#ff5a4a', '#ffc83a', '#4ade80', '#ff8ac0'], rungs = [[0, 3.6], [2, 3.95], [1, 2.9], [0, 2.1], [2, 2.25], [1, 1.45]], z = 0.5;
      const pole = (x, y0, y1, c, t, g) => cyl(t, t, y1 - y0, c, [x, (y0 + y1) / 2, z], [0, 0, 0], g ? { glow: g } : {}), bar = (i, y, c, t, g) => cyl(t, t, 2.2, c, [xs[i] + 1.1, y, z], [0, 0, PI / 2], g ? { glow: g } : {});
      const trail = [[xs[0], 4.8], [xs[0], 3.6], [xs[1], 3.6], [xs[1], 2.9], [xs[2], 2.9], [xs[2], 2.25]].map(([x, y]) => [x, y, z]);
      const glowPath = trail.slice(1).map((b, i) => { const a = trail[i], v = a[0] === b[0]; return [box(v ? 0.24 : Math.abs(a[0] - b[0]), v ? Math.abs(a[1] - b[1]) : 0.24, 0.24, '#ffdf3a', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + 0.02], [0, 0, 0], 0.1, { glow: 0.7 }), ball(0.17, '#ffdf3a', b, { glow: 0.7 })]; });
      const slide = (o, x, y, s = 0.92) => person({ left: [0.5, 2.35, 0.1], right: [-0.5, 2.35, 0.1], legPose: [-1.0, -0.8], ...o }, [x, y, z - 0.1 + 0.75], [0, PI * 0, 0], s);
      return [box(30, 14, 0.2, '#3c78c8', [0, 4, -1.2]), many(9, (i) => box(0.05, 14, 0.05, '#5a94dc', [-8 + i * 2, 4, -1.08])), many(6, (i) => box(30, 0.05, 0.05, '#5a94dc', [0, i * 1.2, -1.08])), box(30, 0.2, 16, '#f0d8a8', [0, -0.1, 4]),
        xs.map((x) => pole(x, 0, 5.4, '#fff6e2', 0.1)), rungs.map(([i, y]) => bar(i, y, '#fff6e2', 0.08)), glowPath,
        slide({ shirt: '#ff5a4a', hair: '#2a1a14', style: 'spiky', mood: 'joy', skin: '#f0bd93', look: [0.2, -0.1] }, xs[2], 0.95, 1.05), slide({ shirt: '#4aa870', hair: '#6b3a1e', style: 'tails', mood: 'wow', skin: '#f5cba6', look: [0.4, -0.3] }, xs[0], 1.6), slide({ shirt: '#8a5ac0', hair: '#1d1716', style: 'bob', mood: 'scared', skin: '#c08258', look: [-0.4, -0.2] }, xs[3], 1.75), slide({ shirt: '#ffb52e', hair: '#8a4a22', style: 'short', mood: 'joy', skin: '#e9b48a', look: [0.4, 0] }, xs[1], 0.5, 0.9), bits(16, [1, 3], [2, 5])];
    },
  },
  // 색깔 모둠 셋. 한가운데서 손을 모아 파이팅
  teams: {
    ...day, eye: [0, 2.3, 9.8], at: [0, 1.95, 0], fov: 38, lens: 0.05, focus: [0, 1.9, 2], bg: '#6cc08a',
    build() {
      const team = (x, z, c, name, ks, s = 1) => [cyl(1.75, 1.8, 0.14, c, [x, 0.05, z], [0, 0, 0], {}, 60), ks.map(([hair, style, skin, mood, dx, dz, ry, l, r]) => person({ shirt: c, hair, style, skin, mood, left: l, right: r }, [x + dx, 0.12, z + dz], [0, ry, 0], s)),
        group([cyl(0.045, 0.045, 3.4, '#f0dcb8', [0, 0, -0.05]), extrude([[0, 0], [1.55, 0], [1.25, -0.42], [1.55, -0.84], [0, -0.84]], 0.05, c, [0.04, 1.65, 0]), label(name, 1.05, 0.62, { bg: c, ink: '#fff', size: 0.62 }, [0.62, 1.23, 0.065])], [x - 0.7, 2.4, z - 1.1], [0, 0, 0.04])];
      const up = [0.4, 2.45, 0.35], up2 = [-0.4, 2.45, 0.35], dn = [0.6, 1.0, 0.3], dn2 = [-0.6, 1.0, 0.3];
      return [box(40, 0.2, 30, '#6cc08a', [0, -0.1, -4]), sky('#58b4f0', '#d4f0ff', '#8ad0a0'), many(9, (i) => ball(2.2, i % 2 ? '#4fa870' : '#5cb87c', [-14 + i * 3.6, -0.3, -10], { rough: 1 }, [1.3, 1, 1])), many(5, (i) => puff(-16 + i * 8, 8 + rnd(3), -30, 1.6, '#fff', 7)),
        team(-3.0, 1.2, '#f0503c', '1모둠', [['#2a1a14', 'spiky', '#f0bd93', 'joy', -0.55, 0.2, 0.35, up, dn2], ['#6b3a1e', 'tails', '#c08258', 'joy', 0.65, 0.1, -0.2, dn, up2]]), team(3.0, 1.2, '#2f86e0', '3모둠', [['#1d1716', 'bob', '#f5cba6', 'joy', -0.6, 0.1, 0.2, up, dn2], ['#8a4a22', 'short', '#e9b48a', 'wow', 0.6, 0.2, -0.35, dn, up2]]),
        team(0, 2.2, '#f5a81e', '2모둠', [['#3a251c', 'short', '#c08258', 'joy', -0.72, 0.1, 0.5, [0.72, 1.95, 0.35], up2], ['#2a1a14', 'bun', '#f0bd93', 'joy', 0.72, 0.1, -0.5, up, [-0.72, 1.95, 0.35]]], 1.05), bits(30, [0, 4], [2.6, 5])];
    },
  },
  // 쇼 무대의 커다란 돌림판
  wheel: {
    eye: [0.2, 1.9, 9.4], at: [0, 2.05, 0], fov: 38, lens: 0.05, focus: [0, 2.2, 1], bg: '#1a6a66', dome: ['#a8f0e4', '#7a4a3a', 0.65], bloom: 0.5, exposure: 1, range: 11,
    lamps: [{ at: [-3, 7, 8], to: [0, 2, 0.5], color: '#fff0d4', power: 95, angle: 0.55, size: 0.7 }, { at: [-6, 3, 3], color: '#ff9a5a', power: 14, shadow: false }, { at: [6, 3, 3], color: '#5ae0ff', power: 14, shadow: false }],
    build() {
      const cs = ['#ff5a4a', '#ffc83a', '#3aa0ff', '#ff8ac0', '#4ac07a', '#a070e0', '#ff9a3a', '#fff3dc'], words = ['짝꿍', '사탕', '꽝', '한 번 더', '노래', '당첨', '박수', '춤'];
      const disc = group([cs.map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.2, 24, 1, false, i * PI / 4, PI / 4), box(1, 1, 1, c).material); m.rotation.x = PI / 2; m.castShadow = m.receiveShadow = true; const a = i * PI / 4 + PI / 8 - PI / 2; return [m, label(words[i], 1.0, 0.4, { bg: c, ink: i === 7 || i === 1 ? '#5a2a1a' : '#fff', size: 0.78 }, [Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.115], [0, 0, a])]; }), cyl(0.36, 0.36, 0.3, gold(), [0, 0, 0.08], [PI / 2, 0, 0])], [0, 2.85, 0.7], [0, 0, 0.2]);
      return [box(30, 0.3, 20, '#b0503c', [0, -0.15, 0]), many(30, (i) => cyl(0.38, 0.46, 9, i % 2 ? '#1f8a80' : '#27a094', [-10.5 + i * 0.72, 4, -3 + (i % 2) * 0.2], [0, 0, 0], { rough: 1 }, 18)), disc, ring(2.18, 0.15, '#c8352a', [0, 2.85, 0.7]), many(20, (i) => ball(0.09, '#fff0b0', [Math.cos(i / 20 * PI * 2) * 2.18, 2.85 + Math.sin(i / 20 * PI * 2) * 2.18, 0.88], { glow: i % 2 ? 3 : 0.8 })), extrude([[-0.24, 0.3], [0.24, 0.3], [0, -0.32]], 0.12, gold(), [0, 5.0, 1.0]), box(0.5, 2.4, 0.3, '#8a4a2a', [0, 0.8, 0.3]),
        person({ shirt: '#2c2a4a', hair: '#2a1a14', style: 'short', hat: 'top', hatColor: '#2c2a4a', mood: 'joy', skin: '#f0bd93', left: [0.85, 1.85, 0.2], right: [-0.6, 1.0, 0.45], look: [0.5, 0.1], extra: [box(0.3, 0.15, 0.1, '#ffc83a', [0, 1.36, 0.3])] }, [-2.95, 0, 2.1], [0, 0.2, 0], 1.1), person({ shirt: '#ffb52e', hair: '#6b3a1e', style: 'tails', mood: 'wow', skin: '#c08258', left: [0.45, 2.35, 0.3], right: [-0.45, 2.35, 0.3], look: [-0.6, 0.2] }, [2.95, 0, 2.2], [0, -0.35, 0], 1.08), beam([-6, 8, 0], [0, 2, 0.5], 1.6, '#fff0c8', 0.08), beam([6, 8, 0], [0, 2, 0.5], 1.6, '#c8fff4', 0.08), bits(30, [1.5, 4], [3, 5])];
    },
  },
  // 심지가 타들어 가는 자명종과 불꽃놀이
  timer: {
    eye: [0, 1.75, 9.4], at: [0, 2.1, 0], fov: 38, lens: 0.05, focus: [0, 2, 2], bg: '#141a48', dome: ['#8a9cf0', '#4a2a4a', 0.6], bloom: 0.7, exposure: 1.05, range: 11,
    lamps: [{ at: [-1, 6, 9], to: [0, 1.6, 1.8], color: '#ffe4c4', power: 85, angle: 0.5, size: 0.7 }, { at: [2.0, 1.2, 3.4], color: '#ffa040', power: 5, size: 0.3 }],
    build() {
      const face = drawTex(512, 512, (g) => { g.fillStyle = '#fff8e6'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#1b2146'; for (let i = 0; i < 12; i++) { g.save(); g.translate(256, 256); g.rotate(i * PI / 6); g.fillRect(-8, -225, 16, i % 3 ? 26 : 50); g.restore(); } });
      const clock = group([cyl(1.45, 1.45, 0.7, '#e8432f', [0, 0, 0], [PI / 2, 0, 0], {}, 70), (() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.28, 60), plane(1, 1, '#fff', [0, 0, 0], [0, 0, 0], { map: face }).material); m.position.z = 0.36; m.receiveShadow = true; return m; })(), ring(1.3, 0.24, '#e8432f', [0, 0, 0.36]), box(0.15, 1.0, 0.05, '#1b2146', [0, 0.42, 0.42]), box(0.15, 0.72, 0.05, '#1b2146', [-0.28, 0.18, 0.42], [0, 0, 0.95]), cyl(0.13, 0.13, 0.12, gold(), [0, 0, 0.42], [PI / 2, 0, 0]), [-1, 1].map((x) => [ball(0.48, gold(), [x * 0.85, 1.5, 0], {}, [1, 0.8, 1]), cyl(0.1, 0.13, 0.7, '#8a2418', [x * 0.95, -1.5, 0], [0, 0, x * 0.4])]), box(0.12, 0.5, 0.12, gold(), [0, 1.65, 0])], [0, 2.05, 1.5], [0, 0, -0.06]);
      const rocket = (x, y, z, r, c, s = 1) => group([cyl(0.2, 0.2, 0.95, c, [0, 0, 0]), many(2, (i) => cyl(0.205, 0.205, 0.12, '#fff3dc', [0, -0.2 + i * 0.4, 0])), cone(0.29, 0.42, '#ffd23a', [0, 0.68, 0]), cyl(0.03, 0.03, 1.4, '#c89058', [0.2, -0.75, 0])], [x, y, z], [0, 0, r], s);
      const burst = (x, y, z, c, r) => many(78, (i) => { const a = (i % 26) / 26 * PI * 2, d = r * [0.45, 0.75, 1.05][Math.floor(i / 26)], q = box(0.09, 0.09, 0.6, c, [x + Math.cos(a) * d, y + Math.sin(a) * d, z], [0, 0, 0], 0.03, { glow: 2.4 }); q.lookAt(x, y, z); q.castShadow = false; return q; });
      const fuse = tube([[1.1, 1.0, 1.7], [1.5, 0.5, 2.4], [1.95, 0.6, 3.0], [2.0, 1.1, 3.1]], 0.07, '#e9c78d'), spark = [ball(0.13, '#fff6c0', [2.0, 1.15, 3.1], { glow: 5 }), halo('#ffb040', 1.7, [2.0, 1.15, 3.1], 0.7), many(22, () => { const a = rnd(PI * 2), d = rnd(0.2, 0.62), q = box(0.035, 0.16, 0.035, '#ffd060', [2.0 + Math.cos(a) * d, 1.15 + Math.sin(a) * d, 3.1], [0, 0, a - PI / 2], 0.01, { glow: 4 }); q.castShadow = false; return q; })];
      return [sky('#0c1038', '#3a3a8a', '#1a1a4a'), stars(130, 70), box(40, 0.2, 20, '#3a3468', [0, -0.1, 0]), many(12, (i) => box(1.9, 1.2 + (i % 4) * 0.7, 1, '#1c1e4c', [-11 + i * 2, 0.6, -8])), burst(-4.2, 5.2, -9, '#ff6a8a', 2.1), burst(4.5, 5.4, -9, '#ffd23a', 2.2), burst(0.2, 6.6, -12, '#5ae0ff', 2.2), clock, rocket(-1.75, 1.75, 1.3, 0.35, '#3aa0ff', 1.1), rocket(1.75, 1.9, 1.2, -0.35, '#4ac07a', 1.1), fuse, spark,
        person({ shirt: '#ffb52e', hair: '#2a1a14', style: 'spiky', mood: 'scared', skin: '#f0bd93', left: [0.66, 1.85, 0.12], right: [-0.66, 1.85, 0.12], look: [0.6, 0] }, [-2.95, 0, 2.4], [0, 0.3, 0], 1.08), person({ shirt: '#4ab0a0', hair: '#6b3a1e', style: 'bob', mood: 'joy', skin: '#c08258', left: [0.66, 1.85, 0.12], right: [-0.66, 1.85, 0.12], look: [-0.5, 0] }, [3.15, 0, 2.2], [0, -0.35, 0], 1.05)];
    },
  },
  // 교실 한가운데서 자는 곰. 발끝으로 지나가는 아이들
  noise: {
    ...day, eye: [0, 1.9, 10.8], at: [0, 2.0, 0], fov: 38, lens: 0.06, focus: [0, 1.7, 2.4], bg: '#4a78b0', key: { at: [-6, 8, 9], color: '#ffe8c8', power: 2.1, size: 2 }, dome: ['#a8c4ff', '#8a6a5a', 0.85],
    build() {
      const c = '#9a6238', bear = group([ball(1.9, c, [0.25, 0.9, -0.9], { rough: 1 }, [1.25, 0.95, 0.9]), box(2.1, 1.5, 1.3, c, [0, 0.85, 0.45], [0.05, 0, 0.09], 0.5), [-1, 1].map((x) => [ball(0.36, c, [x * 0.86 - 0.06, 1.62 + x * 0.08, 0.35], {}, [1, 1, 0.6]), ball(0.2, '#e0b48a', [x * 0.86 - 0.06, 1.62 + x * 0.08, 0.55], {}, [1, 1, 0.5]), ring(0.17, 0.045, dark, [x * 0.5, 1.02 + x * 0.05, 1.12], [0, 0, PI + 0.09], {}, PI), box(0.75, 0.42, 0.7, '#8a5630', [x * 1.05, 0.2, 1.0], [0, -x * 0.35, 0], 0.18)]), box(0.95, 0.6, 0.36, '#f0d8b0', [0.02, 0.68, 1.14], [0, 0, 0.09], 0.2), box(0.34, 0.22, 0.16, dark, [0, 0.86, 1.32], [0, 0, 0.09], 0.08), ball(0.26, glass({ opacity: 0.45 }), [0.32, 0.72, 1.5])], [0, 0.5, 1.8]);
      const cap = group([cone(0.75, 1.3, '#3a6ae0', [0, 0.55, 0]), cyl(0.8, 0.8, 0.22, '#fff6e6', [0, 0, 0]), ball(0.2, '#fff6e6', [0, 1.25, 0])], [-0.12, 2.3, 2.05], [0, 0, 0.32], 0.95);
      const zs = [['Z', 0.7, 1.5, 3.1], ['Z', 1.0, 2.05, 3.7], ['Z', 1.35, 2.75, 4.3]].map(([t, s, x, y]) => neon(t, s, '#ffffff', 0.9, [x, y, 1.9], [0, 0, -0.15]));
      const hush = (o, x, z, ry, m) => person({ left: m ? [0.12, 1.62, 0.66] : [0.72, 1.55, 0.2], right: m ? [-0.72, 1.55, 0.2] : [-0.12, 1.62, 0.66], legPose: [-0.75, 0.15], ...o }, [x, 0.15, z], [0, ry, 0], 1.05);
      return [classroom('#6f9fd0', '#c99a6a'), bear, cap, zs, hush({ shirt: '#ffb52e', hair: '#2a1a14', style: 'short', mood: 'wow', skin: '#f0bd93', look: [0.6, -0.1] }, -3.0, 2.5, 0.4, 1), hush({ shirt: '#e8483a', hair: '#6b3a1e', style: 'tails', mood: 'scared', skin: '#c08258', look: [-0.6, -0.1] }, 3.1, 2.4, -0.45, 0), desk([-5.2, 0, -0.6], [0, 0.3, 0]), desk([5.2, 0, -0.6], [0, -0.3, 0])];
    },
  },
  // 쌓아 올린 점수 탑과 트로피
  score: {
    ...day, eye: [0, 1.7, 9.8], at: [0, 2.2, 0], fov: 39, lens: 0.05, focus: [0, 2.4, 1.6], bg: '#7cc0ff',
    build() {
      const tower = (x, n, c) => many(n, (i) => group([box(1.7, 0.52, 1.4, new THREE.Color(c).multiplyScalar(i % 2 ? 0.88 : 1), [0, 0, 0], [0, 0, 0], 0.08), [-0.5, 0, 0.5].map((q) => cyl(0.18, 0.18, 0.1, c, [q, 0.3, 0.25]))], [x + rnd(-0.05, 0.05), 0.26 + i * 0.54, 1.2], [0, rnd(-0.12, 0.12), 0])), top = (n) => 0.02 + n * 0.54;
      const cup = group([cyl(0.34, 0.2, 0.5, gold(), [0, 0.3, 0]), [-1, 1].map((q) => ring(0.16, 0.04, gold(), [q * 0.36, 0.32, 0])), cyl(0.07, 0.07, 0.26, gold(), [0, -0.05, 0]), cyl(0.24, 0.28, 0.14, '#5a3a24', [0, -0.22, 0])], [0, top(3) + 2.62, 1.45], [0, 0, 0], 1.1);
      return [sky('#4aa8f4', '#d6f0ff', '#a8d8ff'), box(40, 0.2, 24, '#f4e0b4', [0, -0.1, 0]), many(5, (i) => puff(-15 + i * 7.5, 6 + rnd(4), -28, 1.6, '#fff', 7)), tower(0, 3, '#ffb52e'), tower(-2.55, 2, '#f0503c'), tower(2.55, 1, '#3a86e0'), cup,
        person({ shirt: '#ffc83a', pants: '#5a3a8a', hair: '#2a1a14', style: 'spiky', mood: 'joy', skin: '#f0bd93', left: [0.32, 2.5, 0.3], right: [-0.32, 2.5, 0.3] }, [0, top(3), 1.25], [0, 0, 0], 1.0), person({ shirt: '#f0503c', hair: '#6b3a1e', style: 'tails', mood: 'joy', skin: '#c08258', left: [0.55, 1.5, 0.5], right: [-0.6, 2.35, 0.25], look: [0.4, 0.2] }, [-2.55, top(2), 1.3], [0, 0.2, 0], 1.0), person({ shirt: '#3a86e0', hair: '#1d1716', style: 'bob', mood: 'wow', skin: '#f5cba6', left: [0.6, 2.3, 0.25], right: [-0.55, 1.5, 0.5], look: [-0.5, 0.3] }, [2.55, top(1), 1.4], [0, -0.2, 0], 1.0), bits(56, [0, 4], [1.6, 5.2])];
    },
  },
  counseling: {
    ...day, eye: [0.1, 3.3, 9.1], at: [0, 1.85, 0.6], fov: 37, focus: [0, 1.6, 2], bg: '#a2cbbc',
    build() {
      const page = (x, r) => card((g, w, h) => {
        g.fillStyle = '#3f8f79'; g.fillRect(w * 0.18, h * 0.18, w * 0.54, h * 0.08);
        g.fillStyle = '#b0c6bd';
        for (const y of [0.36, 0.5, 0.64, 0.78]) g.fillRect(w * 0.18, h * y, w * 0.64, h * 0.018);
      }, { w: 1.12, h: 1.45, bg: '#fff5df', back: '#3f8f79' }, [x, 1.83, 2.15], r);
      const notebook = [page(-0.56, [-0.32, 0.03, -0.11]), page(0.56, [-0.32, -0.03, 0.11]),
        box(0.09, 1.41, 0.1, '#338575', [0, 1.83, 2.15], [-0.32, 0, 0])];
      return [classroom('#a2cbbc', '#d6a984'), desk([0, 0, 1.78], [0, 0, 0], 1.25), notebook,
        person({ shirt: '#4b728e', style: 'bun', glasses: true, left: [0.84, 1.24, 0.34], look: [0.48, 0] }, [-1.8, 0, 1.32], [0, 0.36, 0], 1.05),
        person({ shirt: '#efa955', style: 'bob', right: [-0.75, 1.28, 0.48], look: [-0.45, 0] }, [1.82, 0, 1.46], [0, -0.33, 0], 0.95)];
    },
  },
  'record-review': {
    ...day, eye: [0.25, 2.45, 9.5], at: [0, 2.25, 0.5], fov: 38, focus: [0, 2.2, 1.6], bg: '#b4c8ed',
    build() {
      const sheet = (verified, x, tilt) => card((g, w, h) => {
        const accent = verified ? '#287f63' : '#a96643';
        g.fillStyle = accent; g.fillRect(w * 0.15, h * 0.16, w * 0.5, h * 0.08);
        for (const y of [0.36, 0.52, 0.68]) {
          g.fillStyle = '#a8b4ca'; g.fillRect(w * 0.36, h * y, w * 0.45, h * 0.035);
          g.strokeStyle = accent; g.lineWidth = w * 0.025; g.beginPath();
          g.moveTo(w * 0.17, h * (y + 0.01));
          if (verified) { g.lineTo(w * 0.21, h * (y + 0.04)); g.lineTo(w * 0.29, h * (y - 0.03)); }
          else g.lineTo(w * 0.27, h * (y + 0.01));
          g.stroke();
        }
      }, { w: 1.87, h: 2.43, bg: '#fbf6ed', back: '#506ca9' }, [x, 2.18, 1.8], [0.03, 0, tilt]);
      const magnifier = group([ring(0.47, 0.055, '#244176', [0, 0, 0]),
        box(0.13, 0.68, 0.13, '#244176', [0, -0.72, 0], [0, 0, 0], 0.06)], [1.03, 1.86, 2.37], [0, 0, 0.55]);
      return [classroom('#b4c8ed', '#bca7af'), desk([-0.38, 0, 1.45], [0, 0, 0], 1.1), sheet(false, -1.36, 0.14),
        sheet(true, 0.79, -0.09), magnifier,
        person({ shirt: '#536caa', style: 'short', glasses: true, left: [0.55, 1.2, 0.36], right: [-0.8, 1.48, 0.19], look: [-0.55, 0.15] }, [2.75, 0, 1.62], [0, -0.28, 0], 1.0)];
    },
  },
};
