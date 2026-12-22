import { useReveal } from '../hooks/useReveal';

// 교과서 → 게임 문제. 지면 두 쪽을 훑어 찾은 식이 게임 화면으로 옮겨 갑니다.
//   지면(textbook.webp)은 직접 만든 예시이고, 게임 화면(textbook-game.webp)은
//   그 지면을 PDF 로 만들어 교과서 연동에서 42~43쪽을 읽힌 뒤 시작한 실제 화면입니다.
// 숫자는 지면 안에서 식이 놓인 자리 (왼쪽, 위, 폭 %)
const FOUND = [
  ['6 + 3 × 7', 6, 74.1, 10.4], ['12 ÷ 4 + 8', 58.2, 19.8, 11.5], ['20 − 5 × 3', 58.2, 29.2, 11.6],
  ['9 + 18 ÷ 6', 58.2, 38.9, 11.5], ['7 × 4 − 9', 58.2, 48.4, 10.3],
];

export default function Textbook({ on, className = '' }) {
  const [ref, seen] = useReveal({ threshold: 0.5 });
  const active = on ?? seen;
  return (
    <div ref={ref} className={`tb ${className}${active ? ' is-on' : ''}`} role="img"
      aria-label="수학 교과서 42쪽과 43쪽에서 찾은 계산식 다섯 개가 셈 대장간 게임의 다섯 라운드 문제로 바뀌는 모습">
      <div className="tb__file"><b>PDF</b><span>수학 교과서.pdf</span><em>42~43쪽</em></div>
      <div className="tb__book">
        <img src="/landing/textbook.webp" alt="" />
        <i className="tb__scan" />
        {FOUND.map(([text, x, y, w], i) => {
          const place = { left: `${x}%`, top: `${y}%`, '--n': i };
          return (
            <span key={text}>
              <mark style={{ ...place, width: `${w}%` }} />
              <span className="tb__fly" style={{ ...place, '--dx': `${(59 - 3 - x * 0.62).toFixed(1)}cqw`, '--dy': `${(38 - 11 - y * 0.402).toFixed(1)}cqw` }}>{text}</span>
            </span>
          );
        })}
      </div>
      <div className="tb__game">
        <div><img src="/landing/textbook-game.webp" alt="" /></div>
        <span>찾은 식 5개로 5라운드</span>
      </div>
      <ol className="tb__steps"><li>교과서 올리기</li><li>쪽 범위 고르기</li><li>게임 문제로</li></ol>
    </div>
  );
}
