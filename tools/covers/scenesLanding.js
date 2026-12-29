// 랜딩 "찾기 → 맞추기 → 모이기 → 돌아보기" 그림. 한 교실에서 '셈 대장간' 수업 한 판이 이어집니다.
//   npm run render:landing   →  frontend/public/landing/step-*.webp (멈춘 그림), step-*-back·front.webp (같은 그림을 공간과 앞쪽 물건 두 겹으로 나눈 것), step-*.mp4 (그 장면까지 움직이는 짧은 영상)
//   화면 재료는 tools/covers/landing 에 있는 실제 실행 화면입니다. 지면(textbook.webp)의 식 다섯 개로 문제를 바꿔 여섯 모둠이 들어온 판입니다.
// 장면은 진행도 t (0~1) 를 받고, t=1 이 완성된 모습입니다. 저마다 [뒤쪽 공간, 앞쪽 물건] 을 돌려줍니다. 오른쪽 40%는 글이 얹히는 자리라 주요 물건을 두지 않습니다.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, group, box, cyl, ball, ring, lathe, beam, mat, gold, steel, drawTex, rnd, srand, PI, many } from './common.js';

const W = 1920, H = 1080;
const BG = '#1b2723'; // 멀어질수록 잠기는 공기 색
const PUB = '/public/', CAP = '/landing/';
const clamp = (x) => Math.min(1, Math.max(0, x));
const span = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a, b, k) => a + (b - a) * k;
// 떨어지는 높이 1 → 0: 점점 빨라지다 닿고, 살짝 튀었다가 멈춥니다
const drop = (t, a, b, hop = 0.05) => { const x = clamp((t - a) / (b - a)); if (x < 0.74) return 1 - (x / 0.74) ** 2; const u = (x - 0.74) / 0.26; return hop * 4 * u * (1 - u); };
// 0 → 1: 조금 지나쳤다가 제자리로
const settle = (t, a, b, over = 0.9) => { const x = clamp((t - a) / (b - a)) - 1; return 1 + (over + 1) * x ** 3 + over * x * x; };

// ---- 재료 불러오기 ----
const GAMES = [ // 분류함에 꽂힌 카드 (앞에서 뒤로)
  ['scale', '양팔저울 탈출', '중학교 수학'], ['relay', '두 개의 열쇠', '초등 수학'], ['vault', '삼색 금고', '초등 수학'], ['forge', '셈 대장간', '초등 수학'],
  ['press', '뒤섞인 호외', '초등 국어'], ['market', '마지막 종가', '초등 사회'], ['atoll', '좌표 섬 탐사대', '중학교 수학'], ['chain', '끝말잇기 특급', '초등 영어'], ['booth', '축제 거리의 빈자리', '중학교 사회'],
];
const img = {};
let loading;
export const prepare = () => (loading ??= Promise.all([
  ...GAMES.map(([g]) => ['play-' + g, PUB + 'covers/play/' + g + '.webp']), ['page', PUB + 'landing/textbook.webp'],
  ...['board-lobby', 'board-play', 'board-result', ...many(6, (i) => 'phone-' + (i + 1))].map((n) => [n, CAP + n + '.webp']),
].map(async ([k, src]) => { const i = new Image(); i.src = src; await i.decode(); img[k] = i; }).concat([['Pretendard', 'PretendardVariable.woff2', '100 900'], ['Serif KR', 'NotoSerifKR.woff2', '700'], ['Overpass', 'Overpass.woff2', '800']].map(async ([n, f, weight]) => { const x = new FontFace(n, `url(${PUB}fonts/${f})`, { weight }); document.fonts.add(await x.load()); }))));
const cache = new Map();
const tex = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
// 화면은 톤 보정을 거치며 짙어지므로 그만큼 미리 밝혀 둡니다
const imgTex = (k) => tex(k, () => drawTex(img[k].width, img[k].height, (g, w, h) => { g.filter = 'saturate(.8) brightness(1.18)'; g.drawImage(img[k], 0, 0, w, h); }));

// ---- 도형 ----
function rr(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; }
const put = (m, p = [0, 0, 0], r = [0, 0, 0]) => { m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; return m; };
function slab(w, h, d, r, c, p, rot, o = {}) { // 모서리가 둥근 판
  const b = o.bevel ?? Math.min(0.02, d / 3), g = new THREE.ExtrudeGeometry(rr(w - b * 2, h - b * 2, Math.max(0.001, r - b)), { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 14 });
  g.translate(0, 0, -d / 2 + b); return put(new THREE.Mesh(g, mat(c, o)), p, rot);
}
function face(w, h, r, map, p, { glow = 0, rough = 0.55, dim = 1, coat = 0 } = {}) { // 판 위에 붙는 그림
  const g = new THREE.ShapeGeometry(rr(w, h, r), 14), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) + w / 2) / w, (u.getY(i) + h / 2) / h);
  const m = glow || dim < 1 ? new THREE.MeshStandardMaterial({ color: '#050505', emissive: new THREE.Color(1, 1, 1).multiplyScalar(dim), emissiveMap: map, emissiveIntensity: glow, roughness: 0.85 })
    : new THREE.MeshPhysicalMaterial({ map, color: '#e2dfd8', roughness: rough, specularIntensity: 0.35, clearcoat: coat, clearcoatRoughness: 0.25 });
  const x = put(new THREE.Mesh(g, m), p); x.castShadow = false; return x;
}

// ---- 나무·종이 ----
const wood = (key, base, dark, light, w = 1024, h = 1024, n = 620, k = 1) => tex(key, () => { srand(23); const t = drawTex(w, h, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const y = rnd(h), a = rnd(2, 15), f = rnd(0.002, 0.007), q = rnd(9); g.strokeStyle = i % 3 ? dark : light; g.globalAlpha = rnd(0.03, 0.16) * k; g.lineWidth = rnd(0.6, 3.2); g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * f + q) * a); g.stroke(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
const walnut = (o) => mat('#fff', { map: wood('walnut', '#5a3823', '#24130a', '#94653f'), rough: 0.46, ...o });
const desk = (back = -5, w = 46) => { const t = wood('desk', '#33221a', '#120a06', '#5a3d2a').clone(); t.repeat.set(3.4, 2); t.needsUpdate = true;
  return box(w, 0.5, 22 - back, new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3 }), [0, -0.25, (22 + back) / 2], [0, 0, 0], 0.09); };
const text = (g, s, x, y, font, color, align = 'left', max) => { g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y, max); };

// 켜진 화면이 윤기 있는 책상에 번져 비친 모습
function sheen(key, draw, w, len, p, ry, k) {
  const m = new THREE.MeshBasicMaterial({ map: tex('sheen-' + key, () => drawTex(512, 512, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); draw(g); const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, 'rgba(0,0,0,.1)'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); })), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  m.color.setScalar(k); const x = new THREE.Mesh(new THREE.PlaneGeometry(w, len), m); x.geometry.translate(0, -len / 2, 0); x.position.set(...p); x.rotation.set(-PI / 2, 0, ry); return x;
}
const screenSheen = (shot, w, [x, , z], ry, k) => sheen(shot, (g) => { g.filter = 'blur(26px)'; g.translate(0, 512); g.scale(1, -1); g.drawImage(img[shot], 36, 0, 440, 512); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; }, w * 1.2, 3.9, [x + Math.sin(ry) * 0.75, 0.006, z + 0.75], ry, 0.55 * k);
const hotSheen = (w, len, p, ry, k) => sheen('hot', (g) => { g.filter = 'blur(34px)'; g.fillStyle = '#ff8a24'; g.fillRect(96, -60, 320, 420); g.filter = 'none'; }, w * 1.7, len, p, ry, 0.5 * k);

// ---- 소품 ----
function board(shot, w, p, r, lit = 1) { // 전자칠판
  const h = w * 0.625, y = h / 2 + 0.62;
  return group([
    slab(w + 0.2, h + 0.2, 0.12, 0.11, mat('#4a4f50', { metal: 0.85, rough: 0.3 }), [0, y, -0.05], undefined, { bevel: 0.03 }),
    slab(w + 0.15, h + 0.15, 0.03, 0.09, mat('#050606', { rough: 0.4 }), [0, y, 0.012]),
    face(w, h, 0.035, imgTex(shot), [0, y, 0.034], { glow: 1.25 * lit + 0.001 }),
    slab(w * 0.62, h * 0.5, 0.2, 0.16, mat('#34393a', { metal: 0.7, rough: 0.4 }), [0, y - 0.1, -0.19], undefined, { bevel: 0.06 }),
    box(0.62, y, 0.09, mat('#8b8f8f', { metal: 0.85, rough: 0.28 }), [0, y / 2, -0.34], [0.05, 0, 0], 0.03),
    slab(2.1, 1.3, 0.055, 0.16, mat('#8b8f8f', { metal: 0.85, rough: 0.32 }), [0, 0.03, -0.05], [-PI / 2, 0, 0], { bevel: 0.015 }),
  ], p, r);
}
const PH = [0.86, 1.76];
function phone(i, c, p, r, lit = 1, s = 1) {
  const [w, h] = PH;
  return group([slab(w, h, 0.1, 0.13, mat(c, { metal: 0.55, rough: 0.35 }), [0, 0, 0], undefined, { bevel: 0.03 }), slab(w - 0.05, h - 0.05, 0.02, 0.11, mat('#050606', { rough: 0.45 }), [0, 0, 0.05]),
    face(w - 0.1, h - 0.1, 0.085, imgTex('phone-' + i), [0, 0, 0.068], { glow: 1.25 * lit + 0.001 })], p, r, s);
}
// 셈 대장간의 쇠붙이: 달궈지면 게임 화면처럼 주황으로 빛납니다
function ingot(ch, hot, p, r = [0, 0, 0], s = 1) {
  const sign = !/\d/.test(ch), w = sign ? 0.52 : 0.8, h = sign ? 0.56 : 0.86, d = 0.46;
  const t = tex('ingot' + ch, () => drawTex(400, 430, (g, W2, H2) => { const q = g.createRadialGradient(200, 230, 20, 200, 215, 300); q.addColorStop(0, '#ffe08a'); q.addColorStop(0.45, '#ffae35'); q.addColorStop(1, '#e8630f'); g.fillStyle = q; g.fillRect(0, 0, W2, H2); text(g, ch, 200, sign ? 224 : 240, `800 ${sign ? 330 : 330}px Overpass, Pretendard`, '#190601', 'center'); }));
  const cold = tex('cold' + ch, () => drawTex(400, 430, (g, W2, H2) => { g.fillStyle = '#8f999e'; g.fillRect(0, 0, W2, H2); text(g, ch, 200, sign ? 224 : 240, '800 330px Overpass, Pretendard', '#15191b', 'center'); }));
  const body = new THREE.MeshStandardMaterial({ color: new THREE.Color('#79848a').lerp(new THREE.Color('#3d3330'), hot), metalness: 0.7, roughness: 0.38, emissive: '#ff4a08', emissiveIntensity: hot * 0.12 });
  const front = new THREE.MeshStandardMaterial({ map: hot > 0.5 ? t : cold, metalness: hot > 0.5 ? 0 : 0.35, roughness: 0.9, color: hot > 0.5 ? '#6b6b6b' : '#fff', emissive: '#fff', emissiveMap: t, emissiveIntensity: hot * 0.98 });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.09, h - 0.09), front); f.position.z = d / 2 + 0.003; f.receiveShadow = true;
  return group([slab(w, h, d, 0.055, body, [0, 0, 0], undefined, { bevel: 0.04 }), f], [p[0], p[1] + (h / 2) * s, p[2]], r, s);
}
const pencil = (p, r, c = '#d9a441') => group([cyl(0.045, 0.045, 1.5, c, [0, 0, 0], [0, 0, 0], { rough: 0.4 }, 6), cyl(0.046, 0.046, 0.1, steel('#b9c0bd'), [0, 0.8, 0]), cyl(0.045, 0.045, 0.12, '#c4604f', [0, 0.9, 0]), cyl(0.012, 0.045, 0.17, '#e8cfa4', [0, -0.835, 0], [PI, 0, 0], {}, 6), cyl(0.002, 0.013, 0.05, '#1c1a19', [0, -0.94, 0], [PI, 0, 0])], p, r);

const highlighter = (p, r) => group([group([cyl(0.075, 0.075, 0.86, '#ffd23c', [0, 0, 0], [0, 0, 0], { rough: 0.35 }), cyl(0.082, 0.082, 0.42, '#2a2f2e', [0, 0.6, 0], [0, 0, 0], { rough: 0.4 }), cyl(0.076, 0.076, 0.03, '#2a2f2e', [0, -0.44, 0]), box(0.05, 0.34, 0.03, '#2a2f2e', [0, 0.62, 0.1], [0, 0, 0], 0.012)], [0, 0, 0], [0, 0, PI / 2])], p, r);
const cup = (p) => group([cyl(0.42, 0.38, 0.98, '#365e54', [0, 0.49, 0], [0, 0, 0], { rough: 0.35 }, 56), ring(0.41, 0.03, '#46766a', [0, 0.98, 0], [PI / 2, 0, 0], { rough: 0.35 }), cyl(0.37, 0.37, 0.02, '#0c1210', [0, 0.975, 0]),
  pencil([-0.17, 1.08, 0.02], [PI, 0, -0.2], '#d9a441'), pencil([0.2, 1.14, -0.06], [PI, 0, 0.22], '#b9503e'), pencil([0.03, 1.0, 0.14], [PI + 0.16, 0, 0.03], '#4f7a9e')], p);

// ---- 1. 찾기: 교과별로 꽂힌 게임 카드에서 한 장을 뽑아 올림 ----
const CW = 2.72, CH = 2.2;
function gameCard([g, name, kind], hero) {
  const t = tex('card-' + g, () => drawTex(1088, 880, (c, w, h) => {
    c.fillStyle = '#f3ead6'; c.fillRect(0, 0, w, h); const m = 34, ih = (w - m * 2) * 0.6; c.drawImage(img['play-' + g], 0, img['play-' + g].height * 0.02, img['play-' + g].width, img['play-' + g].width * 0.6, m, m, w - m * 2, ih);
    text(c, name, m + 6, ih + m + 78, '700 78px "Serif KR"', '#1d2a25'); text(c, kind + (g === 'forge' ? '   [6수01-01]' : ''), m + 8, ih + m + 146, '600 38px Pretendard', '#6a6555');
  }));
  return group([slab(CW, CH, 0.06, 0.1, '#e4d7bb', [0, 0, 0]), face(CW - 0.05, CH - 0.05, 0.085, t, [0, 0, 0.032], { rough: 0.5, coat: hero ? 0.35 : 0.2 }), ...flag(kind)]);
}
const FLAG = { 수학: [0.94, '#c9863a'], 국어: [0.32, '#b4553f'], 사회: [-0.3, '#4d7f73'], 영어: [-0.92, '#4a7396'] };
function flag(kind) { // 카드 위로 나온 교과 이름표
  const k = kind.slice(-2), [x, c] = FLAG[k], t = tex('flag-' + k, () => drawTex(220, 110, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); text(g, k, w / 2, h / 2 + 4, '700 62px Pretendard', '#fff8ea', 'center'); }));
  return [slab(0.58, 0.44, 0.03, 0.06, c, [x, CH / 2 + 0.06, 0]), face(0.54, 0.27, 0.04, t, [x, CH / 2 + 0.135, 0.017], { rough: 0.8 })];
}
const plan = (q) => tex('plan' + q, () => drawTex(840, 1080, (g, w, h) => {
  g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, w, h); text(g, '수학 진도표', 70, 108, '700 62px "Serif KR"', '#1d2a25'); g.fillStyle = '#2f7f88'; g.fillRect(70, 164, w - 140, 6);
  [['1. 약수와 배수', '14~27쪽'], ['2. 규칙과 대응', '28~39쪽'], ['3. 자연수의 혼합 계산', '40~53쪽'], ['4. 약분과 통분', '54~71쪽'], ['5. 분수의 덧셈과 뺄셈', '72~87쪽'], ['6. 다각형의 둘레와 넓이', '88~109쪽']].forEach(([a, b], i) => {
    const y = 250 + i * 128; if (i === 2) { g.fillStyle = '#ffd54d'; g.fillRect(56, y - 46, (w - 112) * q, 90); }
    text(g, a, 74, y, `${i === 2 ? 700 : 500} 44px Pretendard`, '#26302c'); text(g, b, w - 74, y, '500 34px Pretendard', '#6b746f', 'right'); g.fillStyle = '#d9d3c2'; g.fillRect(70, y + 62, w - 140, 2);
    if (i < 2) { g.strokeStyle = '#c4523f'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, y); g.lineTo(44, y + 14); g.lineTo(62, y - 18); g.stroke(); }
  });
}));
// ---- 2. 맞추기: 교과서의 식에 표시가 되고, 그 식이 쇠붙이가 되어 게임 화면 앞에 놓임 ----
const MARKS = [[6, 74.1, 10.4], [58.2, 19.8, 11.5], [58.2, 29.2, 11.6], [58.2, 38.9, 11.5], [58.2, 48.4, 10.3]];
function pages(k) { // k: 표시한 식의 수 (0~5, 소수면 칠하는 중)
  return drawTex(1480, 960, (g, w, h) => { g.drawImage(img.page, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ffd23c';
    MARKS.forEach(([x, y, u], i) => { const q = clamp(k - i); if (q) g.fillRect((x / 100) * w - 12, (y / 100) * h - 8, ((u / 100) * w + 24) * q, 0.048 * h + 12); }); });
}
function book(map, p, r) {
  const PW = 2.72, D = 3.52, N = 48, top = (u) => 0.1 + 0.27 * (1 - Math.exp(-9 * u)) * (1 - 0.5 * u * u), g = [];
  g.push(slab(PW * 2 + 0.2, D + 0.2, 0.06, 0.07, '#2c6d75', [0, 0.03, 0], [-PI / 2, 0, 0], { rough: 0.5 }));
  const edge = tex('edge', () => { const t = drawTex(64, 256, (c) => { c.fillStyle = '#e9e0ca'; c.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 5) { c.fillStyle = y % 2 ? '#c9bfa4' : '#d8cfb6'; c.fillRect(0, y, 64, 1.6); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t; });
  for (const s of [-1, 1]) {
    const a = new THREE.PlaneGeometry(PW, D, N, 1), pos = a.attributes.position, uv = a.attributes.uv;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), u = s > 0 ? x / PW + 0.5 : 0.5 - x / PW; uv.setXY(i, (s * u + 1) / 2, uv.getY(i)); pos.setXYZ(i, s * u * PW, top(u), -y); }
    a.computeVertexNormals(); g.push(put(new THREE.Mesh(a, new THREE.MeshPhysicalMaterial({ map, color: '#dedad0', roughness: 0.85, specularIntensity: 0.3, side: THREE.DoubleSide }))));
    const sh = new THREE.Shape(); sh.moveTo(0, 0.06); sh.lineTo(s * PW, 0.06); for (let i = N; i >= 0; i--) sh.lineTo((s * i / N) * PW, top(i / N) - 0.004);
    const e = new THREE.ExtrudeGeometry(sh, { depth: D - 0.01, bevelEnabled: false }); e.translate(0, 0, -D / 2 + 0.005); g.push(put(new THREE.Mesh(e, mat('#fff', { map: edge, rough: 0.9 }))));
  }
  return group(g, p, r, 0.88);
}

// 움직이지 않는 것들: 한 번만 만들어 재질이 같은 것끼리 한 덩어리로 합쳐 두고 장마다 다시 씁니다
const stills = new Map();
function still(key, make) {
  if (stills.has(key)) return stills.get(key);
  const root = new THREE.Group(), sets = new Map(), out = [], add = (x) => (Array.isArray(x) ? x.forEach(add) : root.add(x)); add(make()); root.updateMatrixWorld(true);
  root.traverse((x) => { if (!x.isMesh) return; const m = x.material, solid = m.isMeshStandardMaterial && !m.transparent, id = solid ? [m.type, m.color.getHex(), m.roughness, m.metalness, m.map?.uuid, m.emissive.getHex(), m.emissiveIntensity, m.side, m.clearcoat, x.castShadow].join() : x.uuid; if (!sets.has(id)) sets.set(id, [x, []]); let g = x.geometry.clone().applyMatrix4(x.matrixWorld); if (g.index) g = g.toNonIndexed(); g.clearGroups(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); sets.get(id)[1].push(g); });
  for (const [x, list] of sets.values()) { if (x.isSprite) continue; const y = new THREE.Mesh(list.length > 1 ? mergeGeometries(list) : list[0], x.material); y.castShadow = x.castShadow; y.receiveShadow = x.receiveShadow; y.userData.still = true; out.push(y); }
  stills.set(key, out); return out;
}

// ---- 교실: 책상 너머로 보이는 공간. 책상 윗면이 y=0, 바닥이 y=-9 ----
const FLOOR = -9, WALL = -46;
const glowTex = (key, a, b) => tex('grad-' + key, () => drawTex(64, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 64, 512); }));
const lit = (map, k) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color().setScalar(k) });
const noShadow = (x) => { x.traverse?.((q) => { q.castShadow = false; }); return x; };
// 창으로 비껴 드는 빛
function shaft(from, to, w, k, color = '#9fc4d8') {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), len = a.distanceTo(b), g = new THREE.PlaneGeometry(len, w); g.translate(len / 2, 0, 0);
  const t = tex('shaft', () => drawTex(512, 128, (c) => { const im = c.createImageData(512, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 512; x++) { const e = Math.sin((y / 127) * PI) ** 1.6, f = Math.min(1, x / 50) * (1 - x / 511) ** 1.2, i = (y * 512 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255 * e * f; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); }));
  const x = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(color).multiplyScalar(k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  x.position.copy(a); x.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), b.sub(a).normalize()); return x;
}
// 빛 속에 떠 있는 먼지: 가까운 것은 크게 흐려집니다
function motes(n, t, [cx, cy, cz], [w, h, d], color = '#ffd9a0', size = 0.03) {
  srand(91); return many(n, () => { const x = cx + rnd(-w, w), y = cy + rnd(-h, h), z = cz + rnd(-d, d), v = rnd(0.2, 1), q = new THREE.Mesh(new THREE.SphereGeometry(size * rnd(0.4, 1.1), 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(rnd(0.25, 0.9)), fog: false }));
    q.position.set(x + t * v * 0.5, y + t * v * 0.35, z); return q; });
}
function screenFace(shot, w, h, k) { const x = face(w, h, 0.12, imgTex(shot), [0, 0, 0.33]); x.material = new THREE.MeshBasicMaterial({ map: imgTex(shot), color: new THREE.Color().setScalar(1.15 * k + 0.001), fog: false }); return x; }
function bigScreen(shot, w, p, k = 1) { // 교실 앞 벽의 전자칠판
  const h = w * 0.625; return noShadow(group([slab(w + 0.9, h + 0.9, 0.6, 0.5, mat('#0b0d0d', { metal: 0.5, rough: 0.35 }), [0, 0, 0], undefined, { bevel: 0.12 }), slab(w + 1.06, h + 1.06, 0.4, 0.55, mat('#6d7473', { metal: 0.8, rough: 0.3 }), [0, 0, -0.16], undefined, { bevel: 0.1 }), screenFace(shot, w, h, k)], p));
}
const chalk = (right) => tex('chalk' + right, () => drawTex(1200, 800, (g, w, h) => { // 판서: 멀리 흐리게 보입니다
  g.fillStyle = '#1f4538'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e6eee4'; g.lineWidth = 7; g.lineCap = 'round'; g.globalAlpha = 0.75;
  if (right === 'bare') return; // 글이 놓이는 자리라 판서를 비웁니다
  if (right) { text(g, '모둠 활동', 90, 150, '700 92px "Serif KR"', '#ffe08a'); ['함께 풀기', '까닭 말하기', '서로 묻기'].forEach((q, i) => { text(g, `${i + 1}. ${q}`, 110, 310 + i * 130, '600 72px Pretendard', '#eef3e6'); }); g.beginPath(); g.arc(900, 420, 170, 0, PI * 2); g.moveTo(900, 420); g.lineTo(900, 250); g.moveTo(900, 420); g.lineTo(1047, 505); g.moveTo(900, 420); g.lineTo(753, 505); g.stroke(); return; }
  text(g, '6 + 3 × 7', 90, 150, '600 104px Overpass', '#eef3e6'); text(g, '= 6 + 21', 90, 280, '600 104px Overpass', '#eef3e6'); text(g, '= 27', 90, 410, '600 104px Overpass', '#ffe08a'); g.beginPath(); g.moveTo(240, 205); g.lineTo(560, 205); g.stroke();
  g.beginPath(); g.moveTo(760, 420); g.lineTo(1080, 420); g.lineTo(860, 130); g.closePath(); g.stroke(); for (let i = 0; i < 6; i++) g.strokeRect(100 + i * 92, 540, 84, 84); g.beginPath(); g.moveTo(700, 700); g.lineTo(1110, 700); g.stroke(); for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(710 + i * 48, 685); g.lineTo(710 + i * 48, 715); g.stroke(); } }));
function pendant(p, k = 1) { // 천장에서 내려온 등
  const [x, y, z] = p; const c = noShadow(group([cyl(0.06, 0.06, 20, '#0a0c0b', [0, 11, 0]), cyl(0.5, 2.5, 1.5, '#1a2320', [0, 0.6, 0], [0, 0, 0], { rough: 0.35, metal: 0.4 }), cyl(2.35, 2.35, 0.05, '#ffdca6', [0, -0.12, 0], [0, 0, 0], { glow: 2.4 * k, glowColor: '#ffcf8c' })], [x, y, z]));
  return [c, beam([x, y, z], [x, y - 17, z], 8.5, '#ffd79a', 0.05 * k, 2.2)];
}
function groupTable(x, z, r = 0) { // 넷이 마주 앉는 모둠 책상
  const g = [box(9.4, 0.42, 6.6, '#4d7566', [0, 0, 0], [0, 0, 0], 0.16, { rough: 0.5 }), box(0.06, 0.02, 6.5, '#2c473d', [0, 0.22, 0]), box(9.3, 0.02, 0.06, '#2c473d', [0, 0.22, 0]), cyl(0.42, 0.38, 0.95, '#2f8f63', [0, 0.65, 0]), ...many(4, (i) => cyl(0.05, 0.05, 1.5, i % 2 ? '#e0a94a' : '#c0523f', [Math.cos(i * 1.7) * 0.18, 1.35, Math.sin(i * 1.7) * 0.18], [Math.sin(i) * 0.16, 0, Math.cos(i) * 0.16]))];
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.push(box(1.7, 0.03, 2.3, '#ece3cc', [a * 2.3, 0.24, b * 1.65], [0, a * b * 0.07, 0]), cyl(0.13, 0.13, 8.2, '#2a302e', [a * 4.2, -4.3, b * 2.8]), group([box(3, 0.24, 2.8, '#7a5236', [0, -3.9, 0], [0, 0, 0], 0.1), box(3, 2.4, 0.22, '#7a5236', [0, -1.0, b * 1.4], [0, 0, 0], 0.1), cyl(0.1, 0.1, 5, '#2a302e', [-1.2, -6.4, 0]), cyl(0.1, 0.1, 5, '#2a302e', [1.2, -6.4, 0])], [a * 2.4, 0, b * 5.4]));
  return group(g, [x, -0.7, z], [0, r, 0]);
}
const BOOKS = ['#8f3f32', '#2f5f6c', '#c08a3c', '#48705c', '#5e4c78', '#b9ad92', '#33485e', '#a5583a'];
function shelf(p, r, cols = 3, rows = 4) { // 책이 꽂힌 책장
  srand(57); const w = 8, h = 4.6, g = [box(w * cols + 0.5, h * rows + 0.5, 0.3, '#3a261a', [0, (h * rows) / 2, -1.6])];
  for (let y = 0; y <= rows; y++) g.push(box(w * cols + 0.6, 0.34, 3.2, '#5b3d29', [0, y * h, 0], [0, 0, 0], 0.05)); for (let x = 0; x <= cols; x++) g.push(box(0.34, h * rows, 3.2, '#5b3d29', [(x - cols / 2) * w, (h * rows) / 2, 0], [0, 0, 0], 0.05));
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) for (let q = 0.45; q < w - 0.9;) { const bw = rnd(0.35, 0.8), bh = rnd(2.6, 3.9); if (rnd() < 0.1) { q += 0.9; continue; } g.push(box(bw, bh, 2.3, BOOKS[Math.floor(rnd(8))], [(x - cols / 2) * w + q + bw / 2, y * h + 0.17 + bh / 2, 0.2], [0, 0, rnd() < 0.12 ? 0.12 : 0], 0.05)); q += bw + 0.05; }
  return group(g, p, r);
}
function classroom(shot, o) { const { k = 1, screen = 27, at = [-5, 7.6], tables = true, note = true } = o; return [bigScreen(shot, screen, [at[0], at[1], WALL + 0.6], k), ...still('room' + [screen, at, tables, note], () => roomParts(screen, at, tables, 1, note))]; }
function roomParts(screen, at, tables, lamps, note) {
  const g = [], wall = mat('#3b5449', { rough: 0.9 }), low = mat('#22332c', { rough: 0.8 });
  g.push(box(120, 44, 0.6, wall, [0, FLOOR + 22, WALL - 0.6], [0, 0, 0], 0.01), box(120, 8, 0.9, low, [0, FLOOR + 4, WALL - 0.4], [0, 0, 0], 0.01), box(120, 0.4, 1.1, '#6a4a30', [0, FLOOR + 8.1, WALL - 0.3], [0, 0, 0], 0.05));
  const f = wood('floor', '#5a3e2a', '#1f120a', '#8c6646').clone(); f.repeat.set(9, 6); f.needsUpdate = true; f.rotation = PI / 2;
  g.push(box(130, 0.4, 90, new THREE.MeshPhysicalMaterial({ map: f, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: 0.4 }), [0, FLOOR - 0.2, -10], [0, 0, 0], 0.01), box(130, 0.5, 90, mat('#26352f', { glow: 0.5, glowColor: '#1c2a24' }), [0, 25, -10], [0, 0, 0], 0.01), ...many(7, (i) => box(130, 1.3, 1.1, mat('#4a3626', { glow: 0.4, glowColor: '#2c1d13' }), [0, 24.2, -44 + i * 9], [0, 0, 0], 0.05)));
  for (const s of [-1, 1]) g.push(group([box(19, 12.4, 0.5, '#6a4a30', [0, 0, 0], [0, 0, 0], 0.12), face(18.2, 11.6, 0.05, chalk(s > 0 && (note || 'bare')), [0, 0, 0.27], { rough: 0.95 }), box(18.6, 0.24, 1, '#6a4a30', [0, -6.2, 0.6])], [at[0] + s * (screen / 2 + 11.2), 5.8, WALL + 0.3]));
  g.push(cyl(1.7, 1.7, 0.3, '#a9a292', [at[0] + screen / 2 + 3.4, 17.6, WALL + 0.3], [PI / 2, 0, 0]), ring(1.7, 0.16, '#20302a', [at[0] + screen / 2 + 3.4, 17.6, WALL + 0.5]), box(0.14, 1.1, 0.06, '#1d2a25', [at[0] + screen / 2 + 3.4, 18, WALL + 0.52]), box(0.9, 0.14, 0.06, '#1d2a25', [at[0] + screen / 2 + 3.75, 17.6, WALL + 0.52]));
  // 왼쪽 창과 들어오는 빛
  g.push(box(0.6, 44, 90, wall, [-44, FLOOR + 22, -10], [0, 0, 0], 0.01)); const sky = glowTex('sky', '#8fb7cf', '#e8b98a');
  for (let i = 0; i < 5; i++) { const z = -40 + i * 13; const pane = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 17), lit(sky, 0.62)); pane.rotation.y = PI / 2; pane.position.set(-43.5, 8.2, z); g.push(pane, ...[-1, 0, 1].map((s) => box(0.5, 17.6, 0.45, '#d8cdb6', [-43.3, 8.2, z + s * 4.9])), ...[-1, 0.1, 1].map((s) => box(0.5, 0.45, 10, '#d8cdb6', [-43.3, 8.2 + s * 8.7, z]))); g.push(shaft([-43, 14, z], [-8, FLOOR + 1, z + 9], 9, 0.13)); }
  g.push(box(0.6, 44, 90, wall, [46, FLOOR + 22, -10], [0, 0, 0], 0.01), shelf([43.6, FLOOR, -26], [0, -PI / 2, 0], 4, 4));
  if (tables) for (const [x, z, r] of [[-25, -35, 0.05], [-7, -36, -0.03], [11, -35, 0.04], [28, -36, -0.05], [-31, -20, -0.04], [-13.5, -21, 0.05], [5, -20, -0.05], [23, -21, 0.03]]) g.push(groupTable(x, z, r));
  if (lamps) for (const [x, z] of [[-29, -31], [21, -31], [-33, -14], [-13, -12], [13, -12], [33, -14]]) g.push(pendant([x, 15.5, z], lamps));
  return g.map((x) => (x.isObject3D ? noShadow(x) : x.map(noShadow)));
}

// ---- 학생: 뒤에서 본 모습. 바로 위 교실 그림의 아이들과 같은 옷과 머리 ----
const hairTex = (c) => tex('hair' + c, () => { srand(31); return drawTex(1024, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const x = rnd(w); g.strokeStyle = i % 3 ? '#000' : '#fff'; g.globalAlpha = i % 3 ? rnd(0.05, 0.25) : rnd(0.02, 0.1); g.lineWidth = rnd(1, 5); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + rnd(-14, 14), h / 2, x + rnd(-26, 26), h); g.stroke(); } }); });
const oval = (r, c, p, s, o, rot) => { const x = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32, ...(o?.cut ? [0, PI * 2, 0, PI * o.cut] : [])), mat(c, { double: !!o?.cut, ...o })); return put(x, p, rot).scale.set(...s) && x; };
function kid({ style = 'short', hair = '#2c1d18', shirt = '#4f7a9e', skin = '#d9a076', hold, wave, turn = 0, tilt = 0 }, p, r, s = 1) {
  const hm = { map: hairTex(hair), rough: 0.5 }, H = [oval(1.1, skin, [0, 1.62, -0.12], [1, 1.2, 1.02], { rough: 0.6 }), ...[-1, 1].map((x) => oval(0.24, skin, [x * 1.24, 1.4, -0.16], [0.6, 1.2, 0.8], { rough: 0.6 }))];
  // 정수리에서 목덜미까지 한 번에 돌려 깎은 머리 [반지름, 높이]
  const cap = [[0.02, 3.08], [0.42, 3.03], [0.82, 2.84], [1.12, 2.5], [1.26, 2.05]], tail = { short: [[1.25, 1.6], [1.14, 1.15], [0.94, 0.78], [0.72, 0.58], [0.55, 0.54]], bob: [[1.32, 1.5], [1.38, 0.95], [1.4, 0.5], [1.3, 0.2], [1.06, 0.08], [0.6, 0.1]], long: [[1.28, 1.4], [1.26, 0.6], [1.22, -0.4], [1.14, -1.4], [0.98, -2.1], [0.66, -2.45], [0.2, -2.55]] };
  const line = new THREE.SplineCurve([...cap, ...(tail[style] ?? tail.short)].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(48).map((v) => [Math.max(0.01, v.x), v.y]), mop = lathe(line, '#fff', [0, 0, style === 'long' ? 0.12 : 0.02], undefined, hm); mop.scale.z = 1.05; H.push(mop);
  if (style === 'tail') H.push(ring(0.27, 0.12, '#c8503c', [0, 2.02, 1.3], [0.5, 0, 0]), oval(0.5, '#fff', [0, 0.95, 1.6], [0.95, 2.5, 0.8], hm, [-0.12, 0, 0]));
  if (style === 'bun') H.push(oval(0.62, '#fff', [0, 3.22, 0.34], [1, 0.9, 1], hm), ring(0.42, 0.11, '#e3b25c', [0, 2.9, 0.3], [PI / 2 - 0.2, 0, 0]));
  const cloth = { rough: 0.88 }, g = [group(H, [0, 0, 0], [0, turn, tilt]), cyl(0.44, 0.5, 1, skin, [0, 0.35, -0.05], [0, 0, 0], { rough: 0.6 })];
  const body = lathe(new THREE.SplineCurve([[0.55, 0.12], [0.95, -0.12], [1.5, -0.42], [1.85, -0.95], [1.95, -1.8], [1.9, -3.4], [1.98, -7]].map((q) => new THREE.Vector2(...q))).getPoints(40).map((v) => [v.x, v.y]), shirt, [0, 0, 0], undefined, cloth); body.scale.z = 0.62; g.push(body, ring(0.64, 0.25, shirt, [0, 0.06, 0.04], [PI / 2 - 0.22, 0, 0], cloth));
  const sleeve = (pts, r, c, o) => put(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 40, r, 20), mat(c, o)));
  const raise = (side, hand) => { const [x, y, z] = hand, sh = [side * 1.36, -0.85, -0.1], el = [side * 1.36 * 0.45 + x * 0.55 + side * 0.55, -0.5 + (y + 0.85) * 0.18, z * 0.62], mid = [el[0] * 0.55 + x * 0.45, el[1] * 0.55 + y * 0.45, el[2] * 0.55 + z * 0.45]; return [sleeve([sh, [(sh[0] + el[0]) / 2 + side * 0.1, (sh[1] + el[1]) / 2 - 0.1, (sh[2] + el[2]) / 2], el, mid], 0.5, shirt, cloth), oval(0.54, shirt, sh, [1, 1, 1], cloth), ring(0.42, 0.1, shirt, mid, [PI / 2, 0, 0], cloth), sleeve([[el[0] * 0.7 + x * 0.3, el[1] * 0.7 + y * 0.3, el[2] * 0.7 + z * 0.3], mid, [x, y - 0.1, z]], 0.3, skin, { rough: 0.6 })]; };
  if (hold) { const [i, c, k, pos, side = 1, rz = 0] = hold, [x, y, z] = pos;
    g.push(raise(side, [x, y, z]), group([phone(i, c, [0, 0.62, 0.32], [0, 0, 0], k), oval(0.42, skin, [0, 0, 0.04], [0.95, 1.05, 0.6], { rough: 0.6 }), oval(0.14, skin, [side * 0.42, 0.22, 0.42], [0.85, 2.1, 0.8], { rough: 0.6 }, [0, 0, side * 0.5]), ...many(3, (q) => oval(0.13, skin, [-side * 0.46, 0.12 + q * 0.25, 0.36], [1.1, 0.85, 1.1], { rough: 0.6 }))], [x, y, z], [-0.12, -side * 0.08, rz], 1.25)); }
  if (wave) { const [side, pos] = wave; g.push(raise(side, pos), group([oval(0.4, skin, [0, 0.15, 0], [0.95, 1.1, 0.5], { rough: 0.6 }), ...many(4, (q) => oval(0.115, skin, [(q - 1.5) * 0.21, 0.72 - Math.abs(q - 1.6) * 0.06, 0], [1, 2.9, 1], { rough: 0.6 }, [0, 0, -(q - 1.5) * 0.12])), oval(0.12, skin, [-side * 0.44, 0.25, 0], [1, 2.4, 1], { rough: 0.6 }, [0, 0, side * 0.7])], pos, [0, 0, -side * 0.1], 1.1)); }
  return group(g, p, r, s);
}

// ---- 1. 찾기: 벽을 채운 카드 분류장 앞에서 진도에 맞는 카드가 떠오름 ----
const CELL = [3.9, 3.05];
function catalogue(x0, x1, rows, skip) { // 칸마다 카드 상자가 들어 있는 분류장
  const g = [], [w, h] = CELL, n = x1 - x0, W0 = n * w, cx = (x0 + n / 2) * w, H0 = rows * h, dark = walnut({ rough: 0.55 }), SUB = ['국어', '수학', '영어', '사회', '과학', '정보'], TONE = { 국어: '#b4553f', 수학: '#c9863a', 영어: '#4a7396', 사회: '#4d7f73', 과학: '#7a6aa0', 정보: '#8b8f58' };
  g.push(box(W0 + 0.4, H0 + 0.4, 0.2, '#1c110b', [cx, H0 / 2, -3.4]));
  for (let y = 0; y <= rows; y++) g.push(box(W0 + 0.4, 0.24, 3.6, dark, [cx, y * h, -1.6], [0, 0, 0], 0.05)); for (let x = 0; x <= n; x++) g.push(box(0.24, H0, 3.6, dark, [(x0 + x) * w, H0 / 2, -1.6], [0, 0, 0], 0.05));
  srand(77);
  for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) { const px = (x0 + x + 0.5) * w, py = y * h + 0.12, s = SUB[(x * 5 + y * 2) % 6], no = 1 + ((x + y * 3) % 6); if (skip && skip[0] === x0 + x && skip[1] === y) continue;
    const lab = tex('cell' + s + no, () => drawTex(360, 130, (c, W2, H2) => { c.fillStyle = '#f2e9d3'; c.fillRect(0, 0, W2, H2); c.fillStyle = TONE[s]; c.fillRect(0, 0, 22, H2); text(c, s + ' ' + no, W2 / 2 + 10, H2 / 2 + 4, '700 74px "Serif KR"', '#1d2a25', 'center'); }));
    const out = rnd(-0.1, 0.22), q = [box(3.4, 1.22, 0.16, walnut(), [0, 0.63, 0], [0, 0, 0], 0.05), slab(1.62, 0.66, 0.05, 0.06, gold({ rough: 0.34 }), [0, 0.7, 0.1]), face(1.46, 0.52, 0.02, lab, [0, 0.7, 0.13], { rough: 0.7 }), ball(0.09, gold(), [0, 0.24, 0.13])];
    const nCards = 3 + Math.floor(rnd(3)); for (let k = 0; k < nCards; k++) { const top = rnd(1.75, 2.12), fx = rnd(-1.15, 1.15); q.push(box(3.0, top, 0.06, k % 2 ? '#c9bd9f' : '#b9ab87', [0, top / 2 + 0.06, -0.3 - k * 0.42], [-0.1, 0, 0], 0.03), box(0.62, 0.34, 0.05, TONE[SUB[(k + x + y) % 6]], [fx, top + 0.18, -0.3 - k * 0.42 - top * 0.1], [-0.1, 0, 0], 0.03)); }
    g.push(group(q, [px, py, out])); }
  return g;
}
function tray(t, up) { // 책상 위에 꺼내 놓은 상자. 고른 카드는 눈앞으로 떠오릅니다
  const L = 5.0, IW = CW + 0.3, wall = 0.98, g = [];
  [[0, 0.2, 0], [2, 0.13, 0.03], [3, -0.12, 0], [4, -0.24, 0.05], [5, -0.25, 0], [8, -0.26, 0.08], [6, -0.27, 0], [7, -0.28, 0.04], [1, -0.29, 0.02]].forEach(([n, lean, lift], i) => { if (n === 3) return;
    const o = gameCard(GAMES[n]), z = L / 2 - 0.62 - i * 0.36 - (i > 1 ? 0.34 : 0) - (i > 2 ? 0.42 : 0); o.position.set(0, 0.14 + (CH / 2) * Math.cos(lean) + lift, z + Math.sin(lean) * (CH / 2)); o.rotation.set(lean, 0, 0); g.push(o); });
  g.push(box(IW + 0.28, 0.12, L, walnut(), [0, 0.06, 0], [0, 0, 0], 0.03)); for (const x of [-1, 1]) g.push(box(0.14, wall, L, walnut(), [x * (IW / 2 + 0.07), wall / 2, 0], [0, 0, 0], 0.035));
  g.push(box(IW + 0.28, wall, 0.14, walnut(), [0, wall / 2, -L / 2 + 0.07], [0, 0, 0], 0.035), box(IW + 0.44, wall + 0.1, 0.18, walnut(), [0, wall / 2, L / 2], [0, 0, 0], 0.045));
  const lab = tex('drawer', () => drawTex(560, 200, (c, w, h) => { c.fillStyle = '#f6efdf'; c.fillRect(0, 0, w, h); text(c, '교실 게임', w / 2, h / 2 + 4, '700 92px "Serif KR"', '#1d2a25', 'center'); }));
  const br = gold({ rough: 0.3 }); g.push(slab(1.32, 0.56, 0.05, 0.06, br, [0, 0.66, L / 2 + 0.105]), face(1.16, 0.414, 0.02, lab, [0, 0.66, L / 2 + 0.134], { rough: 0.7 }));
  g.push(put(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 16, 48, PI), br), [0, 0.32, L / 2 + 0.13], [PI + 0.35, 0, 0]), ...[-1, 1].map((x) => cyl(0.075, 0.075, 0.06, br, [x * 0.24, 0.32, L / 2 + 0.11], [PI / 2, 0, 0])));
  return g;
}
const curve = (pts, k) => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))).getPoint(k).toArray();
function find(t) {
  const up = span(t, 0.22, 0.9), g = [desk(-4.2)], back = still('catalogue', () => [group(catalogue(-6, 10, 7, [0, 1]), [0, -3, -6.2]), box(90, 9, 0.6, '#16201c', [0, -7.6, -8])]);
  g.push(group(tray(t, up), [-0.9, 0, -0.3], [0, 0.42, 0]));
  // 떠오른 카드: 고른 한 장은 앞으로 크게, 후보 두 장은 옆으로
  const hero = gameCard(GAMES[3], true); hero.position.set(...curve([[-0.75, 1.1, 0.5], [-0.8, 3.3, 0.9], [-0.35, 4.25, 3.1]], up)); hero.rotation.set(mix(-0.12, -0.1, up), mix(0.42, 0.2, up) + Math.sin(up * PI) * 0.5, mix(0, 0.035, up)); g.push(hero);
  [[6, [-0.8, 1.1, -0.6], [-2.6, 4.2, -0.2], [-3.85, 4.5, 0.4], [-0.1, 0.62, 0.1], 0.3], [2, [-0.8, 1.1, -0.9], [0.6, 4.6, -1.8], [1.75, 5.9, -1.9], [0.02, -0.12, -0.08], 0.36]].forEach(([n, a, b, c, r, at]) => { const k = span(t, at, 0.98), o = gameCard(GAMES[n]); o.position.set(...curve([a, b, c], k)); o.rotation.set(r[0] * k, mix(0.42, r[1], k), r[2] * k); if (k > 0) g.push(o); });
  g.push(group([slab(1.86, 2.4, 0.018, 0.02, '#efe8d6', [0, 0, 0]), face(1.85, 2.38, 0.015, plan(Math.round(span(t, 0.02, 0.3) * 40) / 40), [0, 0, 0.0105], { rough: 0.85 })], [2.35, 0.02, 3.1], [-PI / 2, 0, 0.14], 1.15), pencil([3.35, 0.075, 3.5], [PI / 2, 0, -0.5]), group([cup([0, 0, 0])], [-5.6, 0, 0.4], [0, 0, 0], 1.25));
  g.push(group(many(4, (i) => box(3.9 - i * 0.22, 0.52, 2.8, BOOKS[i], [i * 0.08, 0.27 + i * 0.53, 0], [0, i * 0.12 - 0.1, 0], 0.07)), [5.9, 0, -1.6], [0, -0.3, 0]), motes(60, t, [0, 4, 1], [9, 4, 3]));
  return [back, g];
}

// ---- 2. 맞추기: 펼친 교과서에서 식이 솟아올라 교실 앞 화면의 문제가 됨 ----
function match(t) {
  const on = span(t, 0.5, 0.78), chars = ['6', '+', '3', '×', '7'], g = [desk(-5)], back = classroom('board-play', { k: mix(0.12, 1, on), screen: 30, at: [-1, 10.4] });
  // 독서대에 비스듬히 펼친 교과서
  g.push(group([group([book(pages(span(t, 0.02, 0.36) * 5), [0, 0.12, 0], [0, 0, 0]), box(5.1, 0.14, 3.3, walnut(), [0, 0.02, 0], [0, 0, 0], 0.05), box(5.1, 0.34, 0.16, walnut(), [0, 0.14, 1.68], [0, 0, 0], 0.05)], [0, 0.8, 0], [0.56, 0, 0]), box(3.6, 1.05, 0.14, walnut(), [0, 0.55, -1.05], [-0.25, 0, 0], 0.05)], [-2.35, 0, 4.3], [0, 0.2, 0], 1.36));
  const from = [-4.6, 1.2, 5.9], to = [[-5.3, 3.9, 3.0], [-3.75, 4.2, 2.3], [-2.3, 4.55, 1.5], [-0.85, 4.85, 0.7], [0.6, 5.2, -0.3]];
  chars.forEach((c, i) => { const u = clamp((t - 0.26 - i * 0.07) / 0.4), k = u * u * (3 - 2 * u); if (u <= 0) return; const p = curve([[from[0] + i * 0.32, 0.9, from[2]], [from[0] + i * 0.7, 3.2, from[2] - 0.6], [to[i][0], to[i][1] + 0.25 * Math.sin(k * PI), to[i][2]]], k);
    g.push(ingot(c, mix(0.35, 1, k), [p[0], p[1], p[2]], [mix(-1.1, -0.06, k), mix(-0.7, 0.16 - i * 0.03, k) + Math.sin(k * PI) * 0.8, (i % 2 ? -0.07 : 0.06) * k], mix(0.3, 1.42, k))); });
  g.push(group([cup([0, 0, 0])], [-7.6, 0, 1.2], [0, 0, 0], 1.5), highlighter([1.9, 0.1, 7.3], [0, 0.55, 0]), motes(80, t, [-1, 3.6, 3], [7, 3.4, 4], '#ffb45c', 0.03));
  g.push(group(many(3, (i) => box(4.4 - i * 0.3, 0.55, 3.2, BOOKS[i + 3], [0, 0.28 + i * 0.56, 0], [0, i * 0.14, 0], 0.07)), [6.6, 0, -1.8], [0, -0.35, 0]));
  return [back, g];
}

// ---- 3. 모이기: 학생들 사이에 서서 바라본 교실 앞 화면 ----
const CASES = ['#b9503e', '#cf9c45', '#4a8270', '#4f7a9e', '#83699f', '#d2cbb8'];
const KIDS = [
  [{ style: 'tail', hair: '#2a1b17', shirt: '#b9503e', skin: '#d79c72' }, [-5.8, 0.1, 5.4], 0.12, [1.75, 1.7, -1.5], 1],
  [{ style: 'short', hair: '#1f1a1d', shirt: '#cf9c45', skin: '#c98f66' }, [-1.5, -0.7, 3.6], -0.05, [1.7, 1.95, -1.4], 1],
  [{ style: 'bob', hair: '#3b241b', shirt: '#4a8270', skin: '#dfab82' }, [-9.6, 0.5, -2.6], 0.2, [1.6, 2.1, -1.4], 1],
  [{ style: 'short', hair: '#33211b', shirt: '#4f7a9e', skin: '#d79c72' }, [3.7, -0.3, 0.2], -0.14, [-1.7, 2.0, -1.4], -1],
  [{ style: 'long', hair: '#241a1c', shirt: '#83699f', skin: '#dfab82' }, [-3.6, 0.8, -5.4], 0.04, [1.7, 2.3, -1.4], 1],
  [{ style: 'bun', hair: '#2f1f1a', shirt: '#d2cbb8', skin: '#c98f66' }, [8.6, 0.2, 2.6], -0.24, [-1.7, 1.9, -1.4], -1],
];
function join(t) {
  const back = classroom('board-lobby', { screen: 31, at: [-4.5, 8.6], tables: false, note: false }), g = [];
  KIDS.forEach(([o, p, r, hand, side], i) => { const k = settle(t, 0.06 + i * 0.07, 0.42 + i * 0.07, 0.7), on = span(t, 0.36 + i * 0.075, 0.46 + i * 0.075), low = [side * 1.5, -3.2, -1.9];
    g.push(kid({ ...o, turn: (side > 0 ? -0.12 : 0.12) * k, tilt: side * -0.04 * k, hold: [i + 1, CASES[i], mix(0.05, 1, on), low.map((a, q) => mix(a, hand[q], k)), side, side * -0.06] }, p, [0, r, 0])); });
  g.push(motes(70, t, [-2, 4, -1], [11, 5, 5], '#ffc08a', 0.035)); return [back, g];
}

// ---- 4. 돌아보기: 책상 높이에서 올려다본 점수 탑과 결과 화면 ----
const SCORE = [['별빛', 10], ['파도', 10], ['노을', 6], ['새싹', 10], ['바람', 3], ['이슬', 6]];
const CUBE = 0.62, cubeTex = (i) => wood('cube' + i, CASES[i], '#1a0d06', '#fff3dc', 256, 256, 46, 0.6);
const SPOTS = [[-3.95, 3.9, 0.2], [-1.95, 2.2, 0.1], [-4.05, -1.3, 0.1], [0.35, 3.5, -0.04], [-0.8, -0.7, -0.05], [2.3, 1.3, -0.16]];
function result(t) {
  CASES.forEach((_, i) => cubeTex(i)); const on = span(t, 0, 0.3), g = [desk(-4.4)], back = [classroom('board-result', { k: mix(0.15, 1, on), screen: 31, at: [-3.4, 10], tables: false })];
  SCORE.forEach(([name, n], i) => { const [x, z, ry] = SPOTS[i], q = []; srand(40 + i);
    for (let k = 0; k < n; k++) { const at = 0.12 + k * 0.05 + i * 0.014, d = 1 - drop(t, at, at + 0.26, 0.05), tone = new THREE.Color().setScalar(rnd(0.86, 1.06)), jit = [rnd(-0.022, 0.022), rnd(-0.03, 0.03), rnd(-0.06, 0.06)]; if (t <= at) continue;
      q.push(box(CUBE, CUBE, CUBE, mat(tone, { map: cubeTex(i), rough: 0.6 }), [(k % 2 ? 1 : -1) * (CUBE / 2 + 0.01) + jit[0], CUBE / 2 + Math.floor(k / 2) * (CUBE + 0.006) + (1 - d) * 5, jit[1]], [0, jit[2], 0], 0.06)); }
    const lab = tex('name' + name, () => drawTex(400, 170, (c, w, h) => { c.fillStyle = '#f6efdf'; c.fillRect(0, 0, w, h); text(c, name, w / 2 - 78, h / 2 + 4, '700 84px "Serif KR"', '#1d2a25', 'center'); text(c, '+' + n, w / 2 + 104, h / 2 + 6, '800 76px Overpass', '#b4552a', 'center'); }));
    q.push(group([slab(1.62, 0.7, 0.07, 0.05, '#d9ceb4', [0, 0, 0]), face(1.59, 0.67, 0.04, lab, [0, 0, 0.037], { rough: 0.7 })], [0, 0.16, 1.3], [-0.98, 0, 0])); g.push(group(q, [x, 0, z], [0, ry, 0])); });
  // 화면을 보며 손을 든 학생들
  [[{ style: 'bob', hair: '#3b241b', shirt: '#4a8270' }, [-13, 0.2, -11], 1], [{ style: 'short', hair: '#1f1a1d', shirt: '#cf9c45' }, [-7.6, -0.4, -13], 1], [{ style: 'tail', hair: '#2a1b17', shirt: '#b9503e' }, [-1.2, -0.2, -12], -1], [{ style: 'short', hair: '#33211b', shirt: '#4f7a9e' }, [4.6, -0.3, -13], 1], [{ style: 'long', hair: '#241a1c', shirt: '#83699f' }, [10.4, 0, -11], -1]].forEach(([o, p, side], i) => { const k = settle(t, 0.3 + i * 0.08, 0.7 + i * 0.07, 0.8); back.push(kid({ ...o, wave: [side, [side * mix(1.7, 2.0, k), mix(-1.5, 3.3, k), mix(-1, -0.3, k)]] }, p, [0, -p[0] * 0.02, 0], 1.25)); });
  srand(5); many(104, (i) => { const x = rnd(-11, 11), z = i > 92 ? rnd(7, 9.4) : rnd(-4, 6.5), y0 = rnd(0.4, 13), v = rnd(4, 8), y = y0 + (1 - t) * v - 0.6, a = rnd(6), w = rnd(0.16, 0.3); if (y > 0.05) g.push(put(new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.62), mat(CASES[Math.floor(rnd(6))], { double: true, rough: 0.7 })), [x + Math.sin(a + t * 4) * 0.4, y, z], [a + t * rnd(2, 5), a * 2 + t * 3, a])); });
  return [back, g];
}

// ---- 카메라와 빛 ----
const cam = (t, a, b, p = 2.4) => { const k = 1 - (1 - t) ** p; return a.map((x, i) => mix(x, b[i], k)); };
const look = ({ lamps = [], ...o }) => ({ W, H, fov: 44, bg: BG, fog: [BG, 30, 120], lens: 0.05, env: 0.28, fill: 0.36, quality: 0.86, exposure: 1.05, bloom: 0.42, vig: 0.3, sat: 1, range: 11, center: [0, 1.5, 1],
  dome: ['#b9cfca', '#2a1d14', 0.42], key: { color: '#ffe2ba', power: 1.35, at: [-8, 12, 9], size: 2.6 }, lamps, ...o });
const ROOM = [{ color: '#ffd9a0', power: 2300, at: [-30, 19, -28], to: [-26, 2, -46], angle: 1.0, soft: 1, size: 1, shadow: false }, { color: '#ffd9a0', power: 2300, at: [22, 19, -28], to: [22, 2, -46], angle: 1.0, soft: 1, size: 1, shadow: false }, { color: '#a9d4e6', power: 1300, at: [-36, 14, -20], to: [0, -6, -24], angle: 0.8, soft: 1, size: 1, shadow: false }];
export const scenes = {
  'step-find': (t) => look({ eye: cam(t, [-7.4, 9.0, 13.5], [-1.9, 4.6, 11.4]), at: cam(t, [0.6, 1.4, -1], [2.0, 2.9, -1]), focus: [-0.4, 4, 3], fog: [BG, 15, 46], lens: 0.075, center: [0, 1.5, -1], range: 13, dome: ['#b9cfca', '#2a1d14', 0.3], key: { color: '#ffdcae', power: 1.5, at: [-7, 11, 10], size: 2.6 },
    lamps: [{ color: '#ffd09a', power: 230, at: [-3.5, 12, 5], to: [-0.8, 1.5, -1.5], angle: 0.5, soft: 1, size: 0.8 }, { color: '#9fcfe6', power: 200, at: [13, 9, 3], to: [0, 2, -3], angle: 0.6, soft: 1, size: 0.8 }], build: () => find(t) }),
  'step-match': (t) => look({ eye: cam(t, [-4.2, 9.6, 11.5], [-0.2, 6.0, 15]), at: cam(t, [-2.8, 1.2, 4.6], [1.7, 3.75, -3]), focus: [-1.8, 3.4, 3.4], fov: 46, lens: 0.05,
    lamps: [...ROOM, { color: '#ffd9a3', power: 34, at: [-5, 11, 6], to: [-2, 0, 4], angle: 0.6, soft: 1, size: 0.7 }, { color: '#ff8a30', power: 11 * span(t, 0.35, 0.8), at: [-2.2, 3.6, 3.4], size: 0.5, shadow: false }], build: () => match(t) }),
  'step-join': (t) => look({ eye: cam(t, [4.6, 10, 20], [0.4, 3.1, 14.8]), at: cam(t, [-3, 2.5, -10], [3.6, 3.7, -10]), focus: [-1.5, 1.8, 2.6], fov: 46, lens: 0.055, center: [0, 1, 0], range: 14, key: { color: '#ffe2ba', power: 0.6, at: [-8, 12, 9], size: 2.6 },
    lamps: [...ROOM, { color: '#ff9a62', power: 1900, at: [-4.5, 11, -24], to: [-1, 1, 4], angle: 0.7, soft: 1, size: 1.6 }, { color: '#9fcfe6', power: 300, at: [-16, 9, 3], to: [0, 1, 1], angle: 0.6, soft: 1, size: 0.8 }], build: () => join(t) }),
  'step-result': (t) => look({ eye: cam(t, [6.4, 8.6, 14.5], [-1.0, 1.7, 13]), at: cam(t, [-1, 1.5, -2], [1.55, 3.9, -4]), focus: [-1.6, 2, 3], fov: 47, lens: 0.05, range: 13,
    lamps: [...ROOM, { color: '#ffd9a3', power: 140, at: [-5, 12, 7], to: [-1, 0, 2], angle: 0.7, soft: 1, size: 0.8 }, { color: '#9fe0bd', power: 24, at: [-8, 15, -20], to: [-1, 4, 2], angle: 0.5, soft: 1, size: 1.4 }], build: () => result(t) }),
};
