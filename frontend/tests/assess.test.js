import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ASSESSMENTS } from '../src/constants/assessments.js';
import { adviceBatches, byteLength, csvOf, draftOf, evidenceOf, newSheet, openAdvice, scoreOf, withAdvice } from '../src/lib/assess.js';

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

test('AI advice request carries no names, and advice counts only after the teacher confirms', () => {
  const results = Array.from({ length: 12 }, (_, i) => ({ name: `학생${i}`, points: 10, rounds: [{ choice: 'A', gain: 10, clues: 1 }, null] }));
  const sheet = newSheet('studio-orbit', { mode: 'solo', results, log: [{ question: '문제', result: '정답 A' }] });
  sheet.rows[0].memo = '학생3을 도와줌';
  const batches = adviceBatches({ id: 'studio-orbit', title: '궤도 설계국', assessment: orbit }, sheet);
  assert.deepEqual(batches.map((b) => b.body.records.length), [10, 2]);
  assert.ok(!JSON.stringify(batches.map((b) => b.body)).includes('학생3') && !JSON.stringify(batches[0].body).includes('도와줌'));
  assert.deepEqual(batches[1].body.records[1], { id: 2, rounds: [{ choice: 'A', gain: 10, clues: 1 }, null] });

  const [a, b, c] = orbit.criteria.map((x) => x.name);
  const items = [{ name: a, level: 'high', reason: '근거' }, { name: b, level: 'mid', reason: '근거' }, { name: c, level: 'unknown', reason: '확인 필요' }];
  const rows = withAdvice(sheet.rows, batches[1].names, [{ id: 2, items }]);
  assert.equal(rows[10].ai, undefined);
  const row = { ...rows[11], memo: '식을 고쳐 줌' };
  assert.deepEqual(row.levels, {});
  assert.equal(scoreOf(orbit, sheet, row), null);
  assert.equal(draftOf(orbit, '', row), '');
  assert.deepEqual(openAdvice(row), { [a]: 'high', [b]: 'mid' });
  assert.deepEqual(openAdvice({ ...row, levels: { [a]: 'low' } }), { [b]: 'mid' });
  // 예전에 만든 평가표(문제 기록 없음)와 모둠을 고르지 않은 학생
  assert.deepEqual(adviceBatches({ id: 'x', assessment: orbit }, { ...sheet, log: undefined })[0].body.log, []);
  assert.deepEqual(adviceBatches({ id: 'x', assessment: orbit }, { ...sheet, rows: [{ ...row, result: '' }] }), []);
});
