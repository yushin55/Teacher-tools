import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOCK, createDetector } from '../src/arena/clapDetector.js';

// 게임 파일은 화면 코드와 한 파일이라, 화면 없이 규칙만 꺼내 씁니다.
const load = (name, want) => {
  const code = readFileSync(new URL(`../../backend/app/sample_apps/strategy/${name}.js`, import.meta.url), 'utf8');
  const board = readFileSync(new URL('../../backend/app/sample_apps/strategy/board.html', import.meta.url), 'utf8');
  const josa = board.split('\n').find((line) => line.startsWith('const josa'));
  return new Function('document', 'addEventListener', 'escapeText', 'shuffle', `${josa}\n${code}\nreturn {${want}};`)(
    { createElement: () => ({}), head: { append() {} } }, () => {}, String, (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v));
};

test('teach: every command lesson can be solved and the first command cannot pass', () => {
  const { TASKS, C, wrongs, sorts } = load('teach', 'TASKS, C, wrongs, sorts');
  // 카드 그림은 화면 코드(scenes/teach.js)의 TC_ART 에 이름으로 들어 있습니다
  const scene = readFileSync(new URL('../../backend/app/sample_apps/strategy/scenes/teach.js', import.meta.url), 'utf8');
  const pictures = scene.slice(scene.indexOf('const TC_ART={'), scene.indexOf('\n};', scene.indexOf('const TC_ART={')));
  const drawn = (name) => new RegExp(`(^|[\\s,{'])${name}'?:`).test(pictures);
  for (const t of TASKS) {
    const best = { picks: t.best, any: !!t.any, to: 1 }, first = { picks: t.first, any: false, to: 1 };
    assert.equal(t.train.length, 8); assert.equal(t.test.length, 10);
    assert.deepEqual(wrongs([...t.train, ...t.test], best), [], t.goal);
    assert.ok(wrongs(t.train, first).length >= 2 && wrongs(t.test, first).length >= 3, t.goal);
    assert.ok(Object.keys(t.best).every((k) => t.conds.includes(k)));
    for (const [name, art, props] of [...t.train, ...t.test]) {
      assert.ok(t.text || drawn(art), name);
      for (const k of props.split(' ').filter(Boolean)) assert.ok(C[k] && !C[k][5], `${name} ${k}`);
    }
    // 이름표를 뒤집어 말해도 뜻이 같으면 결과가 같습니다
    if (Object.keys(t.best).length === 1) {
      const [k, v] = Object.entries(t.best)[0];
      const flipped = { picks: { [k]: 1 - v }, any: false, to: 0 };
      assert.ok(t.test.every((x) => sorts(x, flipped) === sorts(x, best)));
    }
  }
});

test('timeline: every new event has exactly one place that fits', () => {
  const { ERAS, fits, seat } = load('timeline', 'ERAS, fits, seat');
  for (const era of ERAS) {
    const all = [...era.open, ...era.hand];
    assert.equal(new Set(all.map((e) => e.at)).size, 5, era.name);
    for (const e of all) assert.ok(e.when.startsWith(String(Math.floor(e.at))) && !/\d{3}/.test(e.d), e.t);
    for (const order of [era.hand, [...era.hand].reverse()]) {
      const line = [...era.open];
      for (const card of order) {
        const ok = [...Array(line.length + 1).keys()].filter((gap) => fits(line, gap, card.at));
        assert.deepEqual(ok, [seat(line, card.at)], card.t);
        line.splice(ok[0], 0, card);
      }
      assert.deepEqual(line.map((e) => e.at), all.map((e) => e.at).sort((a, b) => a - b));
    }
  }
});

test('scale: every equation can be solved with the moves on screen', () => {
  const { makeRounds, weigh } = load('scale', 'makeRounds, weigh');
  for (let n = 0; n < 200; n += 1) for (const { x, L, R } of makeRounds()) {
    assert.equal(weigh(L, x), weigh(R, x));
    assert.ok(x >= 1 && Math.max(...[L, R].flatMap((s) => [s.x, Math.abs(s.n)])) <= 40);
    const boxes = Math.min(L.x, R.x), many = L.x > R.x ? L : R, few = many === L ? R : L;
    const k = many.x - boxes, rest = few.n - many.n;
    assert.ok(k >= 1 && k <= 4 && rest % k === 0 && rest / k === x, JSON.stringify([x, L, R]));
  }
});

test('rail: exactly one line on the knobs is best, and nothing gives the answer away', () => {
  const { TRACKS, LIMIT, VIEW, onLine, parallel, fault, hits, railPoints, slopeText } = load('rail', 'TRACKS, LIMIT, VIEW, onLine, parallel, fault, hits, railPoints, slopeText');
  const range = ([lo, hi]) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  for (const track of TRACKS.flat()) {
    const all = [...track.stars, ...(track.traps ?? [])];
    assert.equal(new Set(all.map(String)).size, all.length);
    // 축 위에 두면 절편이 거저 보이고, 별이 축의 숫자를 가립니다
    for (const [x, y] of all) assert.ok(x && y && x !== -1 && y !== -1 && x >= VIEW.x[0] && x <= VIEW.x[1] && y >= VIEW.y[0] && y <= VIEW.y[1]);
    const good = new Set();
    for (const p of range(LIMIT.p)) for (const q of range(LIMIT.q)) for (const b of range(LIMIT.b)) {
      const line = { p, q, b };
      if (!fault(track, line)) good.add(slopeText(p, q) + '|' + b); else assert.ok(railPoints(track, line, 0) <= 3);
    }
    assert.deepEqual([...good], [slopeText(track.p, track.q) + '|' + track.b]);
    assert.ok(hits(track, track.stars).length >= 3 && !hits(track, track.traps).length);
    if (track.rail) assert.ok(parallel(track, track.rail) && track.rail.b !== track.b && !track.stars.some((s) => onLine(track.rail, s)));
    assert.ok(fault(track, { p: 0, q: 1, b: 0 }), '처음 값이 정답이면 안 됩니다');
  }
});

test('react: answers conserve every atom with the simplest whole numbers', () => {
  const { REACTIONS, MATTER, ELEMENT, MAX, balanced, gcdAll } = load('react', 'REACTIONS, MATTER, ELEMENT, MAX, balanced, gcdAll');
  const small = { '₂': 2, '₃': 3, '₄': 4 };
  for (const { f, atoms } of Object.values(MATTER)) {   // 그림의 원자 수 = 화학식의 원자 수
    const want = {}; for (const [, el, n] of f.matchAll(/([A-Z][a-z]?)([₂₃₄]?)/g)) want[el] = (want[el] || 0) + (small[n] || 1);
    const have = {}; for (const [el] of atoms) { assert.ok(ELEMENT[el]); have[el] = (have[el] || 0) + 1; }
    assert.deepEqual(have, want, f);
  }
  for (const r of REACTIONS) {
    assert.ok(balanced(r, r.best) && gcdAll(r.best) === 1 && Math.max(...r.best) <= MAX, r.name);
    assert.ok(!balanced(r, r.best.map(() => 1)), r.name);
    const n = r.best.length;   // 계수비가 하나로 정해지는가
    for (let i = 0; i < MAX ** n; i += 1) {
      const c = r.best.map((_, k) => 1 + (Math.floor(i / MAX ** k) % MAX));
      if (balanced(r, c)) assert.ok(c.every((v, k) => v * r.best[0] === r.best[k] * c[0]), `${r.name} ${c}`);
    }
  }
});

test('idiom: eight different tiles, one blank, enough problems for every level', () => {
  const { IDIOMS, LEVELS, pickSet } = load('idiom', 'IDIOMS, LEVELS, pickSet');
  for (const q of IDIOMS) {
    const tiles = [...q.chars, ...q.extra].map((c) => c[0]);
    assert.ok(q.chars.length === 4 && new Set(tiles).size === 8, q.literal);
    assert.equal(q.talk.join('').split('____').length, 2);
    assert.ok(!q.talk.join('').includes(q.chars.map((c) => c[2]).join('')));
  }
  for (let n = 0; n < 50; n += 1) { const set = pickSet(); assert.deepEqual(set.map((q) => q.level), LEVELS); assert.equal(new Set(set).size, 5); }
});

test('rhythm: judges only the blanks, forgives steady lateness, rejects wrong rhythms', () => {
  const { makeRounds, timeline, judge, HITS, BEAT } = load('rhythm', 'makeRounds, timeline, judge, HITS, BEAT');
  for (let n = 0; n < 60; n += 1) for (const r of makeRounds()) {
    const cells = timeline(r).cells;
    assert.ok(r.bars.every((b) => b.length === r.meter));
    const want = cells.filter((c) => c.hide).flatMap((c) => HITS[c.k].map((h) => c.at + h * BEAT));
    assert.ok(want.length > 0, '칠 소리가 하나도 없는 문제는 내지 않습니다');
    for (const late of [0, 0.09, 0.2]) {
      const res = judge(r, want.map((t, i) => t + late + (i % 2 ? 0.03 : -0.03)));
      assert.deepEqual([res.hits, res.extra], [want.length, 0], JSON.stringify([r.bars, late]));
    }
    assert.equal(judge(r, []).hits, 0);
    // 통째로 반 박 늦게 치면 정답이 아닙니다
    const off = judge(r, want.map((t) => t + BEAT / 2));
    assert.ok(off.hits < want.length || off.extra > 0, JSON.stringify(r.bars));
    // 쉬어야 할 자리에도 계속 치면 정답이 아닙니다
    const all = cells.filter((c) => c.hide).flatMap((c) => [c.at, c.at + BEAT / 2]);
    if (all.length > want.length) assert.ok(judge(r, all).extra > 0, JSON.stringify(r.bars));
    // 한 소리를 빠뜨리면 정답이 아닙니다
    assert.ok(judge(r, want.slice(1)).hits < want.length);
  }
});

test('clap detector counts claps in noise but not hum or speech-like swells', () => {
  const rate = 48000, sec = 6, x = new Float32Array(rate * sec);
  let seed = 3; const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < x.length; i += 1) x[i] = noise() * 0.003;
  const at = [1, 1.375, 2.5, 3.25, 4];
  for (const t of at) for (let i = 0; i < rate * 0.09; i += 1) x[Math.round(t * rate) + i] += noise() * 0.35 * Math.exp(-i / (rate * 0.015));
  for (let i = 0; i < rate; i += 1) x[rate * 5 + i - 1] += noise() * 0.05 * Math.sin((Math.PI * i) / rate); // 서서히 커지는 소리
  const d = createDetector(rate, 1), found = [];
  for (let i = 0; i + BLOCK <= x.length; i += BLOCK) if (d.push(x, i)) found.push(i / rate);
  assert.equal(found.length, at.length, String(found));
  found.forEach((t, i) => assert.ok(Math.abs(t - at[i]) < 0.02));
});

// 한글을 [첫소리, 가운뎃소리, 끝소리] 번호로 풉니다
const FIRST = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', MID = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', LAST = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const letters = (word) => [...word].map((ch) => { const c = ch.charCodeAt(0) - 0xac00; return [FIRST[Math.floor(c / 588)], MID[Math.floor((c % 588) / 28)], LAST[c % 28].trim()]; });
const JAMO_RULES = [
  (a, b) => /[ㄲㅋ]ㄱ|[ㅅㅆㅈㅊㅌ]ㄷ|ㅍㅂ/.test(a[2] + b[2]) && a[0] + a[1] === b[0] + b[1],                    // 음절의 끝소리
  (a, b) => 'ㄳㄵㄶㄺㄻㄼㄽㄾㄿㅀㅄ'.includes(a[2]) && !!b[2] && a[2] !== b[2] && a[0] + a[1] === b[0] + b[1],     // 자음군 단순화
  (a, b, next) => /ㄱㅇ|ㄷㄴ|ㅂㅁ/.test(a[2] + b[2]) && 'ㄴㅁ'.includes(next[0]),                                 // 비음화
  (a, b, next, prev) => (a[2] === 'ㄴ' && b[2] === 'ㄹ' && next[0] === 'ㄹ') || (a[0] === 'ㄴ' && b[0] === 'ㄹ' && prev[2] === 'ㄹ'), // 유음화
  (a, b) => a[1] === 'ㅣ' && 'ㅈㅊ'.includes(b[0]) && 'ㅇㄷㅌ'.includes(a[0]),                                     // 구개음화
  (a, b, _, prev) => /ㄱㄲ|ㄷㄸ|ㅂㅃ|ㅅㅆ|ㅈㅉ/.test(a[0] + b[0]) && !!prev[2],                                     // 된소리되기
  (a, b, _, prev) => a[0] === 'ㅎ' && /ㄱㅋ|ㄷㅌ|ㅂㅍ|ㅈㅊ/.test(prev[2] + b[0]),                                   // 거센소리되기
  (a, b, _, prev) => a[0] === 'ㅇ' && b[0] === 'ㄴ' && 'ㅣㅑㅕㅛㅠ'.includes(a[1]) && !!prev[2],                     // ㄴ 첨가
];
test('cord: every step of a sound change follows the rule written next to it', () => {
  const { RULES, CALLS, CORDS, cordFault, soundOf } = load('cord', 'RULES, CALLS, CORDS, cordFault, soundOf');
  assert.equal(RULES.length, JAMO_RULES.length);
  for (const [n, list] of CALLS.entries()) for (const call of list) {
    assert.equal(call.path.length, [1, 1, 2, 2, 3][n], call.word);
    let now = letters(call.word);
    for (const [rule, to] of call.path) {
      const then = letters(to);
      assert.equal(now.length, then.length);
      const hit = now.some((a, i) => a.join() !== then[i].join() && JAMO_RULES[rule](a, then[i], now[i + 1] || [''], now[i - 1] || ['', '', '']));
      assert.ok(hit, `${call.word} → ${to} (${RULES[rule][0]})`);
      now = then;
    }
    const need = call.path.map((p) => p[0]);
    assert.equal(new Set(need).size, need.length);
    assert.equal(cordFault(call, [...need].reverse()), '');
    const other = RULES.findIndex((_, i) => !need.includes(i));
    if (need.length < CORDS) assert.ok(cordFault(call, [...need, other]));
    assert.ok(cordFault(call, [other]) && soundOf(call) !== call.word);
  }
});

test('film: one cut to remove, a frame after it to join, four different tapes', () => {
  const { REELS, joined, filmPoints } = load('film', 'REELS, joined, filmPoints');
  const cuts = REELS.flat().map((r) => r.cut);
  assert.deepEqual([...new Set(cuts)].sort(), [1, 2, 3]); // 답의 자리가 한곳에 몰리지 않습니다
  for (const r of REELS.flat()) {
    assert.equal(r.lines.length, 5); assert.equal(new Set(r.words).size, 4);
    assert.ok(r.words.includes(r.link) && r.cut < 4, r.name);
    for (const l of r.lines) assert.ok(/^[A-Z].*[.”]$/.test(l) && l.length <= 82, l); // 다음 컷이 소문자로 시작하면 답이 드러납니다
    const text = joined(r);
    assert.equal(text.length, 4);
    assert.ok(text[r.cut].startsWith(r.link + ', ') && !text.includes(r.lines[r.cut]));
  }
  assert.deepEqual([filmPoints(true, true, 0), filmPoints(true, true, 1), filmPoints(true, false, 1), filmPoints(false, false, 1)], [10, 6, 3, 0]);
});

test('dive: the deepest second and the depth are whole numbers on the dial', () => {
  const { LOGS, answerOf, depthAt, speed, diveFault } = load('dive', 'LOGS, answerOf, depthAt, speed, diveFault');
  for (const log of LOGS.flat()) {
    const { at, value } = answerOf(log);
    assert.ok(Number.isInteger(at) && at > 0 && at < log.end && Number.isInteger(value) && value > 0 && value < 100, JSON.stringify(log));
    const all = Array.from({ length: log.end * 100 + 1 }, (_, i) => i / 100);
    if (log.ask === 'deep') {
      const best = all.reduce((b, t) => (depthAt(log, t) > depthAt(log, b) + 1e-9 ? t : b), 0);
      assert.ok(Math.abs(best - at) < 0.011, `${best} ${at}`); // 눈금 사이에 더 깊은 순간이 없습니다
      assert.ok(Math.abs(speed(log, at)) < 1e-9);
    } else {
      assert.ok(Math.abs(depthAt(log, at)) < 1e-9);
      // 움직인 거리는 잘게 나눈 속력의 합과 같습니다
      let sum = 0; for (let k = 0; k < at * 1000; k += 1) sum += Math.abs(speed(log, (k + 0.5) / 1000)) / 1000;
      assert.ok(Math.abs(sum - value) < 0.01);
    }
    assert.equal(diveFault(log, at, value), '');
    assert.ok(diveFault(log, at, value + 1) && diveFault(log, at === 1 ? 2 : 1, value));
  }
});

test('court: every case ends at a reason that is on the board', () => {
  const { GATES, GUILTY, CASES, gateOf, courtFault } = load('court', 'GATES, GUILTY, CASES, gateOf, courtFault');
  const keys = [...GATES.flatMap((g) => g.keys), GUILTY];
  assert.equal(new Set(keys).size, 11);
  for (const item of CASES.flat()) {
    assert.ok(keys.includes(item.key) && item.text.length <= 95, item.who);
    for (const key of keys) assert.equal(courtFault(item, key) === '', key === item.key);
  }
  assert.deepEqual([...new Set(CASES.flat().map((c) => gateOf(c.key)))].sort(), [0, 1, 2, 3]); // 네 결말이 모두 나옵니다
  for (const list of CASES) assert.equal(list.length, 3);
});

test('portrait: every family tree has exactly one answer for each plate', () => {
  const { ROOMS, solve, answersOf, optionsOf, EITHER } = load('portrait', 'ROOMS, solve, answersOf, optionsOf, EITHER');
  for (const room of ROOMS.flat()) {
    const found = solve(room), answers = answersOf(room);
    assert.equal(room.ask.length, 3); assert.equal(room.why.length, 3);
    found.forEach((list, i) => {
      assert.ok(list.length === 1 || answers[i] === EITHER, JSON.stringify(list));
      assert.ok(optionsOf(room, room.ask[i]).includes(answers[i]), answers[i]);
    });
    for (const p of room.people) if (p.dad >= 0) assert.ok(room.people[p.dad].sex === 'm' && room.people[p.mom].sex === 'f');
  }
});

test('sophist: every speech has one label, and the label is on the rack', () => {
  const { STAGES, TRICKS, SOUND, stagePoints } = load('sophist', 'STAGES, TRICKS, SOUND, stagePoints');
  assert.equal(STAGES.length, 5);
  for (const s of STAGES.flat()) {
    const names = s.talks.map((t) => t[1]);
    assert.equal(s.talks.length, 3); assert.equal(new Set(names).size, 3, s.topic);
    assert.ok(names.every((n) => s.labels.includes(n) && TRICKS[n]), s.topic);
    assert.ok(s.labels[0] === SOUND && s.labels.length <= 5 && s.labels.every((n) => TRICKS[n]), s.topic);
  }
  assert.deepEqual([stagePoints(3, 0), stagePoints(3, 1), stagePoints(2, 1), stagePoints(1, 1)], [10, 6, 3, 0]);
});

test('forgery: each letter hides one swapped word that the right slip restores', () => {
  const { LETTERS, wordsOf, restored } = load('forgery', 'LETTERS, wordsOf, restored');
  for (const l of LETTERS.flat()) {
    const words = wordsOf(l);
    assert.ok(words.length >= 4 && words.length <= 5 && words[l.bad], l.to);
    assert.ok(l.slips.length === 3 && l.slips.includes(l.was) && !l.slips.includes(words[l.bad]), l.to);
    assert.ok(restored(l).includes(l.was) && !/[[\]]/.test(restored(l)), l.to);
    assert.ok(l.why.includes(words[l.bad]) && l.why.includes(l.was), l.to);
  }
  assert.ok(new Set(LETTERS.flat().map((l) => l.bad)).size >= 4);
});

test('liar: every room has exactly one consistent answer', () => {
  const { PUZZLES, solve, clash, MASKS } = load('liar', 'PUZZLES, solve, clash, MASKS');
  const seen = new Set();
  for (const p of PUZZLES.flat()) {
    const found = solve(p);
    assert.equal(found.length, 1, p.says.map((s) => s[0]).join(' '));
    assert.ok(found[0].includes(false) && found[0].includes(true));
    assert.equal(clash(p, found[0]), ''); assert.ok(clash(p, found[0].map((x) => !x)));
    assert.ok(p.says.length <= MASKS.length); seen.add(found[0].join());
  }
  assert.ok(seen.size >= 6);
});

test('wheel: the choices hold the answer and no repeats', () => {
  const { RIDES, RATES, choicesOf, heightAt } = load('wheel', 'RIDES, RATES, choicesOf, heightAt');
  for (const r of RIDES.flat()) {
    const o = choicesOf(r);
    for (const k of ['a', 'c', 'T']) { assert.equal(new Set(o[k]).size, 4, k); assert.ok(o[k].includes(r[k])); }
    assert.ok(o.T.every((t) => RATES[t]) && r.c > r.a, 'the wheel stays above the ground');
    const tops = Array.from({ length: 241 }, (_, i) => heightAt(r, i / 10));
    assert.ok(Math.abs(Math.max(...tops) - r.c - r.a) < .05 && Math.abs(Math.min(...tops) - r.c + r.a) < .05);
  }
});

test('flask: Le Chatelier gives the expected direction for every knob', () => {
  const { RX, answerFor, whyFor, knobOptions } = load('flask', 'RX, answerFor, whyFor, knobOptions');
  assert.deepEqual(RX.map((list) => list.map((rx) => rx.knobs.map((k) => answerFor(rx, k)).join(','))), [
    ['올린다,늘린다,더 넣는다', '내린다,줄인다,더 넣는다'], ['내린다,더 넣는다,더 넣는다', '올린다,더 넣는다,뺀다'],
    ['내린다,줄인다,소용없다', '내린다,줄인다,소용없다'], ['올린다,소용없다,더 넣는다', '내린다,소용없다,더 넣는다'],
    ['올린다,늘린다,소용없다', '올린다,늘린다,소용없다']]);
  for (const rx of RX.flat()) for (const k of rx.knobs) { assert.ok(knobOptions(k).includes(answerFor(rx, k))); assert.ok(whyFor(rx, k).length > 15); }
});

test('strata: only the true order of events makes the same cliff', () => {
  const { CLIFFS, ROCKS, history, sameCliff, eventText } = load('strata', 'CLIFFS, ROCKS, history, sameCliff, eventText');
  const perms = (list) => list.length < 2 ? [list] : list.flatMap((x, i) => perms([...list.slice(0, i), ...list.slice(i + 1)]).map((r) => [x, ...r]));
  for (const c of CLIFFS.flat()) {
    const goal = history(c.ev, 1.5), n = c.ev.length;
    assert.equal(new Set(c.ev.map(eventText)).size, n);
    assert.ok(goal.mat.some((m, p) => !m && p < goal.w * goal.h), 'sky is left above the cliff');
    // 침식보다 먼저 들어온 암맥은 침식면에서 잘린 자국이 보여야 하고, 나중에 들어온 암맥은 침식면을 뚫어야 합니다
    const cut = c.ev.findIndex((e) => e.op === 'cut');
    c.ev.forEach((e, i) => { if (e.op === 'dike' && cut >= 0) { const id = ROCKS.indexOf(e.rock), big = history(c.ev, 6); assert.equal(big.mat.some((m, p) => m === id && big.ln[p] === 2), i < cut, c.ev.map(eventText).join(' ')); } });
    const orders = n <= 6 ? perms([...c.ev.keys()]) : Array.from({ length: n - 1 }, (_, i) => { const o = [...c.ev.keys()]; [o[i], o[i + 1]] = [o[i + 1], o[i]]; return o; });
    for (const o of orders) if (o.some((x, i) => x !== i)) assert.ok(sameCliff(history(o.map((i) => c.ev[i]), 1.5), goal) > .0015, `${c.ev.map(eventText).join(' ')} / ${o}`);
  }
});

test('rink: momentum is kept, energy never grows in a crash, and flags land on the ruler', () => {
  const { HITS, momentum, speedAfter, rinkFault, rinkPoints } = load('rink', 'HITS, momentum, speedAfter, rinkFault, rinkPoints');
  for (const h of HITS.flat()) {
    const v = speedAfter(h), first = h.kind === 'stick' ? v : h.after;
    assert.ok(Number.isInteger(v) && Math.abs(v) <= 6 && Math.abs(first) <= 6);
    assert.equal(h.m1 * first + h.m2 * v, momentum(h));
    const energy = (a, b) => h.m1 * a * a + h.m2 * b * b;
    if (h.kind !== 'burst') assert.ok(energy(first, v) <= energy(h.v1, h.v2) + 1e-9 && first <= v, JSON.stringify(h));
    assert.equal(rinkFault(h, momentum(h), v), ''); assert.ok(rinkFault(h, momentum(h) + 1, v) && rinkFault(h, momentum(h), v + 1));
  }
  assert.deepEqual([rinkPoints(true, true, 0), rinkPoints(true, false, 1), rinkPoints(false, false, 1)], [10, 3, 0]);
});

test('auction: price and quantity follow from the two curves', () => {
  const { NEWS, truth, ASKS, optionsOf } = load('auction', 'NEWS, truth, ASKS, optionsOf');
  assert.deepEqual(NEWS.map((list) => list.map((n) => Object.values(truth(n)).join())), [
    ['1,0,1,1', '-1,0,-1,-1'], ['0,-1,1,-1', '0,1,-1,1'], ['1,0,1,1', '0,1,-1,1'], ['1,-1,1,9', '-1,1,-1,9'], ['1,1,9,1', '-1,-1,9,-1']]);
  for (const n of NEWS.flat()) for (const a of ASKS) assert.ok(optionsOf(a).includes(truth(n)[a.key]));
});

test('treaty: every scrap belongs to one of the papers on the desk', () => {
  const { FIRES, DOCS, CLAUSES } = load('treaty', 'FIRES, DOCS, CLAUSES');
  for (const f of FIRES.flat()) {
    assert.ok(f.scraps.every((c) => f.docs.includes(CLAUSES[c].d)));
    assert.ok(f.docs.every((d) => DOCS[d] && f.scraps.some((c) => CLAUSES[c].d === d)));
    if (f.bare) assert.equal(new Set(f.docs.map((d) => DOCS[d].year)).size, f.docs.length, 'years must tell the papers apart');
  }
});

test('cipher: the clue alone is enough to find every key', () => {
  const { WIRES, encode, decode, count, knownWord, wheelOf } = load('cipher', 'WIRES, encode, decode, count, knownWord, wheelOf');
  assert.equal(encode('ABZ', [3]), 'DEC');
  for (const w of WIRES.flat()) {
    const secret = encode(w.plain, w.keys), n = w.keys.length;
    assert.equal(decode(secret, w.keys), w.plain); assert.ok(w.keys.every((k) => k > 0 && k < 26) && w.plain.length <= 34, w.plain);
    if (w.clue === 'freq') { const [a, b] = count(secret); assert.ok(a[1] >= b[1] + 3); assert.equal((a[0].charCodeAt(0) - 69 + 26) % 26, w.keys[0]); }
    else { const word = knownWord(w), at = w.clue === 'last' ? w.plain.length - word.length : 0; assert.equal(new Set(wheelOf(w.plain, n).slice(at, at + word.length)).size, n); }
  }
});
