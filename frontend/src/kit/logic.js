// 수업 도구의 계산 규칙. 화면과 떼어 두어 tests/kit.test.js 에서 확인합니다.

export function shuffle(list, rand = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const MAX_CLASS = 60;
// 이름 없이 인원수만 정했을 때의 학생들. 1번, 2번, …
export const numbered = (n) => Array.from({ length: Math.min(MAX_CLASS, Math.max(1, n)) }, (_, i) => ({ id: `${i + 1}번`, name: `${i + 1}번` }));

// 직접 적은 수를 쓸 수 있는 값으로. 숫자가 아니면 원래 값을 둡니다.
export const clampCount = (text, min, max, old) => { const n = parseInt(String(text).replace(/[^\d]/g, ''), 10); return Number.isNaN(n) ? old : Math.min(max, Math.max(min, n)); };

// 붙여 넣은 명단 → [{ id, name }]. "1. 김가온", "1번 김가온" 의 번호는 떼고, 이름이 같으면 id 로 구분합니다.
export function parseNames(text) {
  const seen = {};
  return text.split(/[\n\t,]+/)
    .map((s) => s.trim().replace(/^\d+\s*(?:[.)]|번)?\s+(?=\S)|^\d+[.)](?=\S)/, '').slice(0, 12))
    .filter((s) => s && !/^\d+[.)]?$/.test(s))
    .slice(0, MAX_CLASS)
    .map((name) => {
      seen[name] = (seen[name] || 0) + 1;
      return { id: seen[name] > 1 ? `${name}#${seen[name]}` : name, name };
    });
}

// 점수(cost)가 0 이 될 때까지 두 칸씩 바꿔 봅니다. slots 는 바꿔도 되는 칸 번호
function improve(place, slots, cost, rand, tries = 500) {
  let best = cost(place);
  for (let i = 0; i < tries && best > 0; i++) {
    const a = slots[Math.floor(rand() * slots.length)], b = slots[Math.floor(rand() * slots.length)];
    if (a === b) continue;
    [place[a], place[b]] = [place[b], place[a]];
    const next = cost(place);
    if (next <= best) best = next;
    else [place[a], place[b]] = [place[b], place[a]];
  }
  return best;
}

export const deskMate = (seat, cols) => {
  const c = seat % cols, m = c % 2 ? seat - 1 : seat + 1;
  return Math.floor(m / cols) === Math.floor(seat / cols) ? m : -1;
};

// 짝꿍 목록 [[id, id]]
export function matesOf(seats, cols, pair) {
  if (!pair) return [];
  return seats.flatMap((id, s) => {
    const m = deskMate(s, cols);
    return id && s % cols % 2 === 0 && seats[m] ? [[id, seats[m]]] : [];
  });
}

// 저장된 자리를 지금 반에 맞춥니다. 빠진 학생은 비우고, 치운 책상(closed)은 건너뛰고, 자리가 모자라면 줄을 늘립니다.
export function arrangeSeats({ saved, ids, cols, rows = 0, closed = [] }) {
  const shut = new Set(closed), seen = new Set(), grow = () => seats.push(...Array(cols).fill(null));
  const seats = saved.map((id, s) => (id && ids.includes(id) && !seen.has(id) && !shut.has(s) ? (seen.add(id), id) : null));
  while (seats.length % cols) seats.push(null);
  while (seats.length < Math.max(1, rows) * cols) grow();
  ids.filter((id) => !seen.has(id)).forEach((id) => {
    let s;
    while ((s = seats.findIndex((x, i) => !x && !shut.has(i))) < 0) grow();
    seats[s] = id;
  });
  while (seats.length > Math.max(1, rows) * cols && seats.slice(-cols).every((id) => !id)) seats.length -= cols;
  return seats;
}

// 자리 배치. slots 를 주면 그 자리들 안에서만 섞습니다. seats 는 앞줄 왼쪽부터 학생 id (빈자리는 null)
// broken 은 끝내 지키지 못한 조건: { kind: 'apart' | 'front' | 'last', ids }. misses 는 그 수
export function seatPlan(opts, rand = Math.random) {
  const { ids, cols, pair = true, fixed = {}, apart = [], front = [], last = [], slots, size = 0 } = opts;
  const rows = Math.max(1, Math.ceil(size / cols), Math.ceil(ids.length / cols), ...Object.keys(fixed).map((s) => Math.floor(s / cols) + 1));
  const locked = Object.entries(fixed).filter(([, id]) => ids.includes(id)).map(([s, id]) => [Number(s), id]);
  const taken = new Set(locked.map(([s]) => s)), held = new Set(locked.map(([, id]) => id));
  const free = ids.filter((id) => !held.has(id));
  const usable = slots ?? Array.from({ length: rows * cols }, (_, s) => s);
  const open = usable.filter((s) => !taken.has(s)).slice(0, free.length);
  const frontRows = front.length ? Math.floor((usable[front.length - 1] ?? 0) / cols) + 1 : 0;
  const tests = (place) => {
    const at = new Map();
    place.forEach((id, s) => { if (id) at.set(id, s); });
    const near = ([a, b]) => at.has(a) && at.has(b)
      && Math.abs((at.get(a) % cols) - (at.get(b) % cols)) <= 1 && Math.abs(Math.floor(at.get(a) / cols) - Math.floor(at.get(b) / cols)) <= 1;
    return [
      ['apart', apart, near],
      ['front', front.map((id) => [id]), ([id]) => at.has(id) && Math.floor(at.get(id) / cols) >= frontRows],
      ['last', pair ? last : [], ([a, b]) => at.has(a) && deskMate(at.get(a), cols) === at.get(b)],
    ];
  };
  const cost = (place) => tests(place).reduce((n, [, list, bad]) => n + list.filter(bad).length, 0);
  const broken = (place) => tests(place).flatMap(([kind, list, bad]) => list.filter(bad).map((ids) => ({ kind, ids })));
  // 잘 안 풀리면 더 오래 찾아봅니다. 운이 나빠 못 지킨 것을 '지킬 수 없다'고 알리지 않으려고
  let best = null, misses = Infinity;
  for (let i = 0; i < 80 && misses > 0; i++) {
    const place = Array(rows * cols).fill(null);
    locked.forEach(([s, id]) => { place[s] = id; });
    shuffle(free, rand).forEach((id, k) => { place[open[k]] = id; });
    const c = improve(place, open, cost, rand);
    if (c < misses) { best = place; misses = c; }
  }
  return { seats: best, misses, broken: broken(best) };
}

// 지키지 못한 조건마다 걸림돌을 찾습니다. 다른 조건을 하나씩 빼고 다시 돌려 봐서, 빼면 풀리는 조건이 걸림돌입니다.
// cause: 'pinned' 본인들이 고정됨 · 'fixed' 고정한 다른 자리 · 'front' 앞자리 친구 · 'apart' 다른 떨어뜨릴 친구 · 'last' 지난 짝 피하기 · 'room' 자리 모양
// who: 까닭이 된 친구들 (pinned·fixed 는 고정된 친구, apart 는 떨어뜨릴 친구가 가장 많은 친구)
export function explainPlan(opts, broken, rand = Math.random) {
  if (!broken.length) return [];
  const key = (b) => b.kind + ':' + b.ids.join('|');
  const pinned = new Set(Object.values(opts.fixed ?? {}).filter((id) => opts.ids.includes(id)));
  const apart = opts.apart ?? [];
  const retry = (part) => { const left = new Set(seatPlan({ ...opts, ...part }, rand).broken.map(key)); return (b) => !left.has(key(b)); };
  const has = (kind) => broken.some((b) => b.kind === kind);
  // [까닭, 다시 돌리면 풀리는지, 어떤 조건에 맞춰 보는지]
  const tests = [
    pinned.size && ['fixed', retry({ fixed: {} }), () => true],
    opts.front?.length && ['front', retry({ front: [] }), (k) => k !== 'front'],
    has('apart') && apart.length > 1 && ['apart', retry({ apart: broken.filter((b) => b.kind === 'apart').map((b) => b.ids) }), (k) => k === 'apart'],
    apart.length && (has('front') || has('last')) && ['apart', retry({ apart: [] }), (k) => k !== 'apart'],
    opts.last?.length && ['last', retry({ last: [] }), (k) => k !== 'last'],
  ].filter(Boolean);
  const count = (id) => apart.filter((p) => p.includes(id)).length;
  return broken.map((b) => {
    const mine = b.ids.filter((id) => pinned.has(id));
    if (mine.length === b.ids.length) return { ...b, cause: 'pinned', who: mine };
    const hit = tests.find(([, ok, fits]) => fits(b.kind) && ok(b));
    if (!hit) return { ...b, cause: 'room', who: [] };
    const cause = hit[0];
    if (cause === 'fixed') return { ...b, cause, who: mine };
    if (cause === 'apart') {
      const who = [...b.ids].sort((x, y) => count(y) - count(x))[0];
      return { ...b, cause, who: [who], many: count(who) };
    }
    return { ...b, cause, who: [] };
  });
}

// 모둠 나누기. 인원 차이는 한 명을 넘지 않습니다.
export function makeTeams(ids, count, apart = [], rand = Math.random) {
  const n = Math.max(1, Math.min(count, ids.length)), slots = ids.map((_, i) => i);
  const cost = (place) => {
    const team = Object.fromEntries(place.map((id, i) => [id, i % n]));
    return apart.filter(([a, b]) => a in team && team[a] === team[b]).length;
  };
  let best = null, misses = Infinity;
  for (let i = 0; i < 20 && misses > 0; i++) {
    const place = shuffle(ids, rand), c = improve(place, slots, cost, rand);
    if (c < misses) { best = place; misses = c; }
  }
  return { teams: Array.from({ length: n }, (_, t) => best.filter((_, i) => i % n === t)), misses };
}

// 손으로 넣고 남은 학생을 인원이 적은 모둠부터 채웁니다. 되도록 떨어뜨릴 친구가 없는 모둠으로 보냅니다.
export function fillTeams(teams, rest, apart = [], rand = Math.random) {
  const out = teams.map((t) => [...t]);
  shuffle(rest, rand).forEach((id) => {
    const least = Math.min(...out.map((t) => t.length)), foes = apart.filter((p) => p.includes(id)).flat();
    const small = shuffle(out.filter((t) => t.length === least), rand);
    (small.find((t) => !t.some((x) => foes.includes(x))) ?? small[0]).push(id);
  });
  return out;
}

// 돌림판 칸. "사탕*3" 이라고 적으면 세 배 넓은 칸이 됩니다. from·to 는 각도
export function wheelItems(text) {
  const list = text.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 40).map((line) => {
    const m = line.match(/^(.*\S)\s*\*\s*(\d{1,2})$/);
    return m ? { text: m[1], weight: Math.max(1, Math.min(20, Number(m[2]))) } : { text: line, weight: 1 };
  });
  const sum = list.reduce((a, x) => a + x.weight, 0);
  let at = 0;
  return list.map((x) => { const from = at; at += (x.weight / sum) * 360; return { ...x, from, to: at }; });
}

// 사다리에 손으로 줄을 긋거나 지웁니다. 옆 칸 줄과 이어 붙으면 옆 줄을 지웁니다.
export const toggleRung = (rungs, r, c) => rungs.map((row, k) => (k !== r ? row : row.map((on, i) => (i === c ? !on : on && !(Math.abs(i - c) === 1 && !row[c])))));

// 사다리. rungs[줄][칸] 이 true 면 칸과 칸+1 세로줄을 잇는 가로줄이 있습니다.
export function makeLadder(n, rows = 12, rand = Math.random) {
  const rungs = Array.from({ length: rows }, () => Array(n - 1).fill(false));
  const fits = (r, c) => !rungs[r][c - 1] && !rungs[r][c] && !rungs[r][c + 1];
  for (let c = 0; c < n - 1; c++) { // 모든 칸에 적어도 하나
    const at = shuffle(rungs.map((_, r) => r), rand).find((r) => fits(r, c));
    if (at !== undefined) rungs[at][c] = true;
  }
  rungs.forEach((row, r) => row.forEach((_, c) => { if (fits(r, c) && rand() < 0.42) row[c] = true; }));
  return rungs;
}

// 출발 줄에서 도착 줄까지 지나는 점 [[칸, 줄 높이]]
export function traceLadder(rungs, start) {
  let c = start;
  const path = [[c, 0]];
  rungs.forEach((row, r) => {
    const next = row[c] ? c + 1 : row[c - 1] ? c - 1 : c;
    if (next !== c) { path.push([c, r + 1], [next, r + 1]); c = next; }
  });
  path.push([c, rungs.length + 1]);
  return { path, end: c };
}

// 개표. 당선 인원 안에서 표가 같으면 tie 에 담아 결선 투표로 넘깁니다. 기권(-1)은 세지 않습니다.
export function countVotes(votes, candidates, seats = 1) {
  const counts = Array.from({ length: candidates }, (_, i) => votes.filter((v) => v === i).length);
  const order = counts.map((_, i) => i).sort((a, b) => counts[b] - counts[a] || a - b);
  const line = counts[order[Math.min(seats, candidates) - 1]];
  const inside = order.filter((i) => counts[i] >= line && counts[i] > 0);
  if (inside.length <= seats) return { counts, order, winners: inside, tie: [] };
  return { counts, order, winners: inside.filter((i) => counts[i] > line), tie: inside.filter((i) => counts[i] === line) };
}

export const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
