import test from 'node:test';
import assert from 'node:assert/strict';
import { filterPosts, lessonAt, linkLabel, playerOf, splitLinks } from '../src/aiclass/media.js';

test('영상 주소: 유튜브의 여러 모양을 모두 같은 재생 주소로 바꾼다', () => {
  const src = 'https://www.youtube-nocookie.com/embed/abcdefghi-_?rel=0';
  for (const url of ['https://www.youtube.com/watch?v=abcdefghi-_&list=x', 'https://youtu.be/abcdefghi-_?si=zz', 'https://m.youtube.com/shorts/abcdefghi-_',
    'https://youtube.com/live/abcdefghi-_', 'https://www.youtube.com/embed/abcdefghi-_']) assert.equal(playerOf(url).src, src, url);
  assert.equal(playerOf('https://youtu.be/abcdefghi-_?t=1m30s').src, src + '&start=90');
  assert.equal(playerOf('https://youtu.be/abcdefghi-_?t=75').src, src + '&start=75');
});

test('영상 주소: 비메오, 구글 드라이브, 영상 파일', () => {
  assert.equal(playerOf('https://vimeo.com/123456').src, 'https://player.vimeo.com/video/123456');
  assert.equal(playerOf('https://vimeo.com/123456/ab12cd').src, 'https://player.vimeo.com/video/123456?h=ab12cd');
  assert.equal(playerOf('https://drive.google.com/file/d/1A-b_C/view?usp=sharing').src, 'https://drive.google.com/file/d/1A-b_C/preview');
  assert.deepEqual(playerOf('https://example.org/a.mp4'), { type: 'video', src: 'https://example.org/a.mp4' });
  assert.deepEqual(playerOf('/samples/a.mp4'), { type: 'video', src: '/samples/a.mp4' });
});

test('영상 주소: 모르는 주소와 위험한 주소는 재생하지 않는다', () => {
  for (const url of ['', 'https://example.org/lecture', 'https://youtube.com/watch?v=short', 'https://youtube.com/@channel', 'https://youtube.com.evil.example/watch?v=abcdefghi-_',
    'javascript:alert(1)//a.mp4', '//evil.example/a.mp4', 'https://youtu.be/"onload=a']) assert.equal(playerOf(url), null, url);
});

test('여러 강의: 주소의 번호로 강의와 앞뒤 강의를 찾는다', () => {
  const post = { id: 'a', lessons: [{ title: '하나' }, { title: '둘' }, { title: '셋' }] };
  const at = (no) => { const { now, prev, next } = lessonAt(post, no); return [now, prev, next].map((x) => x?.name); };
  assert.deepEqual(at(undefined), ['1강 하나', undefined, '2강 둘']);
  assert.deepEqual(at('2'), ['2강 둘', '1강 하나', '3강 셋']);
  assert.deepEqual(at('3'), ['3강 셋', '2강 둘', undefined]);
  for (const no of ['0', '4', '-1', 'x', '1.5']) assert.equal(at(no)[0], '1강 하나', no);
  assert.deepEqual(lessonAt(post).list.map((x) => x.to), ['/ai/a', '/ai/a/2', '/ai/a/3']);
  assert.equal(lessonAt({ id: 'a', lessons: [] }), null);
  assert.equal(lessonAt({ id: 'a' }), null);
});

test('자료 링크 이름과 본문 속 주소', () => {
  assert.equal(linkLabel('/samples/a.pdf'), 'PDF 열기');
  assert.equal(linkLabel('https://www.notion.so/abc'), '자료 열기 (notion.so)');
  assert.deepEqual(splitLinks('자료는 https://a.kr/b?c=1. 끝'), ['자료는 ', 'https://a.kr/b?c=1', '. 끝']);
  assert.deepEqual(splitLinks('(https://a.kr/b)'), ['(', 'https://a.kr/b', ')']);
});

test('찾기: 종류와 여러 낱말을 함께 거른다', () => {
  const posts = [{ kind: 'video', title: '구구단 게임', desc: '첫걸음', body: '', tool: 'Claude', author: '김쌤' }, { kind: 'doc', title: '지도안', desc: '45분', body: '점검표', tool: '', author: '이쌤' },
    { kind: 'video', title: '심화', desc: '', body: '', tool: '', author: '박쌤', lessons: [{ title: '계획부터 받기', desc: '', body: 'Plan 모드' }] }];
  const titles = (o) => filterPosts(posts, { kind: '', query: '', ...o }).map((p) => p.title);
  assert.deepEqual(titles({}), ['구구단 게임', '지도안', '심화']);
  assert.deepEqual(titles({ kind: 'doc' }), ['지도안']);
  assert.deepEqual(titles({ query: 'claude 게임' }), ['구구단 게임']);
  assert.deepEqual(titles({ query: '점검표', kind: 'video' }), []);
  assert.deepEqual(titles({ query: 'plan 계획' }), ['심화']); // 강의마다 적은 글에서도 찾는다
});
