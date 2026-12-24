import { THREE, SANS, PI, many, box, cyl, ball, ring, tube, group, person, label, halo, neon, screen, steel, gold, rnd, pick, extrude, beam } from './common.js';

// 음표: 머리 하나 또는 둘을 묶은 8분음표. kind 가 '?' 면 사라진 자리
function note(kind, c, p, r = [0, 0, 0], s = 1) {
  const o = { glow: 0.35, rough: 0.25 };
  const head = (x) => ball(0.3, c, [x, 0, 0], o, [1.25, 0.9, 0.7]), stem = (x) => box(0.09, 1.25, 0.09, c, [x + 0.31, 0.64, 0], [0, 0, 0], 0.03, o);
  return group(kind === 'ee' ? [head(-0.5), head(0.5), stem(-0.5), stem(0.5), box(1.09, 0.24, 0.11, c, [0.31, 1.24, 0], [0, 0, 0], 0.04, o)] : [head(-0.1), stem(-0.1)], p, r, s);
}
// 옆모습 물고기 (폭 1.6)
function fish(c, p, r = [0, 0, 0], s = 1, fin = c) {
  return group([ball(0.5, c, [0, 0, 0], { rough: 0.35 }, [1.35, 0.85, 0.55]), extrude([[0, 0], [0.55, 0.45], [0.42, 0], [0.55, -0.45]], 0.12, fin, [0.5, 0, -0.06]), extrude([[-0.3, 0], [0.3, 0], [0.2, 0.34], [-0.05, 0.3]], 0.1, fin, [0.02, 0.32, -0.05]),
    ball(0.12, '#ffffff', [-0.4, 0.12, 0.22]), ball(0.065, '#14100f', [-0.44, 0.12, 0.31]), extrude([[0, 0], [0.32, 0.16], [0.28, -0.14]], 0.05, fin, [0, -0.05, 0.27])], p, r, s);
}
const bag = (c, p, r = [0, 0, 0], s = 1) => group([ball(0.46, c, [0, 0, 0], { rough: 0.3 }, [1, 0.92, 0.75]), ball(0.2, c, [0, 0.44, 0], { rough: 0.3 }, [0.8, 0.7, 0.7]), ...[-1, 1].map((x) => extrude([[0, 0], [0.16, 0.36], [0.02, 0.4], [-0.1, 0.05]], 0.06, c, [x * 0.1, 0.52, 0], [0, x < 0 ? PI : 0, 0]))], p, r, s);
const bottle = (c, p, r = [0, 0, 0], s = 1) => group([cyl(0.22, 0.22, 0.75, c, [0, 0, 0], [0, 0, 0], { rough: 0.1, opacity: 0.75 }), cyl(0.09, 0.22, 0.2, c, [0, 0.47, 0], [0, 0, 0], { rough: 0.1, opacity: 0.75 }), cyl(0.1, 0.1, 0.12, '#2f6fae', [0, 0.62, 0]), cyl(0.225, 0.225, 0.26, '#fff6e0', [0, 0, 0])], p, r, s);
const tire = (p, r = [0, 0, 0], s = 1) => group([ring(0.38, 0.17, '#22252a', [0, 0, 0], [0, 0, 0], { rough: 0.8 })], p, r, s);

export const scenes = {
  // 무대 위 손뼉 치는 두 아이. 오선 위로 음표가 떠 있고 한 자리만 비어 있다
  rhythm: {
    eye: [0, 1.95, 9.2], at: [0, 2.15, 0], fov: 38, lens: 0.06, focus: [0, 2, 2], bg: '#180c2c', dome: ['#9a7ae8', '#2a1230', 0.5], bloom: 0.7, exposure: 1.08,
    lamps: [{ at: [-4, 7.5, 6], to: [-1.8, 1.5, 2], color: '#ffd9a0', power: 95, angle: 0.4, size: 0.6 }, { at: [4, 7.5, 6], to: [1.8, 1.5, 2], color: '#ffd9a0', power: 95, angle: 0.4, size: 0.6 }, { at: [-6, 3, -1], color: '#ff5ab8', power: 38, shadow: false }, { at: [6, 3, -1], color: '#3cd0ff', power: 38, shadow: false }],
    build() {
      const line = (x, i) => 3.0 + i * 0.3 + Math.sin(x * 0.55) * 0.24;
      const staff = many(5, (i) => tube(many(15, (k) => { const x = -7 + k; return [x, line(x, i), 0]; }), 0.022, '#ffe6a8', { glow: 1.6 }));
      const at = (x, k) => [x, line(x, k), 0.1];
      const hole = at(1.15, 1.4), gap = group([...many(22, (i) => { const a = i / 22 * PI * 2; return box(0.2, 0.07, 0.07, '#ffd860', [Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0], [0, 0, a + PI / 2], 0.03, { glow: 2.4 }); }), neon('?', 1.35, '#ffe9a0', 1.6, [0, 0, 0.05])], [hole[0], hole[1] + 0.25, 0.3]);
      const notes = [note('q', '#ffc23a', at(-3.9, 0.8), [0, 0, 0.05], 0.95), note('ee', '#ff7ab8', at(-0.95, 1.4), [0, 0, -0.04], 0.95), note('q', '#5de0d0', at(3.9, 0.8), [0, 0, -0.06], 0.95), halo('#ffd060', 3.2, [hole[0], hole[1] + 0.25, 0.1], 0.5)];
      const clap = { left: [0.1, 1.08, 0.98], right: [-0.1, 1.08, 0.98] };
      const a = person({ shirt: '#f0603c', pants: '#2c3a5a', hair: '#2a1a14', style: 'spiky', mood: 'joy', skin: '#e9b48a', ...clap, look: [0.35, 0.25] }, [-2.15, 0.3, 2.3], [0, 0.32, 0], 1.08);
      const b = person({ shirt: '#3fa89a', pants: '#5a3a6a', hair: '#7a3f1e', style: 'tails', mood: 'joy', skin: '#f5cba6', ...clap, look: [-0.35, 0.25] }, [2.15, 0.3, 2.3], [0, -0.32, 0], 1.08);
      const burst = (x) => many(10, (i) => { const t = (i < 5 ? 0 : PI) + (i % 5 - 2) * 0.36, q = box(0.055, i % 2 ? 0.26 : 0.4, 0.055, '#fff0b0', [x + Math.cos(t) * 0.68, 1.46 + Math.sin(t) * 0.6, 3.45], [0, 0, t - PI / 2], 0.02, { glow: 2.6 }); q.castShadow = false; return q; });
      const mic = group([cyl(0.36, 0.42, 0.1, steel('#5a6470'), [0, 0.05, 0]), cyl(0.045, 0.045, 1.0, steel(), [0, 0.55, 0]), cyl(0.12, 0.09, 0.38, '#1d1c26', [0, 1.14, 0]), ball(0.23, steel('#c8d0d8', { rough: 0.55 }), [0, 1.42, 0]), ring(0.2, 0.035, gold(), [0, 1.33, 0], [PI / 2, 0, 0]), ...many(3, (i) => ring(0.42 + i * 0.2, 0.018, '#8fe8ff', [0, 1.42, 0], [0, 0, 0], { glow: 1.6 - i * 0.4 }))], [0, 0.3, 3.0], [0, 0, 0], 1.0);
      const drum = (x, c) => group([cyl(0.62, 0.62, 0.7, c, [0, 0.35, 0]), cyl(0.64, 0.64, 0.05, '#fbf3e2', [0, 0.72, 0]), ring(0.63, 0.045, gold(), [0, 0.7, 0], [PI / 2, 0, 0]), ring(0.63, 0.045, gold(), [0, 0.03, 0], [PI / 2, 0, 0])], [x, 0.3, 1.0]);
      const curtain = many(30, (i) => cyl(0.4, 0.46, 9, i % 2 ? '#5a1f6a' : '#6c2a7c', [-10 + i * 0.7, 4, -3.4 + (i % 2) * 0.22], [0, 0, 0], { rough: 1 }, 16));
      const stage = [box(18, 0.3, 7, '#7a4a34', [0, 0.15, 1.2], [0, 0, 0], 0.05), ...many(18, (i) => box(0.9, 0.02, 6.9, new THREE.Color('#9a6244').multiplyScalar(rnd(0.85, 1.1)), [-8 + i * 0.95, 0.31, 1.2], [0, 0, 0], 0.01)), ...many(17, (i) => { const q = ball(0.1, '#ffd88a', [-6.4 + i * 0.8, 0.16, 4.74], { glow: 3 }); q.castShadow = false; return q; }), box(30, 0.1, 20, '#1c1024', [0, -0.05, 6])];
      const dust = many(34, () => { const q = ball(rnd(0.02, 0.06), pick(['#ffe6a0', '#ffb0e0', '#a0f0ff']), [rnd(-6.5, 6.5), rnd(1, 5.6), rnd(-2, 1)], { glow: 2.4 }); q.castShadow = false; return q; });
      return [curtain, stage, staff, notes, gap, a, b, burst(-1.8), burst(1.8), mic, drum(-4.3, '#d8483a'), drum(4.3, '#3a7ad8'), dust, beam([-4, 7.5, 1], [-1.8, 0.3, 2], 1.3, '#ffe0b0', 0.07), beam([4, 7.5, 1], [1.8, 0.3, 2], 1.3, '#ffe0b0', 0.07)];
    },
  },
  // 바닷가 작업장. 로봇이 검은 물고기와 검은 봉지를 양손에 들고 헷갈려 한다
  teach: {
    eye: [0, 2.35, 10.9], at: [0, 1.95, 0], fov: 38, lens: 0.05, focus: [0, 2, 2], bg: '#0e2f42', dome: ['#a8e4f4', '#2a4a4a', 0.75], bloom: 0.5, exposure: 1.08,
    lamps: [{ at: [-4.5, 7, 7], to: [0, 1.6, 1], color: '#fff0d4', power: 170, angle: 0.6, size: 0.9 }, { at: [5.5, 3.5, 2], color: '#7fe0ff', power: 30, shadow: false }, { at: [-5.5, 3, 0], color: '#ffb070', power: 26, shadow: false }],
    build() {
      const metal = steel('#dfe8ec', { rough: 0.45, metal: 0.25 }), blue = '#3f9ac8';
      const face = screen(1.72, 1.02, (g) => { g.fillStyle = '#0c1c28'; g.fillRect(0, 0, 1024, 700); g.strokeStyle = '#7df0ff'; g.fillStyle = '#7df0ff'; g.lineWidth = 34; g.lineCap = 'round'; for (const x of [300, 724]) { g.beginPath(); g.arc(x, 250, 70, 0, 7); g.fill(); } g.beginPath(); g.moveTo(400, 480); g.quadraticCurveTo(456, 420, 512, 480); g.quadraticCurveTo(568, 540, 624, 480); g.stroke(); g.fillStyle = '#0c1c28'; for (const x of [325, 749]) { g.beginPath(); g.arc(x, 226, 24, 0, 7); g.fill(); } }, 1.1, [0, 2.75, 0.66]);
      const arm = (x) => tube([[x * 0.95, 1.55, 0], [x * 1.6, 1.35, 0.3], [x * 2.05, 1.95, 0.6]], 0.13, '#8d9aa4', { metal: 0.6, rough: 0.35 });
      const robot = group([box(2.1, 1.4, 1.25, metal, [0, 2.75, 0], [0, 0, 0], 0.3), face, box(1.5, 1.15, 0.95, blue, [0, 1.35, 0], [0, 0, 0], 0.24), label('AI', 0.7, 0.42, { bg: '#fff3d8', ink: '#1f4a63', size: 0.8 }, [0, 1.42, 0.49]), cyl(0.05, 0.05, 0.45, '#8d9aa4', [0, 3.66, 0]), ball(0.16, '#ffc23a', [0, 3.96, 0], { glow: 2 }), halo('#ffd060', 1.1, [0, 3.96, 0.1], 0.5), ...[-1, 1].flatMap((x) => [cyl(0.24, 0.24, 0.16, blue, [x * 1.12, 2.75, 0], [0, 0, PI / 2]), arm(x), ball(0.2, blue, [x * 2.05, 1.95, 0.6]), cyl(0.3, 0.36, 0.5, '#5a6a74', [x * 0.42, 0.55, 0]), box(0.58, 0.24, 0.8, '#33424c', [x * 0.42, 0.24, 0.1], [0, 0, 0], 0.1)])], [0, 0.1, 0.5], [0, 0, 0], 1.0);
      const held = [fish('#22262c', [-2.35, 2.78, 1.35], [0, 0.25, 0.12], 1.25, '#3a4048'), bag('#22252a', [2.3, 2.62, 1.35], [0, -0.2, -0.1], 1.2), ...[[-2.35, 3.72], [2.3, 3.78]].map(([x, y]) => neon('?', 1.05, '#ff5a3a', 1.1, [x, y + 0.12, 1.35]))];
      const crate = (x, c, text, things) => group([box(2.3, 0.12, 1.5, '#a8763f', [0, 0.1, 0]), ...[-0.7, 0.7].map((z) => box(2.3, 0.8, 0.1, '#c08a4e', [0, 0.5, z], [0, 0, 0], 0.03)), ...[-1.1, 1.1].map((q) => box(0.1, 0.8, 1.5, '#b07c44', [q, 0.5, 0], [0, 0, 0], 0.03)), label(text, 1.35, 0.52, { bg: c, ink: '#fffaf0', font: SANS, size: 0.72 }, [0, 0.52, 0.765]), ...things], [x, 0, 2.7], [0, x < 0 ? 0.16 : -0.16, 0]);
      const left = crate(-2.75, '#2f7fb0', '물고기', [fish('#f08a3c', [-0.5, 1.12, 0], [0, 0.2, 0.3], 0.85, '#ffb25a'), fish('#4a8fe0', [0.45, 1.1, 0.15], [0, -0.3, -0.25], 0.8, '#7ab8ff'), fish('#e8c23c', [0.1, 1.35, -0.3], [0, 0.1, 0.9], 0.7, '#fff0a0')]);
      const right = crate(2.75, '#c4573a', '쓰레기', [bottle('#a8e0ea', [-0.6, 1.15, 0.05], [0, 0, 0.4], 0.95), tire([0.45, 1.15, -0.05], [0.15, 0.35, 0], 0.95), bag('#f4f6f7', [-0.05, 1.12, 0.25], [0, 0.2, 0.05], 0.68)]);
      const kid = person({ shirt: '#f0b43c', pants: '#2c3a5a', hair: '#2a1a14', style: 'bob', mood: 'wow', skin: '#f0bd93', left: [0.62, 2.1, 0.4], right: [-0.4, 1.35, 0.6], look: [0.6, 0.25], tilt: 0.06 }, [-4.3, 0.25, 0.6], [0, 0.45, 0], 1.15);
      const pal = person({ shirt: '#5a8ad0', pants: '#4a3a2a', hair: '#6b3a1e', style: 'short', hat: 'cap', hatColor: '#e8483a', mood: 'joy', skin: '#c98d5e', left: [0.4, 1.35, 0.6], right: [-0.62, 2.1, 0.4], look: [-0.6, 0.25] }, [4.3, 0.25, 0.6], [0, -0.45, 0], 1.15);
      const water = [box(60, 0.2, 40, '#2f8fae', [0, -0.35, -24], [0, 0, 0], 0.02, { rough: 0.2 }), ...many(26, () => { const q = box(rnd(0.8, 2.4), 0.04, 0.08, '#c8f0f6', [rnd(-16, 16), -0.22, rnd(-26, -5)], [0, 0, 0], 0.02, { glow: 0.3 }); q.castShadow = false; return q; })];
      const planks = many(22, (i) => box(1.05, 0.2, 9.5, new THREE.Color('#b98a5a').multiplyScalar(rnd(0.85, 1.12)), [-11 + i * 1.07, -0.1, 1.2], [0, 0, 0], 0.03));
      const posts = [-6.6, -2.3, 2.3, 6.6].map((x) => group([cyl(0.2, 0.22, 1.5, '#8a5c3a', [0, 0.6, 0]), cyl(0.25, 0.25, 0.12, '#f4efe4', [0, 1.38, 0])], [x, 0, -3.1])), rope = many(3, (i) => tube(many(7, (k) => [-6.6 + i * 4.4 + k / 6 * 4.4, 1.15 - Math.sin(k / 6 * PI) * 0.4, -3.1]), 0.05, '#e8d8b0'));
      const boat = group([extrude([[-1.6, 0.6], [1.6, 0.6], [1.15, -0.1], [-1.2, -0.1]], 1.1, '#d8504a', [0, 0, 0]), box(1.1, 0.7, 0.8, '#f8f0e0', [-0.2, 0.95, 0.55]), cyl(0.05, 0.05, 1.6, '#8a5c3a', [0.7, 1.4, 0.55])], [8.4, 0, -13], [0, -0.2, 0], 1.5);
      const isle = many(5, (i) => ball(2.6, '#5aae84', [-20 + i * 10.5, -1.5, -34], { rough: 1 }, [1.7, 1, 1]));
      return [box(90, 46, 0.2, '#8fd4e8', [0, 14, -46], [0, 0, 0], 0.02, { glow: 0.55 }), water, isle, boat, planks, posts, rope, robot, held, left, right, kid, pal, ...many(5, (i) => group(many(5, (k) => { const q = ball(1.5, '#ffffff', [k * 1.3 - 2.6, (k % 2) * 0.6, 0], { rough: 1, glow: 0.75 }); q.castShadow = false; return q; }), [-24 + i * 12, 10 + (i % 2) * 3, -42]))];
    },
  },
};
