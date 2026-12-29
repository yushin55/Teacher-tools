import { useId } from 'react';
import { LinkedText } from '../aiclass/PostParts';
import { CATEGORIES, dateOf, LABELS, SCHOOLS, splitHeadings, writerOf } from './board';
import '../aiclass/aiclass.css'; // 제목줄, 탭, 본문은 AI 교육과 같은 모양을 씁니다
import './board.css';

export const Tag = ({ category }) => <span className={`bd-tag bd-tag--${CATEGORIES[category]?.group ?? category} bd-tag--${category}`}>{LABELS[category] ?? '글'}</span>;

export function Meta({ post }) {
  return (
    <span className="bd-meta">
      <b className={post.official ? 'bd-official' : undefined}>{writerOf(post)}</b>
      <time dateTime={post.createdAt}>{dateOf(post.createdAt)}</time>
      <span>조회 {post.views.toLocaleString()}</span>
      <span>댓글 {post.comments.toLocaleString()}</span>
    </span>
  );
}

// '■ 항목' 줄(기본 틀)은 소제목으로 보여 줍니다
export function BoardBody({ text }) {
  return (
    <div className="ai-body">
      {splitHeadings(text).map((part, i) => (i % 2 ? <h3 key={i}>{part.slice(2)}</h3> : part.trim() && <p key={i}><LinkedText text={part.trim()} /></p>))}
    </div>
  );
}

// 이름 대신 보이는 글쓴이 정보. value 는 { school, subject }
export function WriterFields({ value, onChange }) {
  const list = useId();
  return (
    <div className="bd-writer">
      <label className="field">
        <span className="field__label">학교</span>
        <select required value={value.school} onChange={(e) => onChange({ ...value, school: e.target.value })}>
          <option value="" disabled>선택</option>
          {Object.keys(SCHOOLS).map((school) => <option key={school}>{school}</option>)}
        </select>
      </label>
      <label className="field">
        <span className="field__label">과목</span>
        <input required maxLength={20} list={list} autoComplete="off" placeholder="예: 영어, 통합사회" value={value.subject}
          onChange={(e) => onChange({ ...value, subject: e.target.value })} />
        <datalist id={list}>{(SCHOOLS[value.school] ?? []).map((subject) => <option key={subject} value={subject} />)}</datalist>
      </label>
    </div>
  );
}
