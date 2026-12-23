import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { reducedMotion } from '../hooks/useReveal';
import { ease, useScene } from './useScene';
import Words from './Words';

// 어두운 교실 앞쪽에 게임 화면이 켜져 있고, 학생들이 책상 네 개를 붙인 모둠 책상 양옆에 둘씩 마주 앉아 칠판 쪽을 보는 장면.
//   스크롤에 따라 장면이 창 전체로 커진 뒤  화면을 봄 → 서로 돌아보며 토론 → 답 공개  로 넘어갑니다.
//   화면은 실제 게임 한 판(삼색 금고, 세 수의 합 7 · 색 2종류 · 도형 2종류)의 캡처이고, 말풍선은 그 판을 푸는 모둠 대화입니다.
const ACTS = [
  { shot: 'start', title: ['모두가 같은', '화면을 보고'], desc: '게임을 띄우면 규칙과 조건, 남은 시간이 한 화면에 나옵니다.' },
  { shot: 'play', title: ['모둠끼리', '의견을 나누고'], desc: '모둠끼리 카드를 하나씩 맞춰 보며 서로의 생각을 비교합니다.' },
  { shot: 'reveal', title: ['함께 고른 답을', '확인합니다'], desc: '정답과 모둠별 점수가 바로 공개됩니다.' },
];
const DISCUSS = 1;

// 모둠: 책상 네 개를 2×2로 붙이고 양옆에 둘씩 앉습니다(교실 뒤에서 본 모습).
//   몸은 책상 건너 앞사람을 향해 옆으로 앉고, 고개는 칠판 쪽으로 돌려 뒤통수가 보입니다. 두 팔은 책상 위에.
//   cy 는 책상 가운데 높이, k 는 원근 크기(1600×900 장면 기준). 뒷줄 모둠 셋, 앞줄 모둠 둘.
const ROWS = [
  { cy: 650, k: .67, xs: [520, 960, 1400], depth: 'far' },
  { cy: 795, k: 1.02, xs: [700, 1280], depth: 'mid' },
];
const TOPS = ['#c4634a', '#4d7d97', '#74996f', '#d9ad60', '#8672ab', '#d0c5ad', '#5f8b7d', '#b8604c', '#9583b8', '#7a5240', '#4b7592', '#d3c4a4'];
const DYES = ['#2b1d17', '#1c1d24', '#2a1e19', '#33231a', '#1f2028', '#2c1f19'];
const HAIRS = ['bob', 'short', 'tail', 'short', 'bob', 'tail', 'short'];
const SKIN = '#c4936f';

// 책상 윗면의 반폭: 원근 때문에 앞쪽(아래)이 조금 넓습니다
const halfWidth = (k, dy) => 79 * k + dy * .15;

// 모둠 하나의 네 자리. dir: 몸이 향한 쪽(1 오른쪽, -1 왼쪽)  turn: 장면마다 고개 방향  up: 마지막 장면에서 손 드는 학생
function seatGroup(cx, cy, k, g) {
  return [-38, 38].flatMap((dz, row) => [-1, 1].map((side, col) => {
    const n = g * 4 + row * 2 + col;
    const dir = -side; // 왼쪽에 앉은 학생은 오른쪽(책상 건너편)을 봅니다
    const s = k * (row ? .58 : .52);
    const y = cy + dz * k;
    const handX = cx + side * (halfWidth(k, dz * k) - 24 * k);
    return {
      hair: HAIRS[n % HAIRS.length], dye: DYES[n % DYES.length], top: TOPS[n % TOPS.length],
      s, dir, x: handX - dir * 110 * s, y: y - 121 * s,
      turn: [0, dir * .8, 0], up: (g + row + col * 2) % 4 === 1,
    };
  }));
}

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

// 옆으로 앉은 학생: x, y 는 목 위치. 몸은 dir 쪽(앞사람)을 보고, 고개는 칠판 쪽이라 뒤통수가 보입니다.
function Student({ kid, act, light, delay }) {
  const { x, y, s, hair, dye, top, turn, up, dir } = kid;
  const t = turn[act];
  const raised = up && act === 2;
  const ear = (side) => ({
    transform: `translateX(${-t * 17}px)`,
    opacity: t * side < -0.2 ? 0 : 1,
  });
  // 팔: 어깨 → 팔꿈치 → 책상 위 손. 손을 들 땐 책상 위 팔이 사라지고, 같은 어깨에서 팔을 머리 위로 곧게 뻗습니다
  const arm = (dx, dy, shade, lift) => {
    const dim = shade ? { filter: 'brightness(.75)' } : undefined;
    return (
      <>
        <g className="kid__part" style={{ opacity: lift ? 0 : 1 }}>
          <path d={`M${dx + 6} ${dy + 62}L${dx + 40} ${dy + 126}L${dx + 102} ${dy + 120}`} stroke={top} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" style={dim} />
          <path d={`M${dx + 70} ${dy + 123}L${dx + 104} ${dy + 120}`} stroke={SKIN} strokeWidth="20" strokeLinecap="round" style={dim} />
          <circle cx={dx + 112} cy={dy + 119} r="13" fill={SKIN} style={dim} />
        </g>
        {lift !== undefined && (
          <g className="kid__arm" style={{ opacity: lift ? 1 : 0, transform: `scaleY(${lift ? 1 : .2})`, transformOrigin: `${dx + 6}px ${dy + 62}px`, transitionDelay: `${delay}s` }}>
            <path d={`M${dx + 6} ${dy + 62}L${dx + 58} ${dy - 6}`} stroke={top} strokeWidth="26" strokeLinecap="round" />
            <path d={`M${dx + 58} ${dy - 4}L${dx + 72} ${dy - 84}`} stroke={SKIN} strokeWidth="19" strokeLinecap="round" />
            <ellipse cx={dx + 74} cy={dy - 98} rx="13" ry="17" fill={SKIN} />
          </g>
        )}
      </>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`scale(${dir} 1)`}>
        {/* 의자 등받이(몸 뒤쪽) */}
        <path d="M-92 70Q-84 62-74 66V236H-92Z" fill="#241a13" />
        <path d="M-92 70Q-84 62-74 66" stroke="#7b5c40" strokeWidth="4" fill="none" />
        {arm(-10, -6, true)}
        <path d="M-50 196H58Q70 200 70 214V230H-50Z" fill="#1c2430" />
        <path d="M-16 0H16V52H-16Z" fill="#9c7055" />
        <path d="M-52 50C-66 92-64 150-56 206H40C52 150 50 98 34 52Q-8 36-52 50Z" fill={top} />
        <path d="M-52 50C-66 92-64 150-56 206H40C52 150 50 98 34 52Q-8 36-52 50Z" fill={`url(#${light}b)`} />
        {arm(0, 0, false, up ? raised : undefined)}
      </g>
      <g className="kid__head" style={{ transform: `translateX(${dir * 6}px) rotate(${t * 5}deg)` }}>
        <g className="kid__part" style={{ transform: `translateX(${t * 21}px)` }}>
          <path d="M-43 -38C-43 -70-24 -84 0 -84S43 -70 43 -38C43 -8 22 20 0 20S-43 -8-43 -38Z" fill={SKIN} />
          <path d="M38 -46L50 -25Q51 -19 38 -15ZM-38 -46L-50 -25Q-51 -19-38 -15Z" fill={SKIN} style={{ opacity: Math.abs(t) > .3 ? 1 : 0 }} />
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
    </g>
  );
}

// 책상 네 개를 2×2로 붙인 모둠 책상과 학생마다 앞에 놓인 학습지
function GroupDesk({ cx, cy, k }) {
  const X = (v) => cx + v * k;
  const Y = (v) => cy + v * k;
  const w = (dy) => halfWidth(k, dy * k) / k;
  const top = `M${X(-w(-72))} ${Y(-72)}H${X(w(-72))}L${X(w(60))} ${Y(60)}H${X(-w(60))}Z`;
  return (
    <g>
      <path d={`M${X(-w(60) + 6)} ${Y(60)}V${Y(130)}M${X(w(60) - 6)} ${Y(60)}V${Y(130)}M${X(-w(-72) + 6)} ${Y(-72)}V${Y(40)}M${X(w(-72) - 6)} ${Y(-72)}V${Y(40)}`} stroke="#141c18" strokeWidth={7 * k} />
      <path d={top} fill="#4a6657" />
      <path d={top} fill="url(#lpDeskLight)" />
      <path d={`M${X(-w(-72))} ${Y(-72)}H${X(w(-72))}`} stroke="#c9dccd" strokeOpacity=".45" strokeWidth={3 * k} />
      {/* 네 책상이 맞닿은 줄 */}
      <path d={`M${X(0)} ${Y(-72)}V${Y(60)}M${X(-w(-6))} ${Y(-6)}H${X(w(-6))}`} stroke="#1c2a23" strokeOpacity=".75" strokeWidth={2.5 * k} />
      <path d={`M${X(-w(60))} ${Y(60)}H${X(w(60))}V${Y(70)}H${X(-w(60))}Z`} fill="#c9dccd" opacity=".5" />
      <path d={`M${X(-w(60))} ${Y(70)}H${X(w(60))}V${Y(76)}H${X(-w(60))}Z`} fill="#1a2620" />
      {[-1, 1].flatMap((side) => [-38, 30].map((dz) => (
        <path key={`${side}${dz}`} d={`M${X(side * 14)} ${Y(dz - 20)}H${X(side * 58)}L${X(side * 60)} ${Y(dz + 18)}H${X(side * 14)}Z`} fill="#efe6d2" opacity=".88" />
      )))}
      <path d={`M${X(-8)} ${Y(-14)}H${X(8)}V${Y(4)}H${X(-8)}Z`} fill="#2f7a5a" />
      <path d={`M${X(-4)} ${Y(-14)}L${X(-6)} ${Y(-28)}M${X(3)} ${Y(-14)}L${X(5)} ${Y(-30)}`} stroke="#e3b25c" strokeWidth={2.5 * k} strokeLinecap="round" />
    </g>
  );
}

// 한 줄의 모둠들: 책상 → 안쪽 두 명 → 바깥쪽 두 명 순으로 겹칩니다
function GroupRow({ row, first, act }) {
  const light = useId().replace(/:/g, '');
  return (
    <svg className={`lp-class__layer lp-class__layer--${row.depth}`} viewBox="0 0 1600 900" fill="none" aria-hidden="true">
      <defs>
        {/* 화면 빛이 머리와 어깨 위쪽 가장자리에만 걸립니다 */}
        <linearGradient id={light} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f6e7c4" stopOpacity=".95" /><stop offset=".55" stopColor="#f6e7c4" stopOpacity=".12" /><stop offset="1" stopColor="#f6e7c4" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${light}b`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f6e7c4" stopOpacity=".3" /><stop offset=".22" stopColor="#0e1513" stopOpacity=".12" /><stop offset="1" stopColor="#0e1513" stopOpacity=".7" /></linearGradient>
        <linearGradient id="lpDeskLight" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f6e7c4" stopOpacity=".14" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
      </defs>
      {row.xs.map((cx, i) => (
        <g key={cx}>
          <GroupDesk cx={cx} cy={row.cy} k={row.k} />
          {seatGroup(cx, row.cy, row.k, first + i).map((kid, j) => <Student key={j} kid={kid} act={act} light={light} delay={.15 + (i * 4 + j) * .05} />)}
        </g>
      ))}
    </svg>
  );
}

// 말풍선: 왼쪽 위 기준 자리(장면 폭·높이의 %)
const TALK = [
  { text: '합이 7이면 1, 2, 4?', left: 33, top: 67 },
  { text: '색은 노랑, 파랑 두 가지야', left: 52, top: 55 },
  { text: '도형도 두 종류! 맞네!', left: 76, top: 67 },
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
            aria-label="교실 앞 화면에 뜬 삼색 금고 게임을 보며 네 명씩 마주 보고 모둠 책상에 앉은 학생들이 의견을 나누는 모습">
            <div className="lp-class__wall" />
            <div className="lp-class__glow" />
            <div className="lp-class__glow lp-class__glow--gold" />
            <div className="lp-class__screen">
              {ACTS.map(({ shot }, i) => (
                <img key={shot} src={`/landing/${shot}.webp`} alt="" className={i <= act ? 'is-on' : ''} />
              ))}
            </div>
            {ROWS.map((row, i) => <GroupRow key={row.depth} row={row} first={i * 3} act={act} />)}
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
