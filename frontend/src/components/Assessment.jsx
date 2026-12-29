import { Link } from 'react-router-dom';
import { inquiryGames } from '../arena/inquiryGames';
import '../styles/assess.css';

export const canAssess = (tool) => Boolean(tool.assessment?.performance || tool.assessment?.record);

// 평가요소 O / X. 표지와 소개 창, 소개 페이지에서 함께 씁니다.
export function AssessMarks({ tool, className = '' }) {
  const items = [['수행평가', tool.assessment?.performance], ['생기부', tool.assessment?.record]];
  return (
    <span className={`assess-marks ${className}`} role="img"
      aria-label={`평가요소 ${items.map(([name, on]) => `${name} ${on ? '가능' : '불가'}`).join(', ')}`}>
      {items.map(([name, on]) => (
        <span key={name}>{name} <b className={on ? 'is-on' : ''}>{on ? 'O' : 'X'}</b></span>
      ))}
    </span>
  );
}

export function CriteriaTable({ criteria }) {
  return (
    <div className="criteria-wrap">
      <table className="criteria">
        <thead><tr><th>평가 요소</th><th>상</th><th>중</th><th>하</th></tr></thead>
        <tbody>
          {criteria.map((c) => (
            <tr key={c.name}><th scope="row">{c.name}</th><td>{c.high}</td><td>{c.mid || '—'}</td><td>{c.low || '—'}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// 소개 페이지의 '평가요소' 칸
export function AssessmentInfo({ tool }) {
  const a = tool.assessment;
  const game = tool.id.startsWith('studio-') && tool.id.slice(7);
  return (
    <section className="detail__tip assess-info">
      <h2>평가요소 <AssessMarks tool={tool} /></h2>
      {canAssess(tool) ? <>
        <p>{a.method}</p>
        {game && !inquiryGames.includes(game) && (
          <p>게임을 마친 뒤 <Link to={`/arena/${game}?write=1`}>학생 글 받기</Link>를 열면, 학생이 휴대폰으로 쓴 정리 글이 평가표에 학생별로 들어갑니다.</p>
        )}
        <CriteriaTable criteria={a.criteria} />
        <Link className="btn btn--line btn--sm" to={`/assess/${tool.id}`}>학생 평가표 열기</Link>
      </> : <p>수행평가나 생활기록부에 쓰도록 만든 자료가 아닙니다.</p>}
    </section>
  );
}
