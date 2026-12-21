// 수업 도구 미리보기(썸네일). 실제 스크린샷 대신 종류(kind)별 간단한 그림을 그립니다.
// 새 모양을 추가하려면 bodies 에 함수를 하나 더 넣고, 백엔드 schemas.py 의 ThumbKind 에도 추가하세요.

const GRAY = '#E4E4DF';
const LIGHT = '#F1F1EC';

const bodies = {
  quiz: (c) => (
    <>
      <rect x="10" y="4" width="100" height="12" rx="3" fill={LIGHT} />
      <rect x="22" y="8" width="56" height="4" rx="2" fill={GRAY} />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={i % 2 ? 62 : 10}
          y={i < 2 ? 24 : 46}
          width="48"
          height="18"
          rx="4"
          fill={i === 1 ? c : '#fff'}
          stroke={i === 1 ? c : GRAY}
        />
      ))}
    </>
  ),
  bars: (c) => (
    <>
      <line x1="10" y1="64" x2="110" y2="64" stroke={GRAY} />
      {[22, 38, 30, 50, 44].map((h, i) => (
        <rect key={i} x={16 + i * 19} y={64 - h} width="12" height={h} rx="2" fill={c} opacity={0.35 + i * 0.15} />
      ))}
    </>
  ),
  timer: (c) => (
    <>
      <circle cx="60" cy="35" r="26" fill="none" stroke={LIGHT} strokeWidth="8" />
      <circle
        cx="60"
        cy="35"
        r="26"
        fill="none"
        stroke={c}
        strokeWidth="8"
        strokeDasharray="120 164"
        strokeLinecap="round"
        transform="rotate(-90 60 35)"
      />
      <text x="60" y="39" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1A1A1A">
        02:30
      </text>
    </>
  ),
  cards: (c) => (
    <>
      <rect x="30" y="12" width="56" height="44" rx="5" fill={LIGHT} stroke={GRAY} transform="rotate(-8 58 34)" />
      <rect x="34" y="12" width="56" height="44" rx="5" fill="#fff" stroke={GRAY} transform="rotate(4 62 34)" />
      <rect x="32" y="14" width="56" height="44" rx="5" fill="#fff" stroke={c} strokeWidth="1.5" />
      <rect x="44" y="30" width="32" height="6" rx="3" fill={c} />
      <rect x="50" y="40" width="20" height="3" rx="1.5" fill={GRAY} />
    </>
  ),
  map: (c) => (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={`v${i}`} x1={14 + i * 23} y1="4" x2={14 + i * 23} y2="66" stroke={LIGHT} />
      ))}
      {[0, 1, 2].map((i) => (
        <line key={`h${i}`} x1="6" y1={14 + i * 21} x2="114" y2={14 + i * 21} stroke={LIGHT} />
      ))}
      <path d="M10 58 C 34 40, 50 52, 70 30 S 100 18, 112 12" fill="none" stroke={GRAY} strokeWidth="4" />
      {[
        [30, 46],
        [70, 30],
        [96, 18],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 1 ? 6 : 4} fill={c} opacity={i === 1 ? 1 : 0.55} />
      ))}
    </>
  ),
  pie: (c) => {
    const slices = 8;
    const r = 27;
    return (
      <>
        {Array.from({ length: slices }, (_, i) => {
          const a1 = (i / slices) * Math.PI * 2 - Math.PI / 2;
          const a2 = ((i + 1) / slices) * Math.PI * 2 - Math.PI / 2;
          const d = `M60 35 L${60 + r * Math.cos(a1)} ${35 + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${
            60 + r * Math.cos(a2)
          } ${35 + r * Math.sin(a2)} Z`;
          return <path key={i} d={d} fill={i < 3 ? c : '#fff'} stroke={i < 3 ? '#fff' : GRAY} />;
        })}
      </>
    );
  },
  notes: (c) => (
    <>
      <rect x="36" y="6" width="48" height="22" rx="3" fill={LIGHT} />
      <rect x="44" y="12" width="32" height="3" rx="1.5" fill={GRAY} />
      <rect x="44" y="19" width="24" height="3" rx="1.5" fill={GRAY} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={10 + i * 21}
          y={i % 2 ? 40 : 36}
          width="17"
          height="17"
          rx="2"
          fill={c}
          opacity={0.35 + (i % 3) * 0.25}
          transform={`rotate(${i % 2 ? 5 : -4} ${18 + i * 21} 46)`}
        />
      ))}
    </>
  ),
  wave: (c) => (
    <>
      <line x1="10" y1="35" x2="112" y2="35" stroke={GRAY} />
      <line x1="16" y1="4" x2="16" y2="66" stroke={GRAY} />
      <path d="M16 35 C 28 8, 40 8, 52 35 S 76 62, 88 35 S 106 14, 112 20" fill="none" stroke={c} strokeWidth="2.5" />
      <circle cx="52" cy="35" r="3.5" fill={c} />
    </>
  ),
};

export default function Thumb({ thumb }) {
  const kind = thumb?.kind in bodies ? thumb.kind : 'quiz';
  const color = thumb?.color || '#3B6EF5';
  return (
    <div className="thumb">
      <div className="thumb__screen">
        <div className="thumb__bar">
          <i />
          <i />
          <i />
        </div>
        <div className="thumb__body">
          <svg viewBox="0 0 120 70" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            {bodies[kind](color)}
          </svg>
        </div>
      </div>
    </div>
  );
}
