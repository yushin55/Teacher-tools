import { Link } from 'react-router-dom';
import '../styles/plan.css';

// 게임 한 판으로 짜는 한 차시. 글은 backend/app/lessons.py 에 있고, 게임의 첫 화면·정리 화면·활동지와 같은 내용입니다.
export default function LessonPlan({ tool }) {
  const { lesson, memo } = tool;
  if (!lesson) return null;
  const [guide, question] = memo.split(' 정리 질문 · ');
  return (
    <section className="plan" aria-labelledby="plan-title">
      <div className="plan__head">
        <div>
          <h2 id="plan-title">이 게임으로 하는 한 차시</h2>
          <p>{lesson.goal}</p>
        </div>
        <Link to={`/tools/${tool.id}/sheet?type=record`} className="btn btn--line">게임 기록지 인쇄</Link>
      </div>
      <dl className="plan__table">
        <div>
          <dt>도입 <span>5분</span></dt>
          <dd>
            <strong>{lesson.warmup}</strong>
            {lesson.concepts.map(({ term, text }) => <p key={term}><b>{term}</b> {text}</p>)}
          </dd>
        </div>
        <div>
          <dt>게임 <span>약 {tool.minutes}분</span></dt>
          <dd><p>{guide}</p></dd>
        </div>
        <div>
          <dt>정리 <span>10분</span></dt>
          <dd>
            <strong>{lesson.check.q}</strong>
            <details><summary>답 보기</summary><p>{lesson.check.a}</p></details>
            {question && <p><b>함께 이야기하기</b> {question}</p>}
          </dd>
        </div>
      </dl>
      <p className="plan__note">도입 질문과 정리 문제는 게임의 첫 화면과 마지막 화면에도 나옵니다. 따로 자료를 준비하지 않아도 됩니다.</p>
    </section>
  );
}
