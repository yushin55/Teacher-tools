import { useMemo } from 'react';
import { SUBJECTS } from '../constants/filters';
import { useReveal } from '../hooks/useReveal';
import RollingNumber from './RollingNumber';

// 첫 화면 아래의 한 문장 + 숫자 + 교과별 막대.
//   문장은 한 줄씩 흐림이 걷히며 떠오르고, 숫자는 자리마다 굴러가며 맞춰지고,
//   막대는 아래에서 위로 자랍니다. 숫자와 막대는 지금 공개된 자료 목록(/api/tools)에서 계산합니다.
const LINES = ['혼자 만든 수업 도구가', '다른 교실에서', '다시 쓰입니다'];

export default function Intro({ tools }) {
  const [ref, shown] = useReveal({ threshold: 0.3 });

  const stats = useMemo(
    () => ({
      count: tools.length,
      uses: tools.reduce((sum, t) => sum + (t.uses || 0), 0),
      subjects: new Set(tools.map((t) => t.subject)).size,
    }),
    [tools],
  );

  const bars = useMemo(() => {
    const rows = SUBJECTS.slice(1).map((subject) => ({
      subject,
      count: tools.filter((t) => t.subject === subject).length,
    }));
    const max = Math.max(1, ...rows.map((r) => r.count));
    return rows.map((r) => ({ ...r, ratio: r.count / max }));
  }, [tools]);

  return (
    <section className="intro" aria-labelledby="intro-title">
      <div ref={ref} className={`container intro__inner${shown ? ' is-in' : ''}`}>
        <h2 id="intro-title" className="intro__title">
          {LINES.map((line, i) => (
            <span key={line} className="reveal-line" style={{ '--i': i }}>
              {line}
            </span>
          ))}
        </h2>
        <p className="intro__desc reveal-line" style={{ '--i': LINES.length }}>
          선생님들이 공유한 수업 도구를 교과별로 살펴보세요.
        </p>

        <div className="intro__board reveal-line" style={{ '--i': LINES.length + 1 }}>
          <dl className="intro__stats">
            {[
              ['공유된 수업 도구', stats.count, '개'],
              ['누적 실행', stats.uses, '회'],
              ['교과', stats.subjects, '개'],
            ].map(([label, value, unit]) => (
              <div key={label} className="intro__stat">
                <dt>{label}</dt>
                <dd>
                  <RollingNumber value={value} unit={unit} active={shown} />
                </dd>
              </div>
            ))}
          </dl>

          <figure className="bars">
            <figcaption>교과별로 공유된 수업 도구</figcaption>
            <ul className="bars__list">
              {bars.map((b, i) => (
                <li key={b.subject} style={{ '--h': b.ratio, '--i': i }}>
                  <span className="bars__n">{b.count}</span>
                  <span className="bars__track">
                    <span className="bars__fill" />
                  </span>
                  <span className="bars__label">{b.subject}</span>
                </li>
              ))}
            </ul>
          </figure>
        </div>
        <span className="note intro__note reveal-line" style={{ '--i': LINES.length + 2 }}>
          지금 공개된 자료 기준 · 예시 자료의 숫자가 포함돼 있습니다
        </span>
      </div>
    </section>
  );
}
