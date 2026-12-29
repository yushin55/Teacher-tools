import { useEffect, useRef, useState } from 'react';

// 실시간 대결에서 결과를 가운데에 띄우는 팝업. 교실 화면의 판정(board.html 의 outcome)과 같은 말, 같은 표시를 씁니다.
//   학생 기기: 내 답의 ○ △ ✕ 와 얻은 점수. 진행 화면: 정답과 이번 라운드에 점수를 얻은 참가자
export const WORDS = { right: '정답!', partial: '아쉬워요', wrong: '오답' };
const MARKS = { right: 'M50 8C24 8 8 27 8 51s18 41 42 41 42-18 42-42S75 8 47 9', partial: 'M50 10 92 86H8L50 10', wrong: 'M13 13 87 87M87 13 13 87' };
const NEUTRAL = ['coast', 'booth']; // 맞고 틀림이 없는 게임
const PARTIAL = ['press', 'council', 'drawer', 'words', 'forge', 'robot']; // 일부만 맞아도 점수가 있는 게임

export function verdictOf(game, gain) {
  if (NEUTRAL.includes(game)) return null;
  if (gain <= 0) return game === 'market' && gain === 0 ? 'partial' : 'wrong';
  return PARTIAL.includes(game) && gain < 10 ? 'partial' : 'right';
}
// 풀이만으로는 무엇이 정답인지 바로 알기 어려운 게임. 나머지는 풀이(feedback)가 정답을 그대로 말해 줍니다
const NAME = {
  vault: (o) => o[0], relay: (o) => o, riddle: (o) => o, market: (o) => String(o).split(' · ')[0],
  case: (o, i) => `${'ABCD'[i]}. ${o}`, marble: (o, i) => `${'ABCD'[i]}. ${o}`, orbit: (_, i) => `항로 ${'ABC'[i]}`,
};
function answerOf(game, { options = [], solution, correct }) {
  const picks = solution ?? (correct == null ? [] : [correct]);
  return NAME[game] ? picks.map((i) => NAME[game](options[i], i)).join(', ') : '';
}
const signed = (gain) => `${gain > 0 ? '+' : ''}${gain}점`;

export default function Verdict({ state, player, host, busy, onNext }) {
  const [open, setOpen] = useState(true);
  const main = useRef(null);
  useEffect(() => { if (open) main.current?.focus({ preventScroll: true }); }, [open]);
  const { game, players } = state;
  const verdict = host ? null : player?.submitted ? verdictOf(state.quiz ? 'quiz' : game, player.gain) : null;
  const scored = players.filter((p) => p.submitted && p.gain > 0);
  const answer = state.quiz || verdict === 'right' ? '' : answerOf(game, state.problem ?? {});
  const nextLabel = state.index === state.total ? '최종 결과' : '다음 라운드';

  if (!open) return <button type="button" className="ar-pop__back" onClick={() => setOpen(true)}>결과 다시 보기</button>;
  return (
    <div className={`ar-pop is-${verdict || 'none'}`} role="dialog" aria-label="결과">
      <div className="ar-pop__box">
        {verdict
          ? <div className="ar-pop__head">
              <svg viewBox="0 0 100 100" aria-hidden="true"><path d={MARKS[verdict]} pathLength="100" /></svg>
              <strong>{WORDS[verdict]}</strong>
            </div>
          : <strong className="ar-pop__title">{host ? '결과 공개' : player?.submitted ? '결과가 나왔어요' : '제출하지 못했어요'}</strong>}
        {!host && player?.submitted && <b className="ar-pop__gain">{signed(player.gain)}</b>}
        {!host && player?.submitted && <p>내 선택은 {player.choice}</p>}
        {answer && <p className="ar-pop__key">정답은 <b>{answer}</b></p>}
        <p className="ar-pop__answer">{state.feedback}</p>
        {host && <div className="ar-pop__who">
          <p>{scored.length ? `이번 라운드에 점수를 얻은 ${state.mode === 'team' ? '모둠' : '사람'} ${scored.length} / ${players.length}` : '이번 라운드에는 점수를 얻은 참가자가 없어요'}</p>
          {scored.length > 0 && <ul>{scored.map((p) => <li key={p.name}>{p.name} <b>{signed(p.gain)}</b></li>)}</ul>}
        </div>}
        <div className="ar-pop__go">
          <button type="button" ref={host ? undefined : main} onClick={() => setOpen(false)}>{host ? '게임판 보기' : '문제 다시 보기'}</button>
          {host && <button type="button" ref={main} className="ar-go" disabled={busy} onClick={onNext}>{nextLabel}</button>}
        </div>
      </div>
    </div>
  );
}
