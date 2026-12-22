import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LEVELS, SORTS } from '../constants/filters';
import CategoryChoices from './CategoryChoices';
import ToolCard from './ToolCard';

// 카드 목록은 처음에 MAX_ROWS 줄까지만 보여 주고, '전체 보기'로 펼칩니다.
const MAX_ROWS = 3;

// 카드 격자의 지금 열 수 (화면 폭에 따라 auto-fill 로 바뀜)
function useGridColumns(ref) {
  const [columns, setColumns] = useState(4);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const count = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length;
      setColumns(Math.max(1, count));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return columns;
}

// 수업 도구 목록: 학교급 탭 + 교과 칩 + 정렬 + 카드
export default function Archive({
  children,
  tools,
  subjects,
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
  const isFiltered = level.length || subject.length || query.trim() !== '' || Boolean(filters.format);

  const gridRef = useRef(null);
  const columns = useGridColumns(gridRef);
  const limit = columns * MAX_ROWS;
  // 조건이 바뀌면 다시 접힌 상태로 (펼친 조건을 기억해 두고 비교)
  const filterKey = JSON.stringify(filters);
  const [openKey, setOpenKey] = useState(null);
  const expanded = openKey === filterKey;
  const visible = expanded ? tools : tools.slice(0, limit);

  const collapse = () => {
    setOpenKey(null);
    document.getElementById('archive')?.scrollIntoView();
  };

  return (
    <section id="archive" className="archive">
      <div className="container section">
        {children ?? <div className="section__head">
          <div>
            <span className="eyebrow">CLASSROOM TOOLS</span>
            <h2>지금 많이 쓰이는 수업 도구</h2>
          </div>
          <Link to="/main" className="btn btn--line btn--sm">공유 자료실로 이동</Link>
        </div>}

        <CategoryChoices className="level-tabs" label="학교급" options={LEVELS.slice(1)}
          selected={level} onChange={value => onChangeFilter({ level: value })} />

        <div className="filter-row">
          <CategoryChoices label="교과" options={subjects} selected={subject}
            onChange={value => onChangeFilter({ subject: value })} />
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
          {Boolean(isFiltered) && (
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

        <div className="card-grid" ref={gridRef}>
          {visible.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              saved={saved.has(tool.id)}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>

        {tools.length > limit && (
          <div className="more-row">
            {expanded ? (
              <button type="button" className="more-btn" onClick={collapse}>
                접기
              </button>
            ) : (
              <button type="button" className="more-btn" onClick={() => setOpenKey(filterKey)}>
                전체 {tools.length}개 보기 <span aria-hidden="true">↓</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
