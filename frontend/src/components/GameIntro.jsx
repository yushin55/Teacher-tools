import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { countView } from '../lib/counts';
import { getToken } from '../lib/storage';
import { toolLevels, toolSubjects, toolSummary } from '../utils/tools';
import { AssessMarks, canAssess } from './Assessment';
import Author from './Author';
import Cover from './Cover';
import GameAbout from './GameAbout';
import GameFacts from './GameFacts';
import RunButton from './RunButton';

// '게임 소개'를 누르면 뜨는 간단한 소개 창. 소개 영상·수업 목표 등은 '자세히 보기'(/tools/:id)에 있습니다.
export default function GameIntro({ tool, onClose }) {
  const dialog = useRef(null);
  const studio = tool.id.startsWith('studio-');

  useEffect(() => {
    const el = dialog.current;
    if (!el.open) el.showModal();
    if (tool.status === 'published' && !getToken(tool.id)) countView(tool.id);
  }, [tool.id, tool.status]);

  return createPortal(
    <dialog
      ref={dialog}
      className="game-intro"
      aria-labelledby="game-intro-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <div className="game-intro__art">
        <Cover tool={{ ...tool, title: '' }} plain />
        <button type="button" className="game-intro__close" aria-label="닫기" onClick={() => dialog.current.close()}>
          ✕
        </button>
      </div>
      <div className="game-intro__body">
        <span className="game-intro__meta">{toolLevels(tool).join(' · ')} / {toolSubjects(tool).join(' · ')}{tool.ownerId && <> · <Author tool={tool} /></>}</span>
        <h2 id="game-intro-title">{tool.title}</h2>
        <strong>{toolSummary(tool)}</strong>
        {/* 기본 게임 설명의 첫 문장은 '주제 · 참여 방식 · 시간'이라 아래 인원 줄과 겹칩니다. */}
        {tool.desc !== toolSummary(tool) && <p>{tool.about?.story || (studio ? tool.desc.split('. ').slice(1).join('. ') : tool.desc)}</p>}
        <GameAbout tool={tool} />
        {(tool.standard || tool.unit) && <span className="game-standard">{tool.standard?.code} {tool.unit || tool.standard?.area}</span>}
        <GameFacts tool={tool} />
        <div className="game-intro__assess">
          <AssessMarks tool={tool} />
          {canAssess(tool) && <span>평가 요소 · {tool.assessment.criteria.map((c) => c.name).join(', ')}</span>}
        </div>
        <div className="game-intro__actions">
          {(tool.hasHtml || tool.url) && <RunButton tool={tool} />}
          {tool.hasWorksheet && <Link to={`/tools/${tool.id}/sheet`} className="btn btn--line">학습지 인쇄</Link>}
          <Link to={`/tools/${tool.id}`} className="btn btn--line">자세히 보기</Link>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
