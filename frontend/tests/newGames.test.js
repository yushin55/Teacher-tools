import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOCK, createDetector } from '../src/arena/clapDetector.js';

// 게임 파일은 화면 코드와 한 파일이라, 화면 없이 규칙만 꺼내 씁니다.
const load = (name, want) => {
  const code = readFileSync(new URL(`../../backend/app/sample_apps/strategy/${name}.js`, import.meta.url), 'utf8');
  return new Function('document', 'addEventListener', 'escapeText', 'backdrop', 'art', `${code}\nreturn {${want}};`)(
    { createElement: () => ({}), head: { append() {} } }, () => {}, String, () => {}, () => '');
};

test('teach: every command lesson can be solved and the first command cannot pass', () => {
  const { TASKS, C, ART, wrongs, sorts } = load('teach', 'TASKS, C, ART, wrongs, sorts');
  for (const t of TASKS) {
    const best = { picks: t.best, any: !!t.any, to: 1 }, first = { picks: t.first, any: false, to: 1 };
    assert.equal(t.train.length, 8); assert.equal(t.test.length, 10);
    assert.deepEqual(wrongs([...t.train, ...t.test], best), [], t.goal);
    assert.ok(wrongs(t.train, first).length >= 2 && wrongs(t.test, first).length >= 3, t.goal);
    assert.ok(Object.keys(t.best).every((k) => t.conds.includes(k)));
    for (const [name, art, props] of [...t.train, ...t.test]) {
      assert.ok(t.text || ART[art], name);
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
