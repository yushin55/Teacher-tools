import test from 'node:test';
import assert from 'node:assert/strict';
import { adaptStrategy, books, fromPage, supportsBook } from '../src/lessons/strategy.js';
import { quizFromPages } from '../src/lessons/bookQuiz.js';

test('press groups consecutive sentences into passages of three or four', () => {
  const id = 'studio-press';
  assert.equal(fromPage(id, '비가 내렸다. 우산을 폈다. 그 뒤에 해가 떴다.'), '비가 내렸다.\n우산을 폈다.\n그 뒤에 해가 떴다.');
  const long = Array.from({ length: 9 }, (_, i) => `문장 번호 ${i}이다.`).join(' ');
  assert.deepEqual(fromPage(id, long).split('\n\n').map((s) => s.split('\n').length), [4, 4]);
  assert.equal(fromPage(id, '한 문장뿐이다.'), '');
});

test('orbit keeps distinct proper fractions with small denominators', () => {
  assert.equal(fromPage('studio-orbit', '4분의 1과 2/3, 7/6, 2/3, 1/20'), '1/4\n2/3');
});

test('forge finds three-number expressions only', () => {
  assert.equal(fromPage('studio-forge', '6 + 3 × 7 = 27, 12÷4-2 그리고 1+2+3, 2 + 3 × 4 − 1, 5 + 7'), '6 + 3 × 7\n12 ÷ 4 − 2');
  assert.equal(fromPage('studio-forge', '① 8 + 4 × 6\n② 20 − 12 ÷ 3\n9 × 2 + 5.'), '8 + 4 × 6\n20 − 12 ÷ 3\n9 × 2 + 5');
});

test('groups are read from lists and sentences without repeating items', () => {
  const text = '포유류: 개, 고래, 소\n조류에는 참새, 까치, 고양이가 있다.\n어류에는 붕어, 상어, 개가 있다.';
  assert.equal(fromPage('studio-drawer', text), '포유류: 개, 고래, 소\n조류: 참새, 까치, 고양이');
  assert.equal(fromPage('studio-case', text), '');
});

test('classroom HTML receives escaped rounds for supported games only', () => {
  const html = '<script>const stories = [];\nenter();\n</script>';
  const book = { rounds: [['첫째', '</script><b>', '셋째']] };
  const lesson = adaptStrategy(html, 'studio-press', book);
  assert.notEqual(lesson, html);
  assert.equal(lesson.split('</script>').length, 2);
  assert.equal(adaptStrategy(html, 'studio-coast', book), html);
  assert.equal(adaptStrategy(html, 'studio-press', null), html);
  assert.ok(!supportsBook('studio-toString') && Object.keys(books).every((key) => supportsBook('studio-' + key)));
});

test('PDF review questions use only selected pages and attach to each studio game', () => {
  const pages = [
    { page: 4, text: '물질의 상태는 온도에 따라 달라진다. 물을 가열하면 액체가 수증기로 변한다.' },
    { page: 5, text: '냉각 과정에서는 입자의 운동이 느려진다. 액화로 물방울이 생기고 응고하면 얼음이 된다.' },
  ];
  const quiz = quizFromPages(pages);
  assert.match(quiz, /PDF 쪽: 4\n문제: .*□.*\n정답:/);
  assert.match(quiz, /PDF 쪽: 5\n문제: .*□.*\n정답:/);
  for (const row of quiz.split('\n\n')) {
    const [page, prompt, answer] = row.split('\n').map((line) => line.split(': ')[1]);
    assert.ok(pages.find((sheet) => sheet.page === Number(page)).text.includes(prompt.replace('□', answer)));
  }
  const html = '<script>let bookReview = [];\nenter();\n</script>';
  const book = { quiz: true, rounds: [{ page: 4, prompt: '</script> □', options: ['answer'], answer: 0 }] };
  assert.match(adaptStrategy(html, 'studio-timeline', book), /bookReview = \[/);
  assert.equal(adaptStrategy(html, 'studio-signal', book).split('</script>').length, 2);
  assert.equal(adaptStrategy(html, 'whose-side', book), html);
});
