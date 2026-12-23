// 표지의 블록 캐릭터를 닮은 학생 얼굴. 이름(id)마다 늘 같은 모습이 나옵니다.
const SKIN = ['#f3c7a0', '#e9b48a', '#f0bd93', '#c98a5e'];
const HAIR = ['#2a1a14', '#4a2c1c', '#6b3a1e', '#1d1d26', '#8a4a22'];
export const COLORS = ['#e5533d', '#2f78c4', '#e3a92f', '#2f9a72', '#8a5ac0', '#e07a3a', '#2aa3b0', '#d65a8c'];
const STYLES = ['short', 'spiky', 'bob', 'tails', 'bun', 'cap', 'parted', 'curly'];

// 비슷한 이름도 서로 다르게 생기도록 끝에서 한 번 더 섞습니다.
export const hash = (text) => {
  let h = [...String(text)].reduce((a, c) => Math.imul(a ^ c.codePointAt(0), 16777619), 2166136261);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
};
export const colorOf = (id) => COLORS[hash(id) % COLORS.length];

function Hair({ style, hair, color }) {
  const top = <rect x="11" y="13" width="78" height="25" rx="11" fill={hair} />;
  switch (style) {
    case 'spiky': return <><path d="M14 30 18 8l12 13L36 3l12 16L58 2l6 18L78 7l3 23z" fill={hair} />{top}</>;
    case 'bob': return <><rect x="9" y="16" width="15" height="62" rx="7" fill={hair} /><rect x="76" y="16" width="15" height="62" rx="7" fill={hair} />{top}</>;
    case 'tails': return <><rect x="0" y="42" width="15" height="36" rx="7" fill={hair} /><rect x="85" y="42" width="15" height="36" rx="7" fill={hair} /><circle cx="10" cy="41" r="5" fill={color} /><circle cx="90" cy="41" r="5" fill={color} />{top}</>;
    case 'bun': return <><circle cx="50" cy="10" r="11" fill={hair} />{top}</>;
    case 'cap': return <><rect x="11" y="9" width="78" height="27" rx="13" fill={color} /><rect x="16" y="29" width="80" height="9" rx="4.5" fill={color} /><path d="M16 34h80" stroke="#0003" strokeWidth="2" /></>;
    case 'parted': return <>{top}<path d="M12 28h50L46 44 12 48z" fill={hair} /><path d="M62 28h27v18z" fill={hair} /></>;
    case 'curly': return <>{[18, 34, 50, 66, 82].map((x, i) => <circle key={x} cx={x} cy={i % 2 ? 17 : 21} r="13" fill={hair} />)}</>;
    default: return <>{top}<rect x="24" y="26" width="26" height="15" rx="6" fill={hair} transform="rotate(5 37 33)" /><rect x="50" y="26" width="24" height="14" rx="6" fill={hair} transform="rotate(-6 62 33)" /></>;
  }
}

export default function Face({ id, mood = 'smile', className = '', ...rest }) {
  const h = hash(id), skin = SKIN[h % 4], hair = HAIR[(h >>> 3) % 5], style = STYLES[(h >>> 6) % 8], color = colorOf(id);
  const dark = '#1c1512';
  return (
    <svg viewBox="0 0 100 100" className={`face ${className}`} aria-hidden="true" {...rest}>
      <rect x="6" y="50" width="12" height="18" rx="5" fill={skin} /><rect x="82" y="50" width="12" height="18" rx="5" fill={skin} />
      <rect x="13" y="19" width="74" height="74" rx="15" fill={skin} />
      <path d="M13 78v0a15 15 0 0 0 15 15h44a15 15 0 0 0 15-15v0c-6 6-68 6-74 0z" fill="#0001" />
      <Hair style={style} hair={hair} color={color} />
      <rect x="20" y="65" width="13" height="7" rx="3.5" fill="#e8705a" opacity=".38" /><rect x="67" y="65" width="13" height="7" rx="3.5" fill="#e8705a" opacity=".38" />
      {mood === 'joy' && <path d="M27 58q6.5-9 13 0M60 58q6.5-9 13 0" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" />}
      {mood === 'sleep' && <path d="M27 55q6.5 6 13 0M60 55q6.5 6 13 0" fill="none" stroke={dark} strokeWidth="4.5" strokeLinecap="round" />}
      {mood === 'smile' && <><rect x="29" y="47" width="9.5" height="15" rx="3.5" fill={dark} /><rect x="61.5" y="47" width="9.5" height="15" rx="3.5" fill={dark} /><rect x="34" y="49" width="3" height="4" rx="1" fill="#fff" /><rect x="66.5" y="49" width="3" height="4" rx="1" fill="#fff" /></>}
      {mood === 'wow' && <><rect x="25" y="44" width="18" height="20" rx="7" fill="#fff" /><rect x="57" y="44" width="18" height="20" rx="7" fill="#fff" /><rect x="30" y="49" width="8" height="11" rx="3" fill={dark} /><rect x="62" y="49" width="8" height="11" rx="3" fill={dark} /></>}
      <rect x="45.5" y="60" width="9" height="8" rx="3.5" fill="#0002" />
      {mood === 'joy' && <><rect x="36" y="72" width="28" height="14" rx="6" fill="#6a1b1d" /><rect x="40" y="73" width="20" height="4" rx="2" fill="#fff" /></>}
      {mood === 'wow' && <rect x="43" y="72" width="14" height="14" rx="6" fill="#6a1b1d" />}
      {(mood === 'smile' || mood === 'sleep') && <path d="M41 76q9 7 18 0" fill="none" stroke="#6a1b1d" strokeWidth="3.5" strokeLinecap="round" />}
    </svg>
  );
}
