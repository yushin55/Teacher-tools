import { useReveal } from '../hooks/useReveal';

// 낱말마다 흐림이 걷히며 차례로 나타나는 문장. lines 는 줄 단위 배열입니다.
// show 를 넘기면 그 값에 따라, 넘기지 않으면 화면에 들어올 때 나타납니다.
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
