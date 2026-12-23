import { useReveal } from '../hooks/useReveal';

// 줄 단위로 나눈 문장. lines 는 줄 단위 배열입니다.
// 보일 때 is-on 이 붙습니다(show 를 넘기면 그 값, 아니면 화면에 들어올 때). 흐림 효과는 쓰지 않습니다.
export default function Words({ as: Tag = 'h2', lines, show, className = '', ...rest }) {
  const [ref, seen] = useReveal({ threshold: 0.35 });
  let n = 0;
  return (
    <Tag ref={ref} className={`lp-words ${className}${(show ?? seen) ? ' is-on' : ''}`} {...rest}>
      {lines.map((line) => (
        <span key={line} className="lp-words__line">
          {line.split(' ').map((word, i) => (
            <span key={i}>
              {i > 0 && ' '}
              <span className="lp-words__word" style={{ '--n': n++ }}>{word}</span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}
