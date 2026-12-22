import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ASSESSMENTS } from '../src/constants/assessments.js';
import { byteLength, csvOf, draftOf, evidenceOf, newSheet, scoreOf } from '../src/lib/assess.js';

const cards = JSON.parse(readFileSync(new URL('../src/constants/gameCards.json', import.meta.url)));
// '~함.'처럼 받침 ㅁ(ㄻ)으로 끝나는 문장인지
const nounEnding = (t) => t.endsWith('.') && [10, 16].includes((t.at(-2).charCodeAt(0) - 0xac00) % 28);
const orbit = ASSESSMENTS['studio-orbit'];

test('every built-in game has criteria that also fit the server limits', () => {
  assert.deepEqual(Object.keys(ASSESSMENTS).sort(), Object.keys(cards).sort());
  for (const [id, a] of Object.entries(ASSESSMENTS)) {
    assert.ok(a.performance || a.record, id);
    assert.ok(a.method.length <= 300 && a.criteria.length === 3, id);
    assert.equal(new Set(a.criteria.map((c) => c.name)).size, 3, id);
    for (const c of a.criteria) for (const k of ['high', 'mid', 'low']) assert.ok(nounEnding(c[k]), `${id} ${c.name} ${c[k]}`);
    const longest = { levels: Object.fromEntries(a.criteria.map((c) => [c.name, 'high'])), memo: '가'.repeat(100) };
    assert.ok(byteLength(draftOf(a, '', longest)) <= 1500, id);
  }
  assert.equal(ASSESSMENTS['studio-case'].performance, false);
});

test('draft needs a teacher observation, score needs every level', () => {
  const [a, b, c] = orbit.criteria.map((x) => x.name);
  const sheet = newSheet('studio-orbit');
  const row = { name: '=1번', result: '', levels: { [a]: 'high', [b]: 'mid' }, memo: '' };
  assert.equal(draftOf(orbit, '궤도 설계국', row), '');
  assert.equal(scoreOf(orbit, sheet, row), null);
  row.memo = '비용을 빠뜨린 친구의 식을 고쳐 줌';
  row.levels[c] = 'low';
  assert.match(draftOf(orbit, '궤도 설계국', row), /^기댓값으로 탐사 항로를 고르는 확률 활동에서 .*고쳐 줌\. /);
  assert.equal(scoreOf(orbit, sheet, row), 12);
  assert.equal(draftOf({ ...orbit, record: false }, '', row), '');
  assert.ok(csvOf(orbit, '궤도 설계국', { ...sheet, rows: [row] }).includes(`"'=1번","상","중","하","12"`));
});

test('solo match becomes one row per student, team match keeps team evidence', () => {
  const results = [{ name: '가', points: 10, rounds: [{ choice: 'A', gain: 10 }, null] }];
  const solo = newSheet('x', { mode: 'solo', results });
  assert.equal(evidenceOf(solo, solo.rows[0]), '총 10점 · 참여 1/2회 · A(+10), 미제출');
  const team = newSheet('x', { mode: 'team', results });
  assert.equal(team.rows.length, 0);
  assert.match(evidenceOf(team, { result: '가' }), /^가 총 10점/);
});
