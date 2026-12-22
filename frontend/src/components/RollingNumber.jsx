import { formatCount } from '../utils/tools';

const DIGITS = '0123456789'.split('');

// 숫자가 자리마다 위아래로 굴러가며 맞춰지는 표시 (슬롯머신처럼).
// active 가 false 면 모든 자리가 0 에 머물러 있다가, true 가 되면 왼쪽 자리부터 차례로 굴러갑니다.
export default function RollingNumber({ value, active, unit = '' }) {
  const text = formatCount(value);
  return (
    <span className="roll" role="img" aria-label={`${text}${unit}`}>
      {[...text].map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className="roll__digit" aria-hidden="true">
            <span
              className="roll__col"
              style={{ transform: `translateY(-${active ? Number(ch) * 10 : 0}%)`, transitionDelay: `${i * 90}ms` }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} className="roll__sep" aria-hidden="true">
            {ch}
          </span>
        ),
      )}
      {unit && (
        <span className="roll__unit" aria-hidden="true">
          {unit}
        </span>
      )}
    </span>
  );
}
