import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { reducedMotion } from '../hooks/useReveal';
import { ease, useScene } from './useScene';
import Words from './Words';

// 어두운 교실 앞쪽에 게임 화면이 켜져 있고, 학생들이 뒷모습으로 앉아 있는 장면.
//   스크롤에 따라 장면이 창 전체로 커진 뒤  화면을 봄 → 서로 돌아보며 토론 → 답 공개  로 넘어갑니다.
//   화면은 실제 게임 한 판(좌표 섬 탐사대)의 캡처이고, 말풍선은 그 판의 단서로 추리하는 대화입니다.
const ACTS = [
  { shot: 'start', title: ['모두가 같은', '화면을 보고'], desc: '게임을 띄우면 규칙과 단서, 남은 시간이 한 화면에 나옵니다.' },
  { shot: 'play', title: ['모둠끼리', '의견을 나누고'], desc: '단서가 하나씩 열릴 때마다 서로의 생각을 비교합니다.' },
  { shot: 'reveal', title: ['함께 고른 답을', '확인합니다'], desc: '정답과 모둠별 점수가 바로 공개됩니다.' },
];
const DISCUSS = 1;

// 학생: x, y 는 1600×900 장면 안의 목 위치, s 는 크기.
//   turn: 장면마다 고개를 돌린 정도 (-1 왼쪽 ~ 1 오른쪽)  up: 마지막 장면에서 든 팔 (-1 왼팔, 1 오른팔)
const FAR = [
  { x: 706, y: 612, s: .6, hair: 'bob', dye: '#2b1d17', top: '#c4634a', turn: [0, .9, 0] },
  { x: 826, y: 616, s: .6, hair: 'short', dye: '#1c1d24', top: '#4d7d97', turn: [0, -.9, 0], up: 1 },
  { x: 1016, y: 612, s: .6, hair: 'tail', dye: '#2a1e19', top: '#74996f', turn: [0, 1, .3] },
  { x: 1136, y: 617, s: .6, hair: 'short', dye: '#33231a', top: '#d9ad60', turn: [0, -1, -.3] },
  { x: 1330, y: 612, s: .6, hair: 'short', dye: '#1f2028', top: '#8672ab', turn: [0, .9, 0], up: -1 },
  { x: 1450, y: 616, s: .6, hair: 'bob', dye: '#2c1f19', top: '#d0c5ad', turn: [0, -.8, 0] },
];
const MID = [
  { x: 560, y: 722, s: .98, hair: 'short', dye: '#241c18', top: '#5f8b7d', turn: [0, 1, 0], up: -1 },
  { x: 762, y: 730, s: .98, hair: 'tail', dye: '#2e2019', top: '#d3c4a4', turn: [0, -1, -.2] },
  { x: 1064, y: 726, s: .98, hair: 'bob', dye: '#1e1e25', top: '#b8604c', turn: [.1, .9, .2], up: 1 },
  { x: 1262, y: 734, s: .98, hair: 'short', dye: '#30221b', top: '#4b7592', turn: [0, -1, 0] },
  { x: 1540, y: 728, s: .98, hair: 'tail', dye: '#251d19', top: '#9583b8', turn: [0, -.8, 0] },
];
const NEAR = [
  { x: 410, y: 896, s: 1.45, hair: 'bob', dye: '#1d1715', top: '#6b4a3e', turn: [0, .8, 0] },
  { x: 914, y: 890, s: 1.45, hair: 'short', dye: '#17181d', top: '#35535f', turn: [0, .7, 0] },
  { x: 1412, y: 898, s: 1.45, hair: 'short', dye: '#2a1c16', top: '#7a5240', turn: [0, -.7, 0], up: 1 },
];

const HAIR = {
  short: 'M-49 -34C-52 -76-28 -97 1 -97C32 -97 53 -74 49 -33C48 -14 41 -2 32 6L24 16L14 9L5 19L-5 9L-14 18L-23 8C-39 0-48 -14-49 -34Z',
  bob: 'M-52 -34C-55 -78-30 -99 0 -99C32 -99 56 -76 53 -34C53 0 56 24 50 36C30 46-31 46-50 36C-57 22-52 0-52 -34Z',
  tail: 'M-49 -36C-52 -76-28 -97 0 -97C31 -97 52 -76 49 -36C47 -10 34 6 18 10C6 13-8 13-19 10C-36 5-47 -10-49 -36Z',
};

// 정수리에서 흘러내리는 머릿결
const STRANDS = {
  short: 'M2 -78C-14 -72-28 -56-33 -34M2 -78C-6 -62-12 -44-13 -20M2 -78C10 -62 14 -42 13 -20M2 -78C18 -70 30 -54 34 -32',
  bob: 'M0 -80C-18 -68-34 -40-36 6M0 -80C-10 -56-15 -24-15 18M0 -80C10 -56 15 -24 15 18M0 -80C20 -68 35 -40 37 6',
  tail: 'M-38 -34C-34 -56-22 -72-8 -82M38 -34C34 -56 22 -72 8 -82',
};

function Student({ kid, act, light, delay }) {
  const { x, y, s, hair, dye, top, turn, up } = kid;
  const t = turn[act];
  const ear = (side) => ({
    transform: `translateX(${-t * 17}px)`,
    opacity: t * side < -0.2 ? 0 : 1,
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g>
        {up && (
          <g className="kid__arm" style={{ transform: `rotate(${act === 2 ? 0 : up * 150}deg)`, transformOrigin: `${up * 74}px 96px`, transitionDelay: `${delay}s` }}>
            <path d={`M${up * 74} 100L${up * 104} 8`} stroke={top} strokeWidth="36" strokeLinecap="round" />
            <path d={`M${up * 105} 2L${up * 98} -66`} stroke="#c4936f" strokeWidth="20" strokeLinecap="round" />
            <circle cx={up * 97} cy="-78" r="16" fill="#c4936f" />
          </g>
        )}
        <path d="M-20 0H20V60H-20Z" fill="#9c7055" />
        <path d="M-104 260C-108 128-92 84-34 56Q0 72 34 56C92 84 108 128 104 260Z" fill={top} />
        <path d="M-34 56Q0 72 34 56L38 66Q0 86-38 66Z" fill="#000" opacity=".22" />
        <g className="kid__head" style={{ transform: `rotate(${t * 5}deg)` }}>
          <g className="kid__part" style={{ transform: `translateX(${t * 21}px)` }}>
            <path d="M-43 -38C-43 -70-24 -84 0 -84S43 -70 43 -38C43 -8 22 20 0 20S-43 -8-43 -38Z" fill="#c4936f" />
            <path d="M38 -46L50 -25Q51 -19 38 -15ZM-38 -46L-50 -25Q-51 -19-38 -15Z" fill="#c4936f" style={{ opacity: Math.abs(t) > .3 ? 1 : 0 }} />
          </g>
          <g className="kid__part" style={{ transform: `translateX(${-t * 7}px)` }}>
            <path d={HAIR[hair]} fill={dye} />
            <path d={HAIR[hair]} stroke={`url(#${light})`} strokeWidth="5" />
            <path d={STRANDS[hair]} stroke="#f6e7c4" strokeOpacity=".15" strokeWidth="3" strokeLinecap="round" />
          </g>
          {hair !== 'bob' && [-1, 1].map((side) => (
            <ellipse key={side} className="kid__part" style={ear(side)} cx={side * 48} cy="-26" rx="8" ry="13" fill="#b38260" />
          ))}
          {hair === 'tail' && (
            <g className="kid__part" style={{ transform: `translateX(${-t * 16}px) rotate(${-t * 6}deg)` }}>
              <path d="M-9 -88C-38 -84-34 -40-27 -6C-22 18-10 34 4 44C20 26 30 0 31 -30C32 -62 26 -86 9 -88Z" fill={dye} stroke={`url(#${light})`} strokeWidth="4" />
              <path d="M-14 -70C-20 -40-14 -8-2 18M3 -72C4 -44 6 -16 6 12M17 -68C21 -44 20 -20 14 0" stroke="#f6e7c4" strokeOpacity=".16" strokeWidth="3" strokeLinecap="round" />
              <ellipse cx="0" cy="-87" rx="15" ry="8" fill={top} />
            </g>
          )}
        </g>
        <path d="M-104 260C-108 128-92 84-34 56Q0 72 34 56C92 84 108 128 104 260Z" fill={`url(#${light}b)`} />
        <path d="M-84 176Q0 160 84 176V262H-84Z" fill="#241a13" /><path d="M-84 176Q0 160 84 176" stroke="#7b5c40" strokeWidth="4" fill="none" />
      </g>
    </g>
  );
}

function Row({ kids, act, depth }) {
  const light = useId().replace(/:/g, '');
  return (
    <svg className={`lp-class__layer lp-class__layer--${depth}`} viewBox="0 0 1600 900" fill="none">
      <defs>
        {/* 화면 빛이 머리와 어깨 위쪽 가장자리에만 걸립니다 */}
        <linearGradient id={light} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f6e7c4" stopOpacity=".95" /><stop offset=".55" stopColor="#f6e7c4" stopOpacity=".12" /><stop offset="1" stopColor="#f6e7c4" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${light}b`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f6e7c4" stopOpacity=".34" /><stop offset=".22" stopColor="#0e1513" stopOpacity=".12" /><stop offset="1" stopColor="#0e1513" stopOpacity=".8" /></linearGradient>
      </defs>
      {kids.map((kid, i) => <Student key={kid.x} kid={kid} act={act} light={light} delay={.15 + i * .08} />)}
    </svg>
  );
}

// 말풍선: 왼쪽 위 기준 자리(장면 폭·높이의 %)
const TALK = [
  { text: '(2, 0)에서 한 칸이래', left: 36.5, top: 57.5 },
  { text: '(2, −2)에서도 한 칸이야', left: 64, top: 54.5 },
  { text: '그럼 (2, −1)이네!', left: 82, top: 58 },
];

function stageScene(t, el) {
  el.style.setProperty('--grow', ease(t, 0.06, 0.34).toFixed(4));
}

export default function Classroom() {
  const ref = useRef(null);
  const [act, setAct] = useState(() => (reducedMotion() ? DISCUSS : 0));
  const onChange = useCallback((t, el) => {
    stageScene(t, el);
    setAct(t < 0.48 ? 0 : t < 0.76 ? 1 : 2);
  }, []);
  const [live, setLive] = useState(false);
  useScene(ref, onChange);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="lp-scene lp-curtain">
      <i className="lp-dark-zone lp-curtain__zone" />
      <div className="lp-pin">
        <div className="lp-curtain__copy">
          <Words lines={['교실 화면에 띄우면', '바로 시작됩니다']} />
          <p>학생은 앱을 설치하거나 가입하지 않아도 됩니다.</p>
        </div>
        <div className="lp-curtain__screen">
          <div className={`lp-class is-act-${act}${live ? ' is-live' : ''}`} role="img"
            aria-label="교실 앞 화면에 뜬 좌표 섬 탐사대 게임을 보며 학생들이 모둠끼리 의견을 나누는 모습">
            <div className="lp-class__wall" />
            <div className="lp-class__glow" />
            <div className="lp-class__glow lp-class__glow--gold" />
            <div className="lp-class__screen">
              {ACTS.map(({ shot }, i) => (
                <img key={shot} src={`/landing/${shot}.webp`} alt="" className={i <= act ? 'is-on' : ''} />
              ))}
            </div>
            <Row kids={FAR} act={act} depth="far" />
            <Row kids={MID} act={act} depth="mid" />
            <Row kids={NEAR} act={act} depth="near" />
            {TALK.map(({ text, left, top }, i) => (
              <span key={text} className={`lp-class__talk${act === DISCUSS ? ' is-on' : ''}`} style={{ '--left': `${left}%`, top: `${top}%`, '--n': i }}>{text}</span>
            ))}
          </div>
          <div className="lp-class__shade" />
          <ol className="lp-class__copy">
            {ACTS.map(({ title, desc }, i) => (
              <li key={desc} className={i === act ? 'is-on' : ''}>
                <Words as="h3" lines={title} show={i === act} />
                <p>{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
