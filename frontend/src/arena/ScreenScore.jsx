import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './screenScore.css';

// 교실 화면 위에 겹쳐 띄우는 것들: 오른쪽 위 타이머, 맨 아래 달리기 순위, 정답 공개 팝업, 최종 순위.
// 게임(iframe)이 보내는 신호로 라운드를 따라갑니다.
//   start  : 새 판 시작 → 점수·라운드 초기화 (모두 출발선에)
//   score  : 게임판의 진행 글자("2 / 9 라운드 · 10점") → 전체 라운드 수로 결승선까지 거리 계산
//   result : 정답 제출 → 정답/오답 팝업, 정답자 선택
//   next   : 다음 문제 → 고른 정답자에게 점수 반영, 주자가 앞으로 달려 나감
//   finish : 게임 끝 → 최종 순위. podium 이 있으면 팝업이 아니라 게임의 마지막 화면 위에 단상을 바로 그림
// 팝업의 '다음 문제'는 게임판의 다음 버튼을, 단상 화면의 '다시하기'는 다시하기 버튼을 대신 누릅니다(go-next, go-again).
const pad = (n) => String(n).padStart(2, '0');
const clock = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const zero = (players) => Object.fromEntries(players.map((p) => [p, 0]));
const NOBODY = '__nobody__';
const RUNNER_W = 36; // 트랙 주자 폭(px). screenScore.css 의 .ss-runner 와 같게
const TIE = RUNNER_W * 0.2; // 동점자끼리 비켜 서는 거리

const VERDICT = {
  right: { title: '정답!', sub: '' },
  partial: { title: '아깝다!', sub: '조금만 더' },
  wrong: { title: '오답', sub: '' },
};
export const RUNNER_COLORS = ['#e2705a', '#5fa8e6', '#6fbf8f', '#e6b85c', '#b49ae0', '#5fbfb2',
  '#f08ab0', '#d9a75a', '#8fd14f', '#7f8cff', '#ff9f43', '#c0c7cc'];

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

// 결승선의 빨간 깃발. 바람에 계속 펄럭입니다.
function FinishFlag() {
  const wave = ['M2 2 C12 -1 20 5 30 2 L30 20 C20 23 12 17 2 20 Z', 'M2 2 C12 5 20 -1 30 4 L30 22 C20 17 12 23 2 20 Z'];
  return (
    <svg className="ss-finish" viewBox="0 0 32 60" aria-hidden="true">
      <rect x="0" y="0" width="2.4" height="60" rx="1" fill="#d9dde0" />
      <path fill="#e2483a" d={wave[0]}>
        <animate attributeName="d" dur="0.9s" repeatCount="indefinite" values={`${wave[0]};${wave[1]};${wave[0]}`} />
      </path>
      <path fill="#0003" d="M2 2 L6 2 L6 20 L2 20 Z" />
    </svg>
  );
}

// 정답: 글자 둘레에서 터지는 폭죽 / 오답: 가운데서 터지는 폭탄
const FIRE_COLORS = ['#e6b85c', '#fff3c4', '#e2705a', '#6fbf8f', '#5fbfb2', '#b49ae0', '#f3be60'];
function Fireworks() {
  const bursts = useMemo(() => [[-300, -90, 0], [280, -120, 0.18], [-220, 110, 0.34], [250, 90, 0.5], [0, -190, 0.66], [-40, 170, 0.8]]
    .map(([x, y, delay], b) => ({
      x, y, sparks: Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const dist = 60 + Math.random() * 50;
        return { '--x': `${Math.cos(angle) * dist}px`, '--y': `${Math.sin(angle) * dist}px`, '--d': `${delay}s`, background: FIRE_COLORS[(i + b) % FIRE_COLORS.length] };
      }),
    })), []);
  const confetti = useMemo(() => Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 180 + Math.random() * 260;
    return { '--x': `${Math.cos(angle) * dist}px`, '--y': `${Math.sin(angle) * dist - 40}px`, '--r': `${Math.random() * 720 - 360}deg`,
      '--d': `${Math.random() * 0.2}s`, background: FIRE_COLORS[i % FIRE_COLORS.length] };
  }), []);
  return (
    <div className="ss-fx" aria-hidden="true">
      {bursts.map((b, k) => (
        <div key={k} className="ss-burst" style={{ left: b.x, top: b.y }}>
          {b.sparks.map((s, i) => <i key={i} style={s} />)}
        </div>
      ))}
      <div className="ss-confetti">{confetti.map((s, i) => <i key={i} style={s} />)}</div>
    </div>
  );
}
// 오답: 왼쪽 아래에서 폭탄이 날아와 '오답' 글자 뒤에서 펑 터집니다.
//   번쩍이는 빛과 흐린 불꽃·연기가 퍼졌다가 모두 사라지고 '오답' 글자만 남습니다. at = 폭발 중심(팝업 안 좌표)
const EMBER_COLORS = ['#ffd27a', '#ff9a4a', '#ff6a3a', '#fff1c8'];
function Boom({ at }) {
  const smoke = useMemo(() => Array.from({ length: 10 }, (_, i) => {
    const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.3, dist = 110 + Math.random() * 70;
    return { '--x': `${Math.cos(angle) * dist}px`, '--y': `${Math.sin(angle) * dist * 0.7 - 30}px`, '--d': `${0.6 + Math.random() * 0.12}s`, '--s': `${1.6 + Math.random() * 0.9}` };
  }), []);
  const embers = useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + Math.random() * 0.3, dist = 140 + Math.random() * 200;
    return { '--x': `${Math.cos(angle) * dist}px`, '--y': `${Math.sin(angle) * dist}px`, '--d': `${0.56 + Math.random() * 0.08}s`, background: EMBER_COLORS[i % EMBER_COLORS.length] };
  }), []);
  return (
    <div className="ss-boom" aria-hidden="true" style={{ left: at?.x ?? '50%', top: at?.y ?? '32%' }}>
      {/* 날아오는 폭탄: 윤이 나는 검은 구, 심지 불꽃 */}
      <svg className="ss-bomb" viewBox="-60 -80 120 140">
        <defs>
          <radialGradient id="ssBombBody" cx="38%" cy="32%" r="70%"><stop stopColor="#6b7478" /><stop offset=".35" stopColor="#2c3235" /><stop offset="1" stopColor="#0b0d0e" /></radialGradient>
          <radialGradient id="ssBombSpark"><stop stopColor="#fff8d8" /><stop offset=".4" stopColor="#ffc24a" /><stop offset="1" stopColor="#ff6a2a" stopOpacity="0" /></radialGradient>
        </defs>
        <path d="M14 -40Q26 -60 40 -62" stroke="#c9a46a" strokeWidth="5" strokeLinecap="round" fill="none" />
        <rect x="-4" y="-50" width="26" height="18" rx="4" transform="rotate(28 9 -41)" fill="#4a5054" />
        <circle cx="0" cy="0" r="44" fill="url(#ssBombBody)" />
        <ellipse cx="-16" cy="-20" rx="12" ry="7" fill="#fff" opacity=".35" transform="rotate(-30 -16 -20)" />
        <circle className="ss-bomb__spark" cx="42" cy="-63" r="14" fill="url(#ssBombSpark)" />
      </svg>
      <span className="ss-boom__flash" />
      <span className="ss-boom__glow" />
      <span className="ss-boom__glow is-core" />
      <div className="ss-boom__smoke">{smoke.map((st, i) => <i key={i} style={st} />)}</div>
      <div className="ss-boom__embers">{embers.map((st, i) => <i key={i} style={st} />)}</div>
    </div>
  );
}

// 오답 효과음: 휘익(날아옴) → 펑(낮은 폭발음과 잡음) → 땡땡(부저). 파일 없이 합성합니다.
let boomAudio;
function boomSound() {
  try {
    const A = boomAudio = boomAudio || new (window.AudioContext || window.webkitAudioContext)(), t0 = A.currentTime + 0.02, t = t0 + 0.55;
    const w = A.createOscillator(), wg = A.createGain(); // 폭탄이 날아오는 휘익 소리
    w.type = 'sine'; w.frequency.setValueAtTime(1300, t0); w.frequency.exponentialRampToValueAtTime(420, t);
    wg.gain.setValueAtTime(0.0001, t0); wg.gain.exponentialRampToValueAtTime(0.08, t0 + 0.2); wg.gain.exponentialRampToValueAtTime(0.0001, t);
    w.connect(wg).connect(A.destination); w.start(t0); w.stop(t);
    const len = 0.9, buf = A.createBuffer(1, A.sampleRate * len, A.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
    const src = A.createBufferSource(), lp = A.createBiquadFilter(), g = A.createGain();
    src.buffer = buf; lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(160, t + len);
    g.gain.value = 0.9; src.connect(lp).connect(g).connect(A.destination); src.start(t);
    const o = A.createOscillator(), og = A.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(36, t + 0.5);
    og.gain.setValueAtTime(0.9, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(og).connect(A.destination); o.start(t); o.stop(t + 0.6);
    [0.55, 0.8].forEach((at) => {
      const b = A.createOscillator(), bg = A.createGain();
      b.type = 'square'; b.frequency.value = 196; bg.gain.setValueAtTime(0.12, t + at); bg.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.2);
      b.connect(bg).connect(A.destination); b.start(t + at); b.stop(t + at + 0.2);
    });
  } catch { /* 소리를 낼 수 없는 환경 */ }
}

// hud: 위 상태 줄이 있는 게임(삼색 금고를 뺀 모두). 게임판(skins/hud.css)과 같은 단색·굵은 고딕으로 그립니다
export default function ScreenScore({ setup, frame, host, hud = false }) {
  const { who = 'none', players: list = [], points = 10, seconds = 0 } = setup;
  const players = who === 'none' ? [] : list;
  const scoring = players.length > 0;
  const color = (p) => RUNNER_COLORS[players.indexOf(p) % RUNNER_COLORS.length];
  const [totals, setTotals] = useState(() => zero(players));
  const [moved, setMoved] = useState({ round: 0, who: [] }); // 방금 달려 나간 주자
  const [current, setCurrentState] = useState([]); // 이번 문제의 정답자 (NOBODY = 아무도 못 맞힘)
  const currentRef = useRef([]);
  const [round, setRound] = useState(1);
  const [totalRounds, setTotalRounds] = useState(0);
  const [phase, setPhase] = useState('play'); // play | opening(금고를 여는 중) | result | done
  const [result, setResult] = useState(null); // { verdict, text, answer, steps, last }
  const [popup, setPopup] = useState(false);
  const [ranking, setRanking] = useState(''); // '' | popup | page(게임의 마지막 화면 자체가 순위 단상)
  const [left, setLeft] = useState(seconds);
  const [paused, setPaused] = useState(false);

  const setCurrent = (next) => { currentRef.current = next; setCurrentState(next); };
  const commit = (r) => {
    const won = currentRef.current.filter((p) => p !== NOBODY);
    if (won.length) {
      setTotals((t) => ({ ...t, ...Object.fromEntries(won.map((p) => [p, (t[p] ?? 0) + points])) }));
      setMoved({ round: r, who: won });
    }
    setCurrent([]);
  };

  useEffect(() => {
    let r = 1; // 신호 처리 안에서 쓰는 라운드 번호
    function onMessage(e) {
      if (!frame.current || e.source !== frame.current.contentWindow || !e.data?.ssam) return;
      const { ssam: type, verdict = null, text = '', answer = '', steps = '', last = false, podium = false } = e.data;
      if (type === 'score') {
        const m = /(\d+)\s*\/\s*(\d+)/.exec(text);
        if (m) setTotalRounds(Number(m[2]));
      } else if (type === 'start') {
        r = 1;
        setTotals(zero(players)); setMoved({ round: 0, who: [] }); setCurrent([]); setRound(1); setPhase('play');
        setResult(null); setPopup(false); setRanking(''); setLeft(seconds); setPaused(false);
      } else if (type === 'opening') {
        setPhase('opening'); // 타이머를 멈추고, 게임판과 함께 어둡게
      } else if (type === 'result') {
        setPhase('result'); setResult({ verdict, text, answer, steps, last }); setPopup(true);
      } else if (type === 'next') {
        commit(r); r += 1; setRound(r); setPhase('play'); setPopup(false); setLeft(seconds); setPaused(false);
      } else if (type === 'finish') {
        commit(r); setPhase('done'); setPopup(false);
        if (scoring && podium) setRanking('page');
        else if (scoring) setTimeout(() => setRanking('popup'), 1600); // 마지막 달리기를 보고 나서 순위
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

  // 폭발은 '오답' 글자 한가운데에서 터집니다
  const verdictRef = useRef(null);
  const [boomAt, setBoomAt] = useState(null);
  const wrongShown = phase === 'result' && popup && result?.verdict === 'wrong';
  useLayoutEffect(() => {
    if (!wrongShown || !verdictRef.current) return;
    const h = verdictRef.current.getBoundingClientRect(), box = verdictRef.current.closest('.ss-result').getBoundingClientRect();
    setBoomAt({ x: h.left + h.width / 2 - box.left, y: h.top + h.height / 2 - box.top });
  }, [wrongShown, round]);
  useEffect(() => { if (wrongShown && !matchMedia('(prefers-reduced-motion: reduce)').matches) boomSound(); }, [wrongShown, round]);
  // 기록 안 함·타이머 없음이어도 정답/오답 팝업과 다음 문제 버튼은 띄웁니다 (정답자 선택만 빠짐)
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
  const picked = current.length > 0;
  const toggle = (p) => {
    const now = currentRef.current; // 빠르게 여러 명을 눌러도 앞의 선택이 사라지지 않도록 최신 값으로
    if (p === NOBODY) return setCurrent(now.includes(NOBODY) ? [] : [NOBODY]);
    const rest = now.filter((x) => x !== NOBODY);
    setCurrent(rest.includes(p) ? rest.filter((x) => x !== p) : [...rest, p]);
  };
  const press = (ssam) => frame.current?.contentWindow?.postMessage({ ssam }, '*');
  const goNext = () => press('go-next');
  const v = result && VERDICT[result.verdict];

  return createPortal(<div className={hud ? 'ss ss--hud' : 'ss'}>
    {seconds > 0 && phase !== 'done' && (
      <div className={'ss-timer' + (timeUp ? ' is-up' : hurry ? ' is-hurry' : '') + (phase === 'opening' ? ' is-dim' : '')} role="timer" aria-label="남은 시간">
        <b aria-live={timeUp ? 'assertive' : 'off'}>{timeUp ? '시간 종료!' : clock(left)}</b>
        <div className="ss-timer__btns">
          <button type="button" title={paused ? '계속' : '일시 정지'} aria-label={paused ? '타이머 계속' : '타이머 일시 정지'}
            disabled={phase !== 'play' || timeUp} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
          <button type="button" aria-label="30초 더하기" disabled={phase !== 'play'} onClick={() => setLeft((s) => s + 30)}>+30</button>
          <button type="button" aria-label="타이머 다시" onClick={() => { setLeft(seconds); setPaused(false); }}>↺</button>
        </div>
        <i className="ss-timer__bar" style={{ width: `${(left / seconds) * 100}%` }} />
      </div>
    )}

    {scoring && ranking !== 'page' && (
      <div className={'ss-track' + (phase === 'opening' ? ' is-dim' : '')} aria-label="달리기 순위">
        <span className="ss-track__start">START</span>
        <span className="ss-track__flag" aria-hidden="true" />
        <FinishFlag />
        <ol className="sr-only">{ranked.map((p) => <li key={p}>{rankOf(p)}위 {p} {scoreOf(p)}점</li>)}</ol>
        {players.map((p) => {
          const group = groups.get(scoreOf(p));
          const k = group.indexOf(p);
          const running = moved.who.includes(p);
          return (
            <div key={p} className={'ss-lane' + (running ? ' is-running' : '')} aria-hidden="true"
              style={{ '--p': Math.min(1, scoreOf(p) / goal), '--shift': `${scoreOf(p) > 0 ? k * TIE : 0}px`, zIndex: 1 + k + (scoreOf(p) === best ? 100 : 0) }}>
              {best > 0 && scoreOf(p) === best && <Crown key={running ? `c-${moved.round}` : 'c'} />}
              <Runner key={running ? `run-${moved.round}` : 'idle'} color={color(p)} className={running ? 'is-running' : ''} />
            </div>
          );
        })}
        {scored.map(([score, group]) => {
          // 동점자는 한 사람씩 줄을 나눠 씁니다. 너무 많으면 4줄까지만 쓰고 나머지는 "외 n명"으로.
          const shown = group.length > 4 ? group.slice(0, 3) : group;
          return (
            <span key={score} className={'ss-tag' + (score === best ? ' is-lead' : '')} aria-hidden="true"
              style={{ '--p': Math.min(1, score / goal), '--shift': `${((group.length - 1) * TIE) / 2}px` }}>
              {shown.map((p) => <span key={p}>{p} <b>{score}</b></span>)}
              {shown.length < group.length && <span>외 {group.length - shown.length}명 <b>{score}</b></span>}
            </span>
          );
        })}
      </div>
    )}

    {phase === 'result' && result && (popup ? (
      <div className={`ss-result ss-result--${result.verdict || 'none'}`} role="dialog" aria-label="정답 공개">
        {result.verdict === 'right' && <Fireworks key={`f${round}`} />}
        {result.verdict === 'wrong' && <Boom key={`b${round}`} at={boomAt} />}
        <div className="ss-result__inner">
          <h2 ref={verdictRef}>{v ? v.title : '결과 공개'}</h2>
          {v?.sub && <span className="ss-result__sub">{v.sub}</span>}
          {result.verdict !== 'right' && (result.answer ? <>
            <p className="ss-result__answer"><span>정답</span><b>{result.answer}</b></p>
            {result.steps && (
              <details className="ss-steps">
                <summary>풀이 보기</summary>
                <p className="ss-result__text">{result.steps}</p>
              </details>
            )}
          </> : result.text && <p className="ss-result__text">{result.text}</p>)}
          {scoring && (
            <div className="ss-picks" role="group" aria-label="정답자 선택 (여러 명 가능)">
              {players.map((p) => (
                <button key={p} type="button" aria-pressed={current.includes(p)} onClick={() => toggle(p)}>
                  <Runner color={color(p)} />
                  <span>{p}</span>
                </button>
              ))}
              <button type="button" className="ss-picks__none" aria-pressed={current.includes(NOBODY)} onClick={() => toggle(NOBODY)}>
                <span>정답자 없음</span>
              </button>
            </div>
          )}
          <div className="ss-result__actions">
            <button type="button" className="ss-ghost" onClick={() => setPopup(false)}>문제 다시 보기</button>
            <button type="button" className="ss-next" disabled={scoring && !picked} onClick={goNext}>
              {result.last ? '최종 결과' : '다음 문제'}　→
            </button>
          </div>
        </div>
      </div>
    ) : (
      <button type="button" className="ss-reopen" onClick={() => setPopup(true)}>
        {result.last ? '최종 결과' : '다음 문제'}로 →
      </button>
    ))}

    {ranking && (
      <div className={'ss-ranking' + (ranking === 'page' ? ' is-page' : '')} role={ranking === 'page' ? 'region' : 'dialog'} aria-label="최종 순위">
        {best > 0 && <Fireworks />}
        <div className="ss-ranking__box">
          <small>FINAL · 최종 순위</small>
          <h2>{best > 0 ? `${ranked.filter((p) => rankOf(p) === 1).join(' · ')} 1등!` : '아직 점수가 없어요'}</h2>
          <ol className="sr-only">{ranked.map((p) => <li key={p}>{rankOf(p)}위 {p} {scoreOf(p)}점</li>)}</ol>
          {/* 시상대: 왼쪽부터 2등 · 1등 · 3등. 점수가 있는 위 세 자리만 올라가고, 나머지는 아래에서 웁니다 */}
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
                  <small>{rankOf(p)}위 · {scoreOf(p)}점</small>
                </li>
              ))}
            </ul>
          )}
          {ranking === 'popup' && <button type="button" onClick={() => setRanking('')}>닫기</button>}
        </div>
        {ranking === 'page' && <button type="button" onClick={() => press('go-again')}>다시하기</button>}
      </div>
    )}
  </div>, host);
}
