import assert from 'node:assert/strict';
import test from 'node:test';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { keepInquiry, readSheets, traceOf, writingOf } = await import('../src/lib/assess.js');

const round = (choice, cards, text) => ({ gain: 0, choice, cards, writing: [text] });
const state = (rounds) => ({ run: 'r1', mode: 'solo', log: [], players: [{ name: '1번', points: 3, history: rounds }] });
const sheet = () => readSheets().find((s) => s.id === 'r1');
const row = { result: '1번' };

test('단계가 끝날 때마다 같은 평가표에 글이 쌓인다', () => {
  const first = round('이산화 탄소가 모자란다', ['온실 측정표'], '측정값이 안내서보다 낮다.');
  keepInquiry('studio-wilt', state([first]));
  assert.equal(traceOf(sheet(), row), '');
  keepInquiry('studio-wilt', state([first, round('온도가 너무 높다 (바꿈)', ['창문을 연 날'], '창문을 열어도 그대로였다.')]));
  assert.equal(readSheets().length, 1);
  assert.deepEqual(writingOf(sheet(), row).map((w) => w.step), ['첫 판단', '새 자료를 본 뒤']);
  assert.match(traceOf(sheet(), row), /‘이산화 탄소가 모자란다’에서 ‘온도가 너무 높다’ 쪽으로 고침\. 근거로 고른 자료는 ‘창문을 연 날’임\./);
});

test('내지 않은 단계와 교과서 확인 문제는 글로 세지 않는다', () => {
  keepInquiry('studio-wilt', state([null, round('온도가 너무 높다', ['창문을 연 날'], '글'), null, null, { gain: 10, choice: '기화' }]));
  assert.deepEqual(writingOf(sheet(), row).map((w) => w.step), ['새 자료를 본 뒤']);
  assert.equal(traceOf(sheet(), row), '');
});

test('게임 뒤에 쓴 정리 글은 같은 결과의 평가표에 더해지고 적어 둔 메모는 남는다', async () => {
  const { evidenceOf, keepExit, saveSheet, sheetFromMatch } = await import('../src/lib/assess.js');
  const history = [{ gain: 10, choice: 'A' }], base = { mode: 'solo', log: [], players: [{ name: '3번', points: 10, history }] };
  const id = sheetFromMatch('studio-marble', '123456', base), find = () => readSheets().find((s) => s.id === id);
  saveSheet({ ...find(), rows: find().rows.map((r) => ({ ...r, memo: '적어 둔 메모' })) });
  const exit = { titles: ['정리 문제', '내 생각', '돌아보기'], texts: ['답', '생각', '헷갈린 것'] };
  assert.equal(keepExit('studio-marble', '123456', { ...base, players: [{ ...base.players[0], exit }] }), id);
  const [mine] = find().rows;
  assert.equal(mine.memo, '적어 둔 메모');
  assert.deepEqual(writingOf(find(), mine).map((w) => [w.step, w.texts[0]]), [['정리 문제', '답'], ['내 생각', '생각'], ['돌아보기', '헷갈린 것']]);
  assert.match(evidenceOf(find(), mine), /참여 1\/1회/);
});
