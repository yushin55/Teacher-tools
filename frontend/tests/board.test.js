import test from 'node:test';
import assert from 'node:assert/strict';
import { arrangeBoard, categoriesOf, CATEGORIES, GROUPS, retitle } from '../src/board/board.js';

test('하위 분류: 모든 카테고리는 큰 분류 하나에 속한다', () => {
  for (const c of Object.values(CATEGORIES)) assert.ok(GROUPS[c.group]);
  assert.deepEqual(categoriesOf('all'), ['free', 'promo', 'review']);
  assert.deepEqual(categoriesOf('teachers'), ['game', 'help']);
});

test('홍보글 제목: 고르면 [홍보글]이 붙고, 바꾸면 떨어지며, 지운 것은 다시 붙이지 않는다', () => {
  assert.equal(retitle('', '', 'promo'), '[홍보글] ');
  assert.equal(retitle('방탈출 게임', 'free', 'promo'), '[홍보글] 방탈출 게임');
  assert.equal(retitle('[홍보글] 방탈출 게임', 'promo', 'free'), '방탈출 게임');
  assert.equal(retitle('[홍보글] 방탈출 게임', 'promo', 'promo'), '[홍보글] 방탈출 게임');
  assert.equal(retitle('내가 쓴 제목', 'promo', 'review'), '내가 쓴 제목');
  assert.equal(retitle('소통 제목', 'free', 'review'), '소통 제목');
});

test('목록: 하위 분류로 거르되 공지는 늘 위에 남는다', () => {
  const posts = [
    { id: 'n', category: 'notice', pinned: true, title: '공지', body: '' },
    { id: 'a', category: 'free', title: '소통', body: '' },
    { id: 'b', category: 'promo', title: '[홍보글] 게임', body: '' },
  ];
  const { notices, rest } = arrangeBoard(posts, { group: 'all', category: 'promo', query: '' });
  assert.deepEqual(notices.map((p) => p.id), ['n']);
  assert.deepEqual(rest.map((p) => p.id), ['b']);
});
