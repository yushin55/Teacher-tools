import * as K from './kit.js';
import { spot } from './common.js';
const { THREE, V, box, cyl, ball, ring, cone, lathe, extrude, tube, plane, group, label, card, person, room, beam, halo, puff, sky, stars, gold, steel, mat, rnd, pick, drawTex, SERIF, SANS } = K;
const PI = Math.PI;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, n));
const shape = (kind, color) => (g, W, H) => { g.fillStyle = color; const x = W / 2, y = H * 0.56, r = W * 0.27; g.beginPath(); if (kind === 'o') g.arc(x, y, r, 0, 7); if (kind === 's') g.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8); if (kind === 't') { g.moveTo(x, y - r * 1.1); g.lineTo(x + r * 1.15, y + r * 0.9); g.lineTo(x - r * 1.15, y + r * 0.9); } g.fill(); };
const suit = (n, kind, color) => (g, W, H) => { shape(kind, color)(g, W, H); g.fillStyle = color; g.font = SERIF.replace('{}', H * 0.24); g.fillText(n, W * 0.12, H * 0.26); };

export const scenes = {
  // 거대한 금고 문이 열리며 금빛이 쏟아지고, 세 아이가 카드 세 장을 들이민다
  vault: {
    eye: [0.6, 1.9, 9.6], at: [0.15, 1.75, 0], fov: 36, lens: 0.07, focus: [0, 2, 2.6], bg: '#120d0a', exposure: 1.1, dome: ['#6d86b5', '#2a1c12', 0.5], bloom: 0.8,
    lamps: [{ at: [0.2, 3, -2.6], color: '#ffb545', power: 120, size: 0.6 }, { at: [-5, 6.5, 6], to: [0, 1.8, 1], color: '#ffd9a8', power: 120, angle: 0.5, size: 0.6 }, { at: [6, 3, 5], color: '#4f7dff', power: 26, shadow: false }],
    build() {
      const wall = [box(20, 0.2, 16, '#3b332f', [0, -0.1, 0]), ...many(9, (i) => box(2.1, 0.04, 16, i % 2 ? '#463c36' : '#39302b', [-8.6 + i * 2.15, 0.01, 0], [0, 0, 0], 0.01))];
      const face = new THREE.Shape(); face.moveTo(-10, -1); face.lineTo(10, -1); face.lineTo(10, 9); face.lineTo(-10, 9); face.closePath(); const hole = new THREE.Path(); hole.absarc(0, 2.75, 2.55, 0, PI * 2); face.holes.push(hole);
      const fw = new THREE.Mesh(new THREE.ExtrudeGeometry(face, { depth: 0.7, bevelEnabled: false, curveSegments: 72 }), steel('#54616b', { rough: 0.5 })); fw.position.set(0, 0, -1.5); fw.castShadow = fw.receiveShadow = true;
      const rim = [ring(2.62, 0.2, gold(), [0, 2.75, -0.75]), ...many(20, (i) => cyl(0.1, 0.1, 0.16, gold(), [Math.cos(i / 20 * PI * 2) * 3.1, 2.75 + Math.sin(i / 20 * PI * 2) * 3.1, -0.72], [PI / 2, 0, 0]))];
      const door = group([cyl(2.5, 2.42, 0.62, steel('#77858f'), [0, 0, 0], [PI / 2, 0, 0], {}, 80), cyl(1.95, 1.95, 0.7, steel('#5b6871'), [0, 0, 0.04], [PI / 2, 0, 0], {}, 80), ring(2.1, 0.07, gold(), [0, 0, 0.34]), ring(0.95, 0.1, gold(), [0, 0, 0.72]), cyl(0.3, 0.3, 0.7, gold(), [0, 0, 0.5], [PI / 2, 0, 0]),
        ...many(5, (i) => box(0.12, 1.9, 0.12, gold(), [0, 0, 0.72], [0, 0, i * PI / 5], 0.05)), ...many(12, (i) => cyl(0.15, 0.15, 0.5, steel('#c5ced4', { rough: 0.25 }), [Math.cos(i / 12 * PI * 2) * 2.52, Math.sin(i / 12 * PI * 2) * 2.52, -0.08], [0, 0, i / 12 * PI * 2 + PI / 2]))], [3.55, 2.75, 0.75], [0, 1.02, 0]);
      const hoard = [...many(46, () => box(0.7, 0.26, 0.34, gold({ glow: 0.12 }), [rnd(-2.2, 2.2), rnd(0.15, 1.7), rnd(-4.6, -3.2)], [0, rnd(-0.5, 0.5), 0], 0.05)), ...many(70, () => cyl(0.17, 0.17, 0.05, gold({ glow: 0.2 }), [rnd(-2.3, 2.3), rnd(0.02, 0.5), rnd(-3.3, -1.7)], [rnd(-0.6, 0.6), 0, rnd(-0.6, 0.6)])), box(12, 9, 0.2, '#5a3410', [0, 3, -5.2])];
      const kids = [
        person({ shirt: '#d9483b', hair: '#2a1a14', style: 'spiky', mood: 'joy', skin: '#f0bd93', left: [0.5, 2.35, 0.55], right: [-0.45, 2.45, 0.5], look: [0.05, 0.3] }, [0, 0, 2.5], [0, 0.1, 0]),
        person({ shirt: '#2f6fb5', hair: '#6b3a1e', style: 'tails', mood: 'wow', skin: '#f5cba6', left: [0.55, 1.1, 0.5], right: [-0.2, 1.62, 0.62], look: [0.55, 0.25] }, [-1.95, 0, 2.2], [0, 0.35, 0]),
        person({ shirt: '#e3a92f', hair: '#1b1614', style: 'short', mood: 'sly', skin: '#b9774f', glasses: '#1d1a18', left: [0.3, 1.5, 0.6], right: [-0.7, 1.9, 0.5], look: [-0.45, 0.2] }, [1.85, 0, 2.35], [0, -0.3, 0]),
      ];
      const cards = [card(suit('3', 'o', '#c9382c'), { glow: 0.04 }, [-0.62, 2.95, 3.15], [-0.1, 0.12, 0.2], 1.12), card(suit('5', 't', '#1f62ad'), { glow: 0.04 }, [0.12, 3.12, 3.2], [-0.1, 0, 0], 1.12), card(suit('4', 's', '#d08a12'), { glow: 0.04 }, [0.86, 2.95, 3.12], [-0.1, -0.12, -0.2], 1.12)];
      return [wall, fw, rim, door, hoard, kids, cards, beam([0, 2.9, -3], [-0.6, 1.4, 7], 3.6, '#ffb040', 0.2, 2), halo('#ffb040', 7, [0, 2.9, -2.4], 0.25)];
    },
  },
  // 붉게 달군 17을 내리치는 순간
  forge: {
    eye: [-1.2, 1.7, 8.6], at: [0.35, 1.75, 0], fov: 36, lens: 0.08, focus: [0.4, 1.8, 1.2], bg: '#140805', exposure: 1.1, dome: ['#5f6f9c', '#30150a', 0.42], bloom: 1.0,
    lamps: [{ at: [0.8, 3.0, 2.4], color: '#ff8a2a', power: 15, size: 0.4 }, { at: [4.6, 2, -2.4], color: '#ff5a1c', power: 80, size: 0.7 }, { at: [-5, 6, 6], to: [0, 1.6, 0], color: '#ffcf9f', power: 120, angle: 0.5, size: 0.5 }, { at: [-6, 3.5, -2], color: '#4a78ff', power: 70, shadow: false }],
    build() {
      const brick = many(9, (r) => many(13, (i) => box(1.26, 0.56, 0.3, new THREE.Color('#6b3a2b').multiplyScalar(rnd(0.6, 1.1)), [-8 + i * 1.32 + (r % 2) * 0.66, 0.35 + r * 0.62, -4.2], [0, 0, 0], 0.05)));
      const oven = [box(4.2, 5.4, 1.8, '#4a2c23', [4.8, 2.7, -3.3], [0, -0.25, 0], 0.15), group([extrude([[-1.1, 0], [1.1, 0], [1.1, 1.3], [0.75, 2], [0, 2.3], [-0.75, 2], [-1.1, 1.3]], 0.3, '#ff7a24', [0, 0, 0], [0, 0, 0], { glow: 3.2 }), ...many(18, () => ball(rnd(0.12, 0.28), '#ff4a10', [rnd(-1, 1), rnd(0.05, 0.4), 0.3], { glow: rnd(0.6, 2.4) }))], [4.55, 0.9, -2.4], [0, -0.25, 0])];
      const anvil = group([box(1.9, 0.44, 0.92, steel('#4b555d', { rough: 0.45 }), [0, 1.18, 0], [0, 0, 0], 0.07), cone(0.36, 1.0, steel('#4b555d', { rough: 0.45 }), [1.36, 1.2, 0], [0, 0, -PI / 2]), box(0.86, 0.5, 0.6, steel('#3f484f'), [0, 0.76, 0]), box(1.4, 0.26, 0.9, steel('#3f484f'), [0, 0.42, 0]), cyl(0.95, 1.05, 0.4, '#5d3a22', [0, 0.14, 0])], [0.7, 0, 1.2], [0, -0.12, 0]);
      const hot = (t, p, r, s, c = '#ff8a24', g = 2.6) => { const G = drawTex(256, 256, (q) => { q.font = '900 210px "Malgun Gothic"'; q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, 128, 138); }); return group(many(7, (i) => plane(1, 1, '#000', [0, 0, i * 0.022], [0, 0, 0], { opacity: 1, glow: g, glowColor: c })).map((m) => { m.material.alphaMap = G; m.material.map = null; m.material.alphaTest = 0.4; m.material.transparent = false; m.material.depthWrite = true; return m; }), p, r, s); };
      const digits = [hot('1', [0.4, 1.98, 1.45], [-0.12, -0.12, 0.03], 1.5, '#ff9a30', 3.4), hot('7', [1.02, 1.98, 1.4], [-0.12, -0.12, -0.03], 1.5, '#ff9a30', 3.4)];
      const hammer = group([cyl(0.075, 0.075, 1.5, '#8a5a33', [0, 0, 0]), box(0.56, 0.5, 0.96, steel('#707c85', { rough: 0.3 }), [0, 0.76, 0], [0, 0, 0], 0.07)], [-0.28, 3.3, 1.35], [0.15, 0.4, -0.75]);
      const smith = person({ shirt: '#b8412c', skin: '#c98a5e', hair: '#1d1310', style: 'none', hat: 'goggles', hatColor: '#c98a2c', mood: 'joy', left: [0.35, 2.4, 0.6], right: [-0.5, 2.72, 0.35], look: [0.35, -0.25], sleeve: 0, extra: [box(0.9, 0.92, 0.1, '#5a3a26', [0, 0.9, 0.29], [0, 0, 0], 0.05), box(0.12, 0.6, 0.1, '#5a3a26', [0.28, 1.4, 0.25]), box(0.12, 0.6, 0.1, '#5a3a26', [-0.28, 1.4, 0.25])], headExtra: [box(1.06, 0.34, 0.97, '#1d1310', [0, 0.38, -0.05], [0, 0, 0], 0.14)] }, [-0.95, 0, 0.9], [0, 0.5, 0], 1.15);
      const helper = person({ shirt: '#3b7a72', hair: '#7a4322', style: 'bun', skin: '#f3c7a0', mood: 'wow', left: [0.35, 1.72, 0.55], right: [-0.4, 1.7, 0.55], look: [-0.5, 0] }, [3.1, 0, 0.6], [0, -0.6, 0], 1.0);
      const sparks = many(110, () => { const a = rnd(PI * 2), e = rnd(0.05, 1.4), d = rnd(0.35, 3.6) * rnd(0.4, 1); const q = V(0.75 + Math.cos(a) * Math.cos(e) * d, 2.1 + Math.sin(e) * d * 0.85 - d * d * 0.05, 1.5 + Math.sin(a) * Math.cos(e) * d * 0.7), s = box(0.028, 0.028, rnd(0.08, 0.26), '#ffb040', q.toArray(), [0, 0, 0], 0.01, { glow: rnd(3, 8) }); s.lookAt(0.75, 2, 1.5); s.castShadow = false; return s; });
      const tiles = [['5', -3.3, 0.5, 2.2, 0.4], ['×', -2.35, 0.5, 2.9, -0.2], ['3', 2.7, 0.5, 2.9, -0.35], ['+', 3.7, 0.5, 2.3, 0.2]].map(([t, x, y, z, r]) => group([box(0.92, 0.92, 0.36, steel('#39434b', { rough: 0.5 }), [0, 0, 0], [0, 0, 0], 0.08), hot(t, [0, 0, 0.2], [0, 0, 0], 0.72, '#ff7a24', 1.7)], [x, y, z], [-0.25, r, 0]));
      return [room({ floor: '#4a342a', wall: '#2c1a14', w: 18, d: 12 }), brick, oven, anvil, digits, hammer, smith, helper, sparks, tiles, halo('#ff8a24', 4.2, [0.75, 2.2, 1.7], 0.2)];
    },
  },
  // 낱말 기차가 다리 위로 달려 나온다
  chain: {
    eye: [-3.7, 1.75, 9.6], at: [0.5, 1.85, 0], fov: 38, lens: 0.05, focus: [-0.3, 2, 4], bg: '#f3b27a', exposure: 1.0, fog: ['#f0b48a', 20, 70], range: 14, dome: ['#a9c4ea', '#8a5a3a', 0.85], key: { at: [-9, 9, 12], color: '#ffd9a6', power: 3.4, size: 2.4 }, bloom: 0.45, vig: 0.3,
    build() {
      const loco = (() => { const red = '#c43a2c', dk = '#20262b'; return group([cyl(0.86, 0.86, 3.0, dk, [0, 1.75, 0.1], [PI / 2, 0, 0], { rough: 0.35, metal: 0.3 }), cyl(0.94, 0.94, 0.26, red, [0, 1.75, 1.62], [PI / 2, 0, 0]), cyl(0.74, 0.74, 0.3, '#f4e8cf', [0, 1.75, 1.66], [PI / 2, 0, 0]),
        cyl(0.6, 0.6, 0.06, '#c43a2c', [0, 1.75, 1.82], [PI / 2, 0, 0]), ring(0.74, 0.05, gold(), [0, 1.75, 1.8]), label('A', 0.8, 0.8, { bg: '#c43a2c', ink: '#fff3d6', size: 0.86, font: SERIF }, [0, 1.75, 1.862]), ...many(8, (i) => ball(0.05, gold(), [Math.cos(i * PI / 4) * 0.67, 1.75 + Math.sin(i * PI / 4) * 0.67, 1.82])),
        ring(0.88, 0.06, gold(), [0, 1.75, 0.9]), ring(0.88, 0.06, gold(), [0, 1.75, -0.2]), cyl(0.3, 0.2, 0.75, dk, [0, 2.86, 1.0]), cyl(0.4, 0.3, 0.2, gold(), [0, 3.28, 1.0]), ball(0.28, gold(), [0, 2.64, 0.1]), cyl(0.19, 0.19, 0.2, gold(), [0, 2.78, 1.62], [PI / 2, 0, 0]), ball(0.17, '#fff3c0', [0, 2.78, 1.74], { glow: 5 }),
        box(1.9, 0.34, 4.6, red, [0, 0.86, -0.5], [0, 0, 0], 0.08), box(2.1, 0.5, 0.3, red, [0, 0.82, 1.95], [0, 0, 0], 0.08), extrude([[-1.05, 0], [1.05, 0], [0.7, -0.55], [-0.7, -0.55]], 0.4, gold(), [0, 0.62, 2.15], [0.35, 0, 0]),
        box(1.9, 0.2, 1.7, red, [0, 1.15, -2.1]), box(0.16, 1.5, 0.16, red, [-0.85, 2, -1.4]), box(0.16, 1.5, 0.16, red, [0.85, 2, -1.4]), box(1.86, 1.5, 0.14, red, [0, 2, -2.85]), box(2.3, 0.16, 2.1, '#8f261c', [0, 2.86, -2.1], [0, 0, 0], 0.07),
        ...[-1, 1].flatMap((s) => [...many(3, (i) => [cyl(0.52, 0.52, 0.2, '#2a3036', [s * 0.98, 0.52, 1.1 - i * 1.15], [0, 0, PI / 2]), cyl(0.4, 0.4, 0.22, red, [s * 0.98, 0.52, 1.1 - i * 1.15], [0, 0, PI / 2]), cyl(0.12, 0.12, 0.28, gold(), [s * 0.98, 0.52, 1.1 - i * 1.15], [0, 0, PI / 2])]), box(0.08, 0.14, 2.5, steel('#c5ced4'), [s * 1.13, 0.52, -0.05])])]); })();
      const car = (word, color, i) => group([box(1.86, 1.36, 3.3, color, [0, 1.5, 0], [0, 0, 0], 0.12), box(2.0, 0.18, 3.5, '#f4e8cf', [0, 2.2, 0], [0, 0, 0], 0.07), box(1.8, 0.24, 3.4, '#20262b', [0, 0.72, 0]), ...[-1, 1].flatMap((s) => [label(word, 2.9, 0.94, { bg: '#fbf3e2', size: 0.72 }, [s * 0.945, 1.52, 0], [0, s * PI / 2, 0]), ...many(2, (k) => cyl(0.42, 0.42, 0.2, '#2a3036', [s * 0.95, 0.45, 1.05 - k * 2.1], [0, 0, PI / 2]))]), cyl(0.1, 0.1, 0.8, '#20262b', [0, 0.72, 2.0], [PI / 2, 0, 0])]);
      const at = (z) => { const t = Math.max(0, -z) ; return [[0.018 * t * t, 0, z], [0, -0.036 * t * 1, 0]]; };
      const [lp, lr] = [[0, 0, 4.1], [0, 0, 0]];
      const cars = [['apple', '#2f79b8'], ['egg', '#e0a32e'], ['green', '#3f8f63'], ['nest', '#8a5aa8']].map(([w, c], i) => { const [p, r] = at(-0.7 - i * 3.95); const g = car(w, c, i); g.position.set(...p); g.rotation.set(...r); return g; });
      const rails = many(60, (i) => { const [p, r] = at(9 - i * 0.75); return group([box(2.9, 0.14, 0.32, '#5d3d28', [0, -0.05, 0]), box(0.1, 0.16, 0.8, steel('#aeb8bf'), [-0.82, 0.08, 0]), box(0.1, 0.16, 0.8, steel('#aeb8bf'), [0.82, 0.08, 0])], p, r); });
      const bridge = many(16, (i) => { const [p, r] = at(8 - i * 3); return group([box(3.6, 0.5, 3.05, '#b06a42', [0, -0.42, 0]), i % 2 ? [box(3, 7, 0.9, '#96563a', [0, -4, 0], [0, 0, 0], 0.1), box(3.5, 0.4, 1.3, '#b87850', [0, -0.85, 0])] : null], p, r); });
      const hills = many(26, () => { const a = rnd(-1.4, 1.4), d = rnd(26, 58); return ball(rnd(5, 11), pick(['#7d9a5c', '#94a862', '#6b8a5c', '#a9a060']), [Math.sin(a) * d, -8.5, -Math.cos(a) * d + 6], { rough: 1 }, [1.5, 1, 1.2]); });
      const conductor = person({ shirt: '#27467a', hat: 'officer', hatColor: '#27467a', mood: 'joy', skin: '#f0bd93', legs: false, left: [0.75, 2.15, 0.4], right: [-0.72, 1.0, 0.3], look: [-0.4, 0.1], extra: many(3, (i) => ball(0.05, gold(), [0, 1.25 - i * 0.22, 0.28])) }, [-1.35, 0.95, 2.1], [0, -0.25, 0.12], 0.86);
      const kid = person({ shirt: '#e0664a', hair: '#2a1a14', style: 'tails', mood: 'joy', skin: '#f5cba6', legs: false, left: [0.6, 2.2, 0.3], right: [-0.7, 2.25, 0.3], look: [-0.5, 0.1] }, [0, 1.75, -0.8], [0, -0.35, 0], 0.8);
      const steam = many(13, (i) => puff(0.3 + i * 0.3 * (1 + i * 0.04), 4.0 + i * 0.3, 4.9 - i * 1.15, 0.36 + i * 0.13, '#fff4e6', 9, { rough: 1 }));
      const letters = ['e', 'g', 'n', 't'].map((c, i) => card(c, { w: 0.8, h: 0.8, bg: ['#ffd25a', '#ff9d7a', '#a8e0c0', '#c9b6f0'][i], size: 0.72, back: '#7a4a2a' }, spot([-3.7, 1.75, 9.6], [0.5, 1.85, 0], 38, [-0.86, -0.56, -0.7, -0.93][i], [0.72, 0.8, 0.32, 0.2][i], 6.4 + i * 0.5), [0.1, -0.35, [0.22, -0.14, -0.1, 0.16][i]], 0.86));
      return [sky('#5f9bd6', '#ffd2a0', '#e8a070'), group([loco], lp, lr), cars, rails, bridge, hills, conductor, kid, steam, letters, halo('#fff0b0', 2, [0, 2.78, 5.9], 0.5), many(7, (i) => puff(-22 + i * 8, 9 + rnd(6), -48, 2.2, '#fff1de', 6))];
    },
  },
};
