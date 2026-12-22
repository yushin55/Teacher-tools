import { useId } from 'react';

// 대표 이미지가 없는 수업 도구의 표지.
// 흰색·하늘색 바탕에 도구의 색(thumb.color)으로 빛이 번지고, 도구 종류(thumb.kind)에 맞는 그림이
// 오른쪽 위에 빛나며, 왼쪽 아래에 학교급 · 교과와 제목이 명조로 놓입니다.
// title 을 비우면 그림만 그립니다 (자료 올리기의 모양 고르기).
// 새 종류를 추가하려면 MOTIFS 에 함수를 하나 더 넣고, 백엔드 schemas.py 의 ThumbKind 에도 추가하세요.

const INK = '#0f2540'; // 선·글자 (짙은 남색, 옅게 써서 하늘색 바탕에 얹음)

// c: 도구 색, fill: 위→아래로 옅어지는 도구 색 그라디언트 주소
const MOTIFS = {
  timer: ({ c }) => {
    const r = 54;
    const len = 2 * Math.PI * r;
    return (
      <>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={240 + Math.cos(a) * 66}
              y1={78 + Math.sin(a) * 66}
              x2={240 + Math.cos(a) * (i % 3 ? 70 : 74)}
              y2={78 + Math.sin(a) * (i % 3 ? 70 : 74)}
              stroke={INK}
              strokeOpacity=".3"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}
        <circle cx="240" cy="78" r={r} fill="none" stroke={INK} strokeOpacity=".08" strokeWidth="9" />
        <circle
          cx="240"
          cy="78"
          r={r}
          fill="none"
          stroke={c}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${len * 0.68} ${len}`}
          transform="rotate(-90 240 78)"
        />
        <text x="240" y="86" textAnchor="middle" fontSize="22" fontWeight="900" fill={INK} fontFamily="Georgia, serif">
          02:30
        </text>
      </>
    );
  },
  pie: ({ c, fill }) => {
    const r = 58;
    return (
      <>
        <circle cx="240" cy="80" r={r + 8} fill="none" stroke={c} strokeOpacity=".45" strokeWidth="1.2" />
        {Array.from({ length: 8 }, (_, i) => {
          const a1 = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const a2 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2;
          const d = `M240 80 L${240 + r * Math.cos(a1)} ${80 + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${
            240 + r * Math.cos(a2)
          } ${80 + r * Math.sin(a2)} Z`;
          return (
            <path
              key={i}
              d={d}
              fill={i < 3 ? fill : INK}
              fillOpacity={i < 3 ? 1 : 0.04}
              stroke={INK}
              strokeOpacity=".22"
              strokeWidth="1"
            />
          );
        })}
      </>
    );
  },
  wave: ({ c }) => (
    <>
      {[40, 80, 120].map((y) => (
        <line key={y} x1="150" y1={y} x2="318" y2={y} stroke={INK} strokeOpacity=".07" />
      ))}
      {[190, 230, 270].map((x) => (
        <line key={x} x1={x} y1="12" x2={x} y2="150" stroke={INK} strokeOpacity=".07" />
      ))}
      <path
        d="M150 118 C 175 30, 200 30, 225 92 S 278 158, 318 52"
        fill="none"
        stroke={INK}
        strokeOpacity=".22"
        strokeWidth="1.5"
        strokeDasharray="4 5"
      />
      <path d="M150 104 C 172 20, 198 22, 222 80 S 272 150, 318 34" fill="none" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="222" cy="80" r="11" fill={c} fillOpacity=".18" />
      <circle cx="222" cy="80" r="5" fill={c} />
    </>
  ),
  bars: ({ fill }) => {
    const heights = [38, 60, 48, 86, 72, 112];
    return (
      <>
        <line x1="168" y1="140" x2="314" y2="140" stroke={INK} strokeOpacity=".25" />
        {heights.map((h, i) => (
          <rect key={i} x={174 + i * 23} y={140 - h} width="14" height={h} rx="3" fill={fill} />
        ))}
        <polyline
          points={heights.map((h, i) => `${181 + i * 23},${132 - h}`).join(' ')}
          fill="none"
          stroke={INK}
          strokeOpacity=".55"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />
      </>
    );
  },
  cards: ({ c }) => (
    <>
      {[
        [-14, 0.03],
        [-5, 0.05],
      ].map(([deg, op]) => (
        <rect
          key={deg}
          x="186"
          y="44"
          width="104"
          height="70"
          rx="10"
          fill={INK}
          fillOpacity={op}
          stroke={INK}
          strokeOpacity=".16"
          transform={`rotate(${deg} 238 79)`}
        />
      ))}
      <g transform="rotate(6 238 79)">
        <rect x="186" y="44" width="104" height="70" rx="10" fill={c} fillOpacity=".16" stroke={c} strokeWidth="1.5" />
        <rect x="200" y="64" width="54" height="8" rx="4" fill={c} />
        <rect x="200" y="80" width="76" height="4" rx="2" fill={INK} fillOpacity=".35" />
        <rect x="200" y="90" width="44" height="4" rx="2" fill={INK} fillOpacity=".2" />
      </g>
    </>
  ),
  quiz: ({ c, fill }) => (
    <>
      {[0, 1, 2, 3].map((i) => {
        const x = 176 + (i % 2) * 70;
        const y = 22 + Math.floor(i / 2) * 56;
        const on = i === 1;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="62"
              height="46"
              rx="9"
              fill={on ? fill : INK}
              fillOpacity={on ? 1 : 0.04}
              stroke={on ? c : INK}
              strokeOpacity={on ? 1 : 0.16}
              strokeWidth={on ? 1.5 : 1}
            />
            {on ? (
              <path
                d={`M${x + 22} ${y + 24} l7 7 l13 -14`}
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <rect x={x + 14} y={y + 21} width="34" height="4" rx="2" fill={INK} fillOpacity=".25" />
            )}
          </g>
        );
      })}
    </>
  ),
  map: ({ c }) => (
    <>
      {[18, 32, 46, 60].map((r, i) => (
        <ellipse
          key={r}
          cx={244 + i * 3}
          cy={74 - i * 2}
          rx={r * 1.35}
          ry={r}
          fill="none"
          stroke={INK}
          strokeOpacity={0.14 - i * 0.025}
          transform={`rotate(-18 244 74)`}
        />
      ))}
      <path
        d="M160 142 C 196 126, 200 76, 240 78 S 292 40, 310 18"
        fill="none"
        stroke={c}
        strokeWidth="2.6"
        strokeDasharray="7 6"
        strokeLinecap="round"
      />
      <circle cx="240" cy="78" r="15" fill={c} fillOpacity=".2" />
      <circle cx="240" cy="78" r="6.5" fill={c} />
      <circle cx="190" cy="114" r="4.5" fill={c} fillOpacity=".75" />
      <circle cx="292" cy="38" r="4.5" fill={c} fillOpacity=".75" />
    </>
  ),
  notes: ({ c }) => (
    <>
      {[
        [196, 26, -8, 0.55],
        [246, 18, 6, 0.85],
        [276, 70, -5, 0.45],
        [212, 78, 4, 0.95],
        [256, 104, -10, 0.6],
      ].map(([x, y, deg, op], i) => (
        <g key={i} transform={`rotate(${deg} ${x + 19} ${y + 19})`}>
          <rect x={x} y={y} width="38" height="38" rx="4" fill={c} fillOpacity={op} />
          {i === 3 && (
            <>
              <rect x={x + 7} y={y + 12} width="24" height="3" rx="1.5" fill="#1b1408" fillOpacity=".5" />
              <rect x={x + 7} y={y + 20} width="16" height="3" rx="1.5" fill="#1b1408" fillOpacity=".35" />
            </>
          )}
        </g>
      ))}
    </>
  ),
};

export default function Poster({ thumb, title, level, subject }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const kind = thumb?.kind in MOTIFS ? thumb.kind : 'quiz';
  const color = thumb?.color || '#e6b85c';
  const Motif = MOTIFS[kind];
  const fill = `url(#f${uid})`;
  const meta = [level, subject].filter(Boolean).join(' · ');

  return (
    <div className="poster" style={{ '--tone': color }}>
      <svg className="poster__art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`b${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#e8f3ff" />
          </linearGradient>
          <radialGradient id={`g${uid}`} cx="76%" cy="32%" r="72%">
            <stop offset="0" stopColor={color} stopOpacity=".26" />
            <stop offset=".42" stopColor={color} stopOpacity=".08" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`f${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} />
            <stop offset="1" stopColor={color} stopOpacity=".2" />
          </linearGradient>
          <linearGradient id={`v${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".45" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#ffffff" stopOpacity=".94" />
          </linearGradient>
          <pattern id={`d${uid}`} width="11" height="11" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".7" fill={INK} fillOpacity=".07" />
          </pattern>
          <filter id={`glow${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <rect width="320" height="200" fill={`url(#b${uid})`} />
        <rect width="320" height="200" fill={`url(#g${uid})`} />
        <rect width="320" height="200" fill={`url(#d${uid})`} />
        <g filter={`url(#glow${uid})`} opacity=".35">
          <Motif c={color} fill={fill} />
        </g>
        <Motif c={color} fill={fill} />
        {title && <rect width="320" height="200" fill={`url(#v${uid})`} />}
      </svg>
      {title && (
        <div className="poster__text">
          {meta && <span className="poster__meta">{meta}</span>}
          <strong className="poster__title">{title}</strong>
        </div>
      )}
    </div>
  );
}
