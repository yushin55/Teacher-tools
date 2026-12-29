import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanEntry, dateOffset, entryStatus, journalText, journalView, mergeJournal, readJournal, studentHistory } from '../src/kit/counseling.js';
import { applyTextFix, assembleEvidence, compareSentences, RECORD_SAMPLE, reviewText } from '../src/kit/recordReviewRules.js';

const entry = {
  id: 'note-1', updated: 1, student: 'S-07', date: '2026-12-01', followUp: '2026-12-10',
  topic: '학교 적응', observation: '쉬는 시간에 교실에 머물렀다.', perspective: '', plan: '', done: false,
};

test('journal backup round-trips, skips duplicate records and rejects malformed dates and codes', () => {
  assert.deepEqual(readJournal(journalText([entry])), [entry]);
  assert.deepEqual(mergeJournal([entry], [{ ...entry, updated: 2 }, { ...entry, id: 'note-2' }]), [entry, { ...entry, id: 'note-2' }]);
  assert.throws(() => readJournal(journalText([entry, entry])));
  assert.throws(() => cleanEntry({ ...entry, date: '2026-11-31' }));
  assert.throws(() => cleanEntry({ ...entry, student: 'S 07' }));
  assert.throws(() => cleanEntry({ ...entry, followUp: '2026-11-30' }));
  assert.equal(entryStatus(entry, '2026-12-09'), 'upcoming');
  assert.equal(entryStatus(entry, '2026-12-10'), 'due');
  assert.equal(entryStatus(entry, '2026-12-11'), 'overdue');
  assert.equal(entryStatus({ ...entry, done: true }, '2026-12-11'), 'done');
});

test('follow-up dates and student continuity preserve outcomes when backed up', () => {
  const done = { ...entry, id: 'done-1', date: '2026-12-03', studentAction: '친구에게 먼저 질문한다.', done: true, outcome: '먼저 질문한 일이 두 번 있었다.', reviewedOn: '2026-12-12' };
  assert.deepEqual(readJournal(journalText([entry, done])), [entry, done]);
  assert.deepEqual(studentHistory([entry, done], 's-07').map(({ id }) => id), ['done-1', 'note-1']);
  assert.equal(journalView([entry, done], '2026-12-10', 'attention', '').matches.length, 1);
  assert.equal(journalView([entry, done], '2026-12-12', 'done', '두 번').matches[0].entry.id, 'done-1');
  assert.equal(dateOffset('2026-12-29', 7), '2027-01-05');
});

test('record checks report UTF-8 bytes and exact ranges so the source can be selected', () => {
  assert.equal(reviewText('한글 A\n😀').bytes, 13);
  const original = reviewText(RECORD_SAMPLE.original);
  assert(original.flags.some((flag) => flag.kind === 'claim'));
  assert(original.flags.some((flag) => flag.kind === 'repeat'));
  assert.deepEqual(reviewText(RECORD_SAMPLE.revised).flags, []);
  const text = '조별 연락 주소 sample@example.test는 확인이 필요함.';
  const found = reviewText(text).flags[0];
  assert.equal(found.kind, 'privacy');
  assert.equal(text.slice(found.start, found.end), 'sample@example.test');
});

test('record fixes preserve the first instance and diff marks repeated lines individually', () => {
  const phrase = '모둠 실험에서 측정한 값을 계산해 표로 정리함.';
  const raw = `${phrase}  ${phrase}`;
  const flags = reviewText(raw).flags;
  const repeat = flags.find(({ kind }) => kind === 'repeat');
  assert.equal(applyTextFix(raw, repeat), phrase);
  assert.equal(applyTextFix(phrase, repeat), phrase);
  assert.equal(applyTextFix(raw, flags.find(({ kind }) => kind === 'spacing')), `${phrase} ${phrase}`);
  assert.deepEqual(compareSentences(raw, phrase).before.map(({ changed }) => changed), [false, true]);
  assert.equal(assembleEvidence({ context: '모둠에서', action: '표를 정리함', result: '차이를 비교함.' }), '모둠에서 표를 정리함. 차이를 비교함.');
  assert.equal(assembleEvidence({ context: '모둠에서', action: '', result: '차이를 비교함.' }), '');
});
