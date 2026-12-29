import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RUNNER_COLORS } from './classroomFrame';
import './screenScore.css';

// 교실 화면 위에 겹쳐 띄우는 것들: 오른쪽 위 타이머, 맨 아래 달리기 순위, 최종 순위.
// 정답·오답과 정답자 고르기는 게임판이 직접 가운데에 띄웁니다(board.html 의 outcome).
// 색은 게임판과 같은 값을 palette.css 에서 가져옵니다(data-game).
// 게임(iframe)이 보내는 신호로 라운드를 따라갑니다.
//   start  : 새 판 시작 → 점수·라운드 초기화 (모두 출발선에)
//   score  : 게임판의 진행 글자("2 / 9 라운드 · 10점") → 전체 라운드 수로 결승선까지 거리 계산
//   result : 정답 제출 → 타이머를 멈춤
//   pick   : 판정 팝업에서 고른 정답자
//   next   : 다음 문제 → 고른 정답자에게 점수 반영, 주자가 앞으로 달려 나감
//   finish : 게임 끝 → 마지막 달리기를 보여 준 뒤 최종 순위
const pad = (n) => String(n).padStart(2, '0');
const clock = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const zero = (players) => Object.fromEntries(players.map((p) => [p, 0]));
const RUNNER_W = 32; // 트랙 주자 폭(px). screenScore.css 의 .ss-runner 와 같게
const TIE = RUNNER_W * 0.2; // 동점자끼리 비켜 서는 거리

// 8×9 도트 주자. C 몸 색, W 눈. 다리는 두 동작(a, b)을 번갈아 보여 줍니다.
const BODY = ['..CCCC..', '.CCCCCC.', '.CWCCWC.', '.CCCCCC.', '..CCCC..', '.CCCCCC.', 'C.CCCC.C'];
const LEGS = { a: ['.CC..CC.', 'CC....CC'], b: ['..CCCC..', '..C..C..'] };
const pixels = (rows, top, color) => rows.flatMap((row, y) => [...row].map((ch, x) => ch === '.' ? null :
  <rect key={`${x}-${y}`} x={x} y={y + top} width="1.02" height="1.02" fill={ch === 'W' ? '#fff' : color} />));

// 우는 얼굴: 질끈 감은 눈(K), 처진 입, 눈 밑 눈물 줄기(T)에 눈물방울(ss-tear)이 뚝뚝 떨어집니다
const CRY = ['..CCCC..', '.CCCCCC.', '.KKCCKK.', '.CTCCTC.', '.CTKKTC.', '.CKCCKC.', 'C.CCCC.C'];
const pixelsCry = (rows, color) => rows.flatMap((row, y) => [...row].map((ch, x) => ch === '.' ? null :
  <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={ch === 'K' ? '#1b1d22' : ch === 'T' ? '#9be2ff' : color} />));

export function Runner({ color, className = '', cry = false }) {
  return (
    <svg className={'ss-runner ' + className} viewBox="0 0 8 9" shapeRendering="crispEdges" aria-hidden="true">
      {cry ? pixelsCry(CRY, color) : pixels(BODY, 0, color)}
      {cry && [2, 5].map((x, i) => <rect key={x} className="ss-tear" style={{ animationDelay: `${i * .45}s` }} x={x + .1} y="5" width=".8" height="1" fill="#9be2ff" />)}
      <g className="ss-legs-a">{pixels(LEGS.a, 7, color)}</g>
      <g className="ss-legs-b">{pixels(LEGS.b, 7, color)}</g>
    </svg>
  );
}

// 1등 주자 머리 위에 씌우는 도트 왕관 (주자와 같은 도트 크기)
const CROWN = ['Y.YY.Y', 'YYYYYY', 'YRYYBY'];
export function Crown() {
  const fill = { Y: '#f3c14b', R: '#e2705a', B: '#5fa8e6' };
  return (
    <svg className="ss-crown" viewBox="0 0 6 3" shapeRendering="crispEdges" aria-hidden="true">
      {CROWN.flatMap((row, y) => [...row].map((ch, x) => ch === '.' ? null :
        <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={fill[ch]} />))}
    </svg>
  );
}

export default function ScreenScore({ setup, frame, host, game }) {
  const { who = 'none', players: list = [], points = 10, seconds = 0 } = setup;
  const players = who === 'none' ? [] : list;
  const scoring = players.length > 0;
  const color = (p) => RUNNER_COLORS[players.indexOf(p) % RUNNER_COLORS.length];
  const [totals, setTotals] = useState(() => zero(players));
  const [moved, setMoved] = useState({ round: 0, who: [] }); // 방금 달려 나간 주자
  const winners = useRef([]); // 이번 문제의 정답자
  const [totalRounds, setTotalRounds] = useState(0);
  const [phase, setPhase] = useState('play'); // intro(도입 화면) | play | opening(금고를 여는 중) | result | done
  const [ranking, setRanking] = useState(false);
  const [left, setLeft] = useState(seconds);
  const [paused, setPaused] = useState(false);

  const commit = (r) => {
    const won = winners.current;
    if (won.length) {
      setTotals((t) => ({ ...t, ...Object.fromEntries(won.map((p) => [p, (t[p] ?? 0) + points])) }));
      setMoved({ round: r, who: won });
    }
    winners.current = [];
  };

  useEffect(() => {
    let r = 1; // 신호 처리 안에서 쓰는 라운드 번호
    function onMessage(e) {
      if (!frame.current || e.source !== frame.current.contentWindow || !e.data?.ssam) return;
      const { ssam: type, text = '', who: picked = [] } = e.data;
      if (type === 'score') {
        const m = /(\d+)\s*\/\s*(\d+)/.exec(text);
        if (m) setTotalRounds(Number(m[2]));
      } else if (type === 'intro') {
        setPhase('intro'); // 임무 쪽지를 읽는 동안에는 시간을 재지 않습니다
      } else if (type === 'start') {
        r = 1;
        setTotals(zero(players)); setMoved({ round: 0, who: [] }); winners.current = []; setPhase('play');
        setRanking(false); setLeft(seconds); setPaused(false);
      } else if (type === 'opening') {
        setPhase('opening'); // 타이머를 멈추고, 게임판과 함께 어둡게
      } else if (type === 'result') {
        setPhase('result');
      } else if (type === 'pick') {
        winners.current = players.filter((p) => picked.includes(p));
      } else if (type === 'next') {
        commit(r); r += 1; setPhase('play'); setLeft(seconds); setPaused(false);
      } else if (type === 'finish') {
        commit(r); setPhase('done');
        if (scoring) setTimeout(() => setRanking(true), 1600); // 마지막 달리기를 보고 나서 순위
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
    // 참여자·점수·시간은 이 화면에서 바뀌지 않습니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frame]);

  const ticking = seconds > 0 && phase === 'play' && !paused && left > 0;
  useEffect(() => {
    if (!ticking) return undefined;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [ticking]);

  // 마지막 10초는 게임판도 함께 조여 옵니다(board.html 의 hurry). 0이면 종소리, null 이면 멈춤
  const beat = seconds > 0 && phase === 'play' && !paused && left <= 10 ? left : null;
  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ ssam: 'time', left: beat }, '*');
  }, [beat, frame]);

  if (!host) return null;

  const scoreOf = (p) => totals[p] ?? 0;
  const ranked = [...players].sort((a, b) => scoreOf(b) - scoreOf(a));
  const rankOf = (p) => 1 + players.filter((q) => scoreOf(q) > scoreOf(p)).length;
  const best = Math.max(0, ...players.map(scoreOf));
  // 시상대에 오를 위 세 자리 (점수가 있어야 오릅니다)와 그 아래 나머지
  const top = ranked.slice(0, 3).filter((p) => scoreOf(p) > 0), rest = ranked.filter((p) => !top.includes(p));
  // 결승선 = 모든 문제를 맞힌 점수. 라운드 수를 모르면 선두가 끝까지 가지 않도록 넉넉히 잡습니다.
  const goal = totalRounds ? totalRounds * points : Math.max(points * 8, best * 1.25);
  // 한 줄 트랙. 같은 점수끼리 한 무리로 겹치고, 출발선(0점)은 완전히 겹칩니다.
  // 점수를 얻은 동점자는 주자 폭의 0.2만큼씩 비켜 서서 동점인 것이 보입니다.
  const groups = new Map();
  players.forEach((p) => groups.set(scoreOf(p), [...(groups.get(scoreOf(p)) ?? []), p]));
  const scored = [...groups].filter(([score]) => score > 0).sort((a, b) => a[0] - b[0]);
  const timeUp = seconds > 0 && left === 0 && phase === 'play';
  const hurry = seconds > 0 && phase === 'play' && left > 0 && left <= 10;

  return createPortal(<div className="ss" data-game={game}>
    {seconds > 0 && phase !== 'done' && phase !== 'intro' && (
      <div className={'ss-timer' + (timeUp ? ' is-up' : hurry ? ' is-hurry' : '') + (phase === 'opening' ? ' is-dim' : '')} role="timer" aria-label="남은 시간">
        <b aria-live={timeUp ? 'assertive' : 'off'}>{timeUp ? '시간 끝' : clock(left)}</b>
        <div className="ss-timer__btns">
          <button type="button" disabled={phase !== 'play' || timeUp} onClick={() => setPaused(!paused)}>{paused ? '계속' : '멈춤'}</button>
          <button type="button" disabled={phase !== 'play'} onClick={() => setLeft((s) => s + 30)}>+30초</button>
          <button type="button" onClick={() => { setLeft(seconds); setPaused(false); }}>다시 재기</button>
        </div>
      </div>
    )}

    {scoring && phase !== 'intro' && (
      <div className={'ss-track' + (phase === 'opening' ? ' is-dim' : '')} aria-label="달리기 순위">
        <span className="ss-track__start">출발</span>
        <span className="ss-track__flag" aria-hidden="true" />
        <ol className="sr-only">{ranked.map((p) => <li key={p}>{rankOf(p)}위 {p} {scoreOf(p)}점</li>)}</ol>
        {players.map((p) => {
          const group = groups.get(scoreOf(p));
          const k = group.indexOf(p);
          const running = moved.who.includes(p);
          return (
            <div key={p} className={'ss-lane' + (running ? ' is-running' : '')} aria-hidden="true"
              style={{ '--p': Math.min(1, scoreOf(p) / goal), '--shift': `${scoreOf(p) > 0 ? k * TIE : 0}px`, zIndex: 1 + k + (scoreOf(p) === best ? 100 : 0) }}>
              <Runner key={running ? `run-${moved.round}` : 'idle'} color={color(p)} className={running ? 'is-running' : ''} />
            </div>
          );
        })}
        {scored.map(([score, group]) => {
          // 동점자는 한 줄에 묶고, 셋부터는 "외 n"으로 줄입니다
          const names = group.length > 2 ? `${group[0]} 외 ${group.length - 1}` : group.join(', ');
          return (
            <span key={score} className={'ss-tag' + (score === best ? ' is-lead' : '')} aria-hidden="true"
              style={{ '--p': Math.min(1, score / goal), '--shift': `${((group.length - 1) * TIE) / 2}px` }}>
              {names} <b>{score}</b>
            </span>
          );
        })}
      </div>
    )}

    {ranking && (
      <div className="ss-ranking" role="dialog" aria-label="최종 순위">
        <div className="ss-ranking__box">
          <h2>{best > 0 ? `${ranked.filter((p) => rankOf(p) === 1).join(', ')} 1등` : '아직 점수가 없어요'}</h2>
          <ol className="sr-only">{ranked.map((p) => <li key={p}>{rankOf(p)}위 {p} {scoreOf(p)}점</li>)}</ol>
          {/* 시상대: 왼쪽부터 2등, 1등, 3등. 점수가 있는 위 세 자리만 올라가고, 나머지는 아래에서 웁니다 */}
          <div className="ss-podium" aria-hidden="true">
            {[1, 0, 2].map((k) => {
              const p = top[k];
              if (!p) return <div key={k} className={`ss-step ss-step--${k + 1} is-empty`}><div className="ss-step__block"><span className="ss-step__num">{k + 1}</span></div></div>;
              const rank = rankOf(p);
              return (
                <div key={k} className={`ss-step ss-step--${k + 1}${rank === 1 ? ' is-winner' : ''}`}>
                  <div className="ss-step__hop">
                    {rank === 1 && <Crown />}
                    <Runner color={color(p)} />
                  </div>
                  <div className="ss-step__block">
                    <span className="ss-step__num">{rank}</span>
                    <span className="ss-name">{p}</span>
                    <b>{scoreOf(p)}점</b>
                  </div>
                </div>
              );
            })}
          </div>
          {rest.length > 0 && (
            <ul className="ss-losers" aria-hidden="true">
              {rest.map((p) => (
                <li key={p}>
                  <Runner color={color(p)} cry />
                  <span className="ss-name">{p}</span>
                  <small>{rankOf(p)}위, {scoreOf(p)}점</small>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="ss-next" onClick={() => setRanking(false)}>수업 정리 보기</button>
        </div>
      </div>
    )}
  </div>, host);
}
