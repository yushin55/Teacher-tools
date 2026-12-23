import test from 'node:test';
import assert from 'node:assert/strict';
import { arrangeSeats, fillTeams, toggleRung, wheelItems, clampCount, clock, countVotes, deskMate, explainPlan, makeLadder, makeTeams, matesOf, numbered, parseNames, seatPlan, traceLadder } from '../src/kit/logic.js';

const ids = Array.from({ length: 25 }, (_, i) => `s${i}`);

test('명단: 번호를 떼고 같은 이름을 구분한다', () => {
  assert.deepEqual(parseNames('1. 김가온\n2번 이나래\n3)박다온\n\n4\t김가온, 최라온').map((s) => s.id),
    ['김가온', '이나래', '박다온', '김가온#2', '최라온']);
  assert.deepEqual(parseNames('1번\n2번').map((s) => s.name), ['1번', '2번']);
});

test('자리: 모두 한 번씩 앉고 고정·앞자리·떨어뜨리기·지난 짝 조건을 지킨다', () => {
  for (let k = 0; k < 20; k++) {
    const last = [['s4', 's5'], ['s6', 's7']];
    const { seats, misses } = seatPlan({ ids, cols: 6, fixed: { 13: 's1' }, apart: [['s2', 's3']], front: ['s8', 's9'], last });
    assert.deepEqual(seats.filter(Boolean).sort(), [...ids].sort());
    assert.equal(misses, 0);
    assert.equal(seats[13], 's1');
    for (const id of ['s8', 's9']) assert.ok(seats.indexOf(id) < 6);
    const [a, b] = ['s2', 's3'].map((id) => seats.indexOf(id));
    assert.ok(Math.abs((a % 6) - (b % 6)) > 1 || Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) > 1);
    const mates = matesOf(seats, 6, true).map((p) => [...p].sort().join());
    last.forEach((p) => assert.ok(!mates.includes(p.join())));
  }
});

test('자리: 지킬 수 없는 조건은 개수로 알려 준다', () => {
  assert.equal(seatPlan({ ids: ['a', 'b'], cols: 2, apart: [['a', 'b']] }).misses, 1);
  assert.deepEqual(seatPlan({ ids: [], cols: 4 }).seats, [null, null, null, null]);
});

test('자리: 지키지 못한 조건마다 무엇이 걸렸는지 알려 준다', () => {
  const both = { ids, cols: 6, fixed: { 0: 's1', 1: 's2' }, apart: [['s1', 's2']] };
  assert.deepEqual(explainPlan(both, seatPlan(both).broken).map((b) => [b.kind, b.ids, b.cause]), [['apart', ['s1', 's2'], 'pinned']]);
  const busy = { ids: ids.slice(0, 12), cols: 4, apart: ids.slice(1, 12).map((x) => ['s0', x]) };
  const why = explainPlan(busy, seatPlan(busy).broken);
  assert.ok(why.length > 0 && why.every((b) => b.cause === 'apart' && b.who[0] === 's0' && b.many === 11));
  const full = { ids, cols: 6, front: ids.slice(0, 6), fixed: Object.fromEntries(ids.slice(6, 12).map((id, s) => [s, id])) };
  assert.ok(explainPlan(full, seatPlan(full).broken).every((b) => b.kind === 'front' && b.cause === 'fixed'));
  assert.equal(explainPlan({ ids: ['a', 'b'], cols: 2, apart: [['a', 'b']] }, seatPlan({ ids: ['a', 'b'], cols: 2, apart: [['a', 'b']] }).broken)[0].cause, 'room');
});

test('짝꿍: 홀수 칸이면 끝자리는 짝이 없다', () => {
  assert.equal(deskMate(4, 5), -1);
  assert.equal(deskMate(6, 5), 5);
  assert.equal(deskMate(5, 5), 6);
});

test('모둠: 인원 차이는 한 명 이하이고 떨어뜨릴 친구는 갈라진다', () => {
  for (let k = 0; k < 20; k++) {
    const { teams, misses } = makeTeams(ids, 6, [['s1', 's2'], ['s2', 's3']]);
    const sizes = teams.map((t) => t.length);
    assert.equal(teams.flat().length, 25);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
    assert.equal(misses, 0);
    assert.ok(!teams.some((t) => t.includes('s1') && t.includes('s2')));
  }
});

test('사다리: 도착이 겹치지 않고 가로줄이 이어 붙지 않는다', () => {
  for (let n = 2; n <= 12; n++) {
    const rungs = makeLadder(n);
    rungs.forEach((row) => row.forEach((on, c) => assert.ok(!(on && row[c + 1]))));
    const ends = Array.from({ length: n }, (_, i) => traceLadder(rungs, i).end);
    assert.equal(new Set(ends).size, n);
  }
});

test('개표: 기권을 빼고 세며 동점은 결선으로 넘긴다', () => {
  assert.deepEqual(countVotes([0, 1, 1, -1, 2], 3).winners, [1]);
  assert.deepEqual(countVotes([0, 0, 1, 1, 2], 3), { counts: [2, 2, 1], order: [0, 1, 2], winners: [], tie: [0, 1] });
  assert.deepEqual(countVotes([0, 0, 0, 1, 2], 3, 2), { counts: [3, 1, 1], order: [0, 1, 2], winners: [0], tie: [1, 2] });
  assert.deepEqual(countVotes([-1, -1], 2).winners, []);
  assert.deepEqual(countVotes([0, 0], 3, 2).winners, [0]);
});

test('시계 표시', () => assert.equal(clock(125), '2:05'));

test('인원수만 정하기: 1번부터 정한 수까지, 직접 적은 수는 범위 안으로', () => {
  assert.deepEqual(numbered(3).map((s) => s.name), ['1번', '2번', '3번']);
  assert.equal(numbered(99).length, 60);
  assert.equal(clampCount('28', 2, 60, 24), 28);
  assert.equal(clampCount('99', 2, 60, 24), 60);
  assert.equal(clampCount('0', 2, 60, 24), 2);
  assert.equal(clampCount('', 2, 60, 24), 24);
  assert.equal(clampCount('31명', 2, 60, 24), 31);
});

test('자리 맞추기: 치운 책상은 건너뛰고 빠진 학생은 비운다', () => {
  assert.deepEqual(arrangeSeats({ saved: ['a', null, 'x', 'b'], ids: ['a', 'b', 'c'], cols: 2, closed: [1] }), ['a', null, 'c', 'b']);
  assert.deepEqual(arrangeSeats({ saved: [], ids: ['a', 'b', 'c'], cols: 2, closed: [0, 1] }), [null, null, 'a', 'b', 'c', null]);
  assert.equal(arrangeSeats({ saved: [], ids: ['a'], cols: 3, rows: 3 }).length, 9);
  assert.deepEqual(arrangeSeats({ saved: ['a', 'a'], ids: ['a'], cols: 2 }), ['a', null]);
});

test('자리: 앉아 있던 책상 안에서만 섞는다', () => {
  const slots = [1, 2, 7, 8, 9, 15];
  for (let k = 0; k < 20; k++) {
    const { seats, misses } = seatPlan({ ids: ids.slice(0, 6), cols: 6, size: 18, slots, fixed: { 8: 's0' }, front: ['s3'] });
    assert.equal(misses, 0);
    assert.equal(seats.length, 18);
    assert.equal(seats[8], 's0');
    assert.ok(seats.indexOf('s3') < 6);
    assert.deepEqual(seats.flatMap((id, s) => (id ? [s] : [])), slots);
  }
});

test('모둠 채우기: 손으로 넣은 친구는 두고 적은 모둠부터 채운다', () => {
  for (let k = 0; k < 20; k++) {
    const t = fillTeams([['a', 'b'], ['c'], []], ['d', 'e', 'f'], [['d', 'c']]);
    assert.deepEqual(t.map((x) => x.length), [2, 2, 2]);
    assert.deepEqual(t[0], ['a', 'b']);
    assert.equal(t[1][0], 'c');
  }
});

test('돌림판: 별표로 칸 너비를 정하고 합은 360도', () => {
  const w = wheelItems('사탕*3\n\n 꽝 \n3 * 5 문제');
  assert.deepEqual(w.map((x) => [x.text, x.weight]), [['사탕', 3], ['꽝', 1], ['3 * 5 문제', 1]]);
  assert.equal(w[0].to, 216);
  assert.equal(Math.round(w[2].to), 360);
});

test('사다리 긋기: 이어 붙는 옆 줄은 지운다', () => {
  assert.deepEqual(toggleRung([[true, false, true]], 0, 1), [[false, true, false]]);
  assert.deepEqual(toggleRung([[false, true, false]], 0, 1), [[false, false, false]]);
});
