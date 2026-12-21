import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookmarkIcon } from '../components/Icons';
import RemixPanel from '../components/RemixPanel';
import ReviewBox from '../components/ReviewBox';
import RunButton from '../components/RunButton';
import Thumb from '../components/Thumb';
import ToolCard from '../components/ToolCard';
import { STATUS_LABEL } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useSavedTools } from '../hooks/useSavedTools';
import { useTool } from '../hooks/useTool';
import { api } from '../lib/api';
import { getToken, removeMine } from '../lib/storage';
import { copyText } from '../utils/clipboard';
import { formatCount } from '../utils/tools';

// 다른 도구로 옮기면 화면 상태를 새로 시작하도록 id 를 key 로 씁니다.
export default function ToolDetailPage() {
  const { id } = useParams();
  return <ToolDetail key={id} id={id} />;
}

function ToolDetail({ id }) {
  const navigate = useNavigate();
  const { data: tool, setData: setTool, loading, error } = useTool(id);
  const remixes = useApiData(useCallback(() => api.getRemixes(id), [id]));
  const { saved, toggle: toggleSave } = useSavedTools();
  const [status, setStatus] = useState('');
  const [showRemix, setShowRemix] = useState(false);

  const token = getToken(id);
  const isMine = Boolean(token);

  if (loading) return <div className="container page"><div className="empty">불러오는 중입니다…</div></div>;
  if (error || !tool) {
    return (
      <div className="container page">
        <div className="empty">
          <strong>{error?.status === 404 ? '수업 도구를 찾을 수 없습니다' : '불러오지 못했습니다'}</strong>
          <span>{error?.status === 404 ? '삭제됐거나 아직 공개되지 않은 자료입니다.' : error?.message}</span>
          <Link to="/#archive" className="btn btn--line btn--sm">
            목록으로
          </Link>
        </div>
      </div>
    );
  }

  const copyPrompt = async () => {
    setStatus((await copyText(tool.prompt)) ? '프롬프트를 복사했습니다.' : '복사하지 못했습니다. 직접 선택해 복사해 주세요.');
  };

  const remove = async () => {
    if (!window.confirm(`'${tool.title}'을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      await api.deleteTool(tool.id, token);
      removeMine(tool.id);
      navigate('/my', { replace: true });
    } catch (err) {
      setStatus(err.message);
    }
  };

  const isPublished = tool.status === 'published';
  const isSaved = saved.has(tool.id);

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="위치">
        <Link to="/#archive">수업 도구</Link>
        <span aria-hidden="true">›</span>
        <span>
          {tool.level} · {tool.subject}
        </span>
      </nav>

      {isMine && (
        <div className={`owner-box owner-box--${tool.status}`}>
          <div className="owner-box__text">
            <strong>내가 올린 자료 · {STATUS_LABEL[tool.status]}</strong>
            <span>
              {tool.status === 'pending' && '점검에서 확인이 필요한 항목이 있어 운영자가 확인한 뒤 공개됩니다.'}
              {tool.status === 'rejected' && '공개되지 않았습니다. 아래 점검 결과를 보고 고쳐서 다시 올려 주세요.'}
              {tool.status === 'published' && '이 브라우저에서 수정·삭제할 수 있습니다.'}
            </span>
          </div>
          <div className="owner-box__actions">
            <Link to={`/upload?edit=${tool.id}`} className="btn btn--line btn--sm">
              수정
            </Link>
            <button type="button" className="btn btn--line btn--sm" onClick={remove}>
              삭제
            </button>
          </div>
        </div>
      )}
      {isMine && !isPublished && <ReviewBox review={tool.review} />}

      <div className="spot detail">
        <div className="spot__stage">
          <div className="spot__screen">
            <Thumb thumb={tool.thumb} />
          </div>
        </div>
        <div className="spot__info">
          <div className="spot__title">
            <span className="muted">
              {tool.level} · {tool.subject}
              {tool.badge && <span className="tag">{tool.badge}</span>}
            </span>
            <h1 className="detail__title">{tool.title}</h1>
            <p>{tool.desc}</p>
            <p className="detail__by">
              만든 사람 <strong>{tool.author || '익명'}</strong> · {tool.createdAt}
            </p>
            {tool.original && (
              <p className="detail__origin">
                <Link to={`/tools/${tool.original.id}`}>{tool.original.title}</Link> ({tool.original.author}
                )을(를) 리믹스했습니다
              </p>
            )}
          </div>

          <dl className="spot__stats">
            <div>
              <dt>제작 도구</dt>
              <dd>{tool.tool}</dd>
            </div>
            <div>
              <dt>사용</dt>
              <dd>{formatCount(tool.uses)}회</dd>
            </div>
            <div>
              <dt>리믹스</dt>
              <dd>{formatCount(tool.remixes)}회</dd>
            </div>
          </dl>

          <div className="spot__actions">
            <RunButton tool={tool} onUsed={setTool} onMessage={setStatus} />
            <button type="button" className="btn btn--line" onClick={copyPrompt}>
              프롬프트 복사
            </button>
            <button
              type="button"
              className="save-btn save-btn--line"
              aria-pressed={isSaved}
              aria-label={isSaved ? '저장 취소' : '저장'}
              title={isSaved ? '저장 취소' : '내 보관함에 저장'}
              onClick={() => toggleSave(tool.id)}
            >
              <BookmarkIcon />
            </button>
            <span role="status" className="status">
              {status}
            </span>
          </div>

          <div className="spot__prompt">
            <strong>만들 때 쓴 프롬프트</strong>
            <div className="prompt-box">{tool.prompt}</div>
          </div>
          {tool.memo && (
            <p className="spot__memo">
              <strong>제작자 메모</strong> <span>{tool.memo}</span>
            </p>
          )}

          {isPublished && (
            <div className="remix-cta">
              <div>
                <strong>우리 반에 맞게 고쳐 쓰기</strong>
                <p>프롬프트를 고쳐 새 버전으로 올리면 원작자 이름이 함께 남습니다.</p>
              </div>
              <div className="remix-cta__actions">
                <Link to={`/upload?remix=${tool.id}`} className="btn btn--dark btn--sm">
                  리믹스해서 올리기
                </Link>
                <button
                  type="button"
                  className="link-btn"
                  aria-expanded={showRemix}
                  onClick={() => setShowRemix((v) => !v)}
                >
                  AI에게 먼저 고쳐 달라고 하기
                </button>
              </div>
              {showRemix && <RemixPanel tool={tool} />}
            </div>
          )}
        </div>
      </div>

      {isPublished && (
        <section className="detail__remixes">
          <div className="info__head">
            <strong>이 도구를 리믹스한 자료</strong>
            <span className="note">{remixes.data.length}개</span>
          </div>
          {remixes.data.length === 0 ? (
            <p className="note detail__empty">아직 리믹스가 없습니다. 첫 번째로 고쳐 올려 보세요.</p>
          ) : (
            <div className="card-grid">
              {remixes.data.map((t) => (
                <ToolCard key={t.id} tool={t} saved={saved.has(t.id)} onToggleSave={toggleSave} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
