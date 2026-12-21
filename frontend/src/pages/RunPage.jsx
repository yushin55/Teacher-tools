import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApiData } from '../hooks/useApiData';
import { useTool } from '../hooks/useTool';
import { api } from '../lib/api';
import { getAdminKey, getToken } from '../lib/storage';

// 올린 HTML 을 설치 없이 실행하는 전체 화면 페이지.
//
// 보안: sandbox 에 allow-same-origin 을 주지 않아서 iframe 안의 코드는
// 쌤메이드 사이트의 저장소·쿠키·화면에 접근할 수 없는 별도 출처로 실행됩니다.
const SANDBOX = 'allow-scripts allow-forms allow-modals allow-popups allow-downloads';

export default function RunPage() {
  const { id } = useParams();
  const { data: tool, error: toolError } = useTool(id);
  const html = useApiData(
    useCallback(() => api.getToolHtml(id, { token: getToken(id), adminKey: getAdminKey() }), [id]),
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);
  const stageRef = useRef(null);
  const counted = useRef(false);

  useEffect(() => {
    if (tool?.title) document.title = `${tool.title} | 쌤메이드`;
    return () => {
      document.title = '쌤메이드 | 선생님이 만든 수업 도구 공유 커뮤니티';
    };
  }, [tool?.title]);

  // 한 번 열 때마다 사용 수 +1 (공개된 자료만)
  useEffect(() => {
    if (counted.current || tool?.status !== 'published' || !html.data) return;
    counted.current = true;
    api.countUse(id).catch(() => {});
  }, [id, tool?.status, html.data]);

  const fullscreen = () => stageRef.current?.requestFullscreen?.();

  const error = toolError || html.error;

  return (
    <div className="run">
      <header className="run__bar">
        <Link to={`/tools/${id}`} className="run__back">
          ← 자세히 보기
        </Link>
        <div className="run__title">
          <strong>{tool?.title ?? '불러오는 중…'}</strong>
          {tool && (
            <span className="muted">
              {tool.author} · {tool.level} {tool.subject}
            </span>
          )}
        </div>
        <div className="run__actions">
          <button type="button" className="btn btn--line btn--sm" onClick={() => setReloadKey((k) => k + 1)}>
            처음부터
          </button>
          <button type="button" className="btn btn--dark btn--sm" onClick={fullscreen}>
            전체 화면
          </button>
        </div>
      </header>

      <div className="run__stage" ref={stageRef}>
        {error && (
          <div className="empty run__message">
            <strong>{error.status === 404 ? '실행할 수 있는 자료가 아닙니다' : '불러오지 못했습니다'}</strong>
            <span>
              {error.status === 404
                ? '링크로 올린 자료이거나, 삭제·비공개된 자료입니다.'
                : error.message}
            </span>
            {tool?.url && (
              <a href={tool.url} target="_blank" rel="noopener noreferrer" className="btn btn--dark btn--sm">
                링크로 열기 ↗
              </a>
            )}
            <Link to={`/tools/${id}`} className="btn btn--line btn--sm">
              자세히 보기로 돌아가기
            </Link>
          </div>
        )}
        {!error && !html.data && <div className="empty run__message">불러오는 중입니다…</div>}
        {!error && html.data && (
          <iframe
            key={reloadKey}
            className="run__frame"
            title={tool?.title ?? '수업 도구'}
            sandbox={SANDBOX}
            srcDoc={html.data.html}
            allow="fullscreen; autoplay"
          />
        )}
      </div>
    </div>
  );
}
