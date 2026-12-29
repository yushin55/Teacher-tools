// 실시간 대전에 쓰는 납작한 그림. 교실 화면(backend/app/sample_apps/strategy/scenes/<게임>.js)에 나오는 것과 모양·색이 같습니다.
// 글자로도 뜻이 전해지는 곳에만 쓰므로 그림에는 설명을 붙이지 않습니다.
const Svg = ({ box, name, children }) => <svg className={'mk ' + name} viewBox={box} aria-hidden="true">{children}</svg>;

const PAINT = ['#d2341f', '#2463c4', '#f0b21c']; // 빨강·파랑·노랑
export const ballColor = (c) => ({ '--c': PAINT[c], color: c === 2 ? '#1c2834' : '#fff' });

export const Block = ({ of: [n, color, shape] }) => <Svg box="0 0 100 100" name="mk-block">
  <path d={['M50 5A45 45 0 1 1 49.9 5Z', 'M50 5 96 92H4Z', 'M8 8H92V92H8Z'][shape]} fill={PAINT[color]} />
  <text x="50" y={shape === 1 ? 81 : 65} textAnchor="middle" fill={color === 2 ? '#1c2834' : '#fff'}>{n}</text>
</Svg>;

export const Key = ({ n }) => <Svg box="8 0 64 120" name="mk-key">
  <path d="M40 60v46M40 88h13M40 100h16" stroke="#dba543" strokeWidth="7" /><circle cx="40" cy="62" r="13" fill="none" stroke="#dba543" strokeWidth="7" />
  <path className="mk-tag" d="M12 4H68V56H12Z" /><circle cx="40" cy="11" r="4" fill="#0d0805" /><text x="40" y="45" textAnchor="middle">{n}</text>
</Svg>;

export const Shop = ({ i }) => <Svg box="0 0 40 40" name="mk-shop">{[
  <circle key="0" cx="20" cy="20" r="17" fill="#46dccb" />, <path key="1" d="M4 4H36V36H4Z" fill="#ff9a3c" />, <path key="2" d="M20 2 39 36H1Z" fill="#c893ff" />][i]}</Svg>;

export const Planet = ({ i }) => <Svg box="0 0 100 100" name="mk-planet">{[
  <g key="0"><circle cx="50" cy="50" r="34" fill="#e8a13c" /><path d="M18 40H82M17 54H83M22 68H78" stroke="#c57d1d" strokeWidth="6" /></g>,
  <g key="1"><circle cx="50" cy="50" r="30" fill="#d9574a" /><circle cx="41" cy="43" r="6" fill="#b53d33" /><circle cx="60" cy="58" r="8" fill="#b53d33" /></g>,
  <g key="2"><ellipse cx="50" cy="50" rx="48" ry="11" fill="none" stroke="#cfe7d8" strokeWidth="5" transform="rotate(-16 50 50)" /><circle cx="50" cy="50" r="27" fill="#58b08a" /><path d="M4 63Q50 66 96 37" fill="none" stroke="#cfe7d8" strokeWidth="5" /></g>][i]}</Svg>;

export const Fish = () => <Svg box="0 0 60 30" name="mk-fish"><path d="M2 15Q18-1 42 9L58 1Q53 15 58 29L42 21Q18 31 2 15Z" fill="currentColor" /></Svg>;

// 같은 그림을 n 개. 손님 수·땅 칸 수처럼 셀 수 있는 양을 그대로 보여 줍니다
export const People = ({ n }) => <span className="mk-people" aria-hidden="true">{Array.from({ length: n }, (_, k) => <Svg key={k} box="0 0 20 38" name="mk-man">
  <circle cx="10" cy="6" r="5.6" /><path d="M2 14H18V27H15V38H11V28H9V38H5V27H2Z" /></Svg>)}</span>;
export const Lots = ({ n }) => <span className="mk-lots" aria-hidden="true">{Array.from({ length: n }, (_, k) => <i key={k} />)}</span>;
export const Odds = ({ won, of }) => <span className="mk-odds" aria-hidden="true">{Array.from({ length: of }, (_, k) => <i key={k} className={k < won ? 'is-on' : ''} />)}</span>;
