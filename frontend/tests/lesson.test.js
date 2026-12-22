import test from 'node:test';
import assert from 'node:assert/strict';
import { extractRounds, validRound } from '../src/lessons/math.js';
import { pageText } from '../src/lessons/pageText.js';

test('Korean, Unicode and inline fractions stay on their own page', () => {
  const rounds = extractRounds('fraction-pizza', [
    { page: 11, text: '4분의 1과 ⅜을 비교하세요.' },
    { page: 12, text: '2 / 3' },
    { page: 13, text: '3/4' },
  ]);
  assert.deepEqual(rounds.map((r) => r.values), [[1,4,3,8], [2,3,3,3], [3,4,4,4]]);
  assert.deepEqual(rounds.map((r) => r.generated), [false, true, true]);
});

test('stacked digits are paired by position instead of reading order', () => {
  const item = (str, x, y) => ({ str, transform: [16,0,0,16,x,y], height: 16, width: 9 });
  const text = pageText([item('2', 20, 100), item('3', 70, 100), item('4', 70, 80), item('3', 20, 80)]);
  assert.deepEqual(extractRounds('fraction-pizza', [{ page: 1, text }])[0].values, [2,3,3,4]);
});

test('dice activities require relevant text and bounded numeric parameters', () => {
  const id = 'dice-probability';
  const rounds = extractRounds(id, [
    { page: 2, text: '나눗셈을 3번 연습하세요.' },
    { page: 3, text: '주사위 두 개를 60번, 1,000회 던지기' },
  ]);
  assert.deepEqual(rounds.map((r) => r.values), [[2,60], [2,1000]]);
  assert.ok(rounds.every((r) => validRound(id, r)));
  for (const values of [[3,10], [1,10001], [2,0], [1,'100'], [1,2.5]]) {
    assert.equal(validRound(id, { page: 1, values }), false);
  }
  assert.equal(validRound('fraction-pizza', { page: 1, values: [1,2,3,2] }), false);
});
