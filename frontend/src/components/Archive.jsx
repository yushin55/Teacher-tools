import { Link } from 'react-router-dom';
import { ALL, LEVELS, SORTS, SUBJECTS } from '../constants/filters';
import ToolCard from './ToolCard';

// 수업 도구 목록: 학교급 탭 + 교과 칩 + 정렬 + 카드
export default function Archive({
  tools,
  loading,
  error,
  onRetry,
  filters,
  onChangeFilter,
  onReset,
  saved,
  onToggleSave,
}) {
  const { level, subject, sort, query } = filters;
  const isFiltered = level !== ALL || subject !== ALL || query.trim() !== '';

  return (
    <section id="archive" className="archive">
      <div className="container section">
        <div className="section__head">
          <div>
            <span className="eyebrow">CLASSROOM TOOLS</span>
            <h2>지금 많이 쓰이는 수업 도구</h2>
          </div>
          <span className="note">아래 자료와 숫자는 화면 구성을 위한 예시입니다</span>
        </div>

        <div className="level-tabs" role="group" aria-label="학교급">
          {LEVELS.map((lv) => (
            <button key={lv} type="button" aria-pressed={level === lv} onClick={() => onChangeFilter({ level: lv })}>
              {lv}
            </button>
          ))}
        </div>

        <div className="filter-row">
          <div className="chips" role="group" aria-label="교과">
            {SUBJECTS.map((sb) => (
              <button
                key={sb}
                type="button"
                aria-pressed={subject === sb}
                onClick={() => onChangeFilter({ subject: sb })}
              >
                {sb}
              </button>
            ))}
          </div>
          <div className="sorts" role="group" aria-label="정렬">
            {SORTS.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={sort === s.key}
                onClick={() => onChangeFilter({ sort: s.key })}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="count-row">
          <span>
            {query.trim() && <>‘{query.trim()}’ 검색 결과 · </>}총 <strong>{tools.length}</strong>개
          </span>
          {isFiltered && (
            <button type="button" className="link-btn" onClick={onReset}>
              조건 초기화
            </button>
          )}
        </div>

        {loading && <div className="empty">수업 도구를 불러오는 중입니다…</div>}

        {!loading && error && (
          <div className="empty">
            <strong>수업 도구를 불러오지 못했습니다</strong>
            <span>백엔드 서버가 켜져 있는지 확인해 주세요. ({error.message})</span>
            <button type="button" className="btn btn--line btn--sm" onClick={onRetry}>
              다시 불러오기
            </button>
          </div>
        )}

        {!loading && !error && tools.length === 0 && (
          <div className="empty">
            <strong>조건에 맞는 수업 도구가 아직 없습니다</strong>
            <span>처음 올리는 선생님이 되어 주세요.</span>
            <Link to="/upload" className="btn btn--dark btn--sm">
              자료 올리기
            </Link>
          </div>
        )}

        <div className="card-grid">
          {tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              saved={saved.has(tool.id)}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
