import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCount, isLinkTool, linkHost, toolLevels, toolSubjects, toolSummary } from '../utils/tools';
import { AssessMarks } from './Assessment';
import Cover from './Cover';
import GameFacts from './GameFacts';
import GameIntro from './GameIntro';
import RunButton from './RunButton';
import { BookmarkIcon } from './Icons';

export default function ToolCard({ tool, saved, onToggleSave }) {
  const [intro, setIntro] = useState(false);
  const whoseSide = tool.id === 'whose-side';
  const levels = toolLevels(tool).join(' · ');
  const subjects = toolSubjects(tool).join(' · ');
  const studio = tool.id.startsWith('studio-');
  if (whoseSide || tool.isGame || studio) {
    const topic = whoseSide ? '역할 추리 토론' : studio ? tool.desc.split(' · ')[0] : tool.author;
    return <article className="show-card">
      <Link className="show-cover" aria-label={tool.title+' 소개'} to={'/tools/'+tool.id}>
        {studio ? <Cover tool={tool}/> : <>
          <Cover tool={{...tool, title:''}}/>
          <span className="show-strip">{whoseSide ? 'whose side?' : tool.title}<small>{toolSummary(tool)}</small></span>
        </>}
      </Link>
      <AssessMarks tool={tool}/>
      <button type="button" className="save-btn" aria-label={tool.title+(saved?' 저장 취소':' 저장')} aria-pressed={saved}
        onClick={()=>onToggleSave(tool.id)}><BookmarkIcon/></button>
      <div className="show-info">
        <strong>{topic}</strong>
        <span>{levels} / {subjects}</span>
      </div>
      <GameFacts tool={tool}/>
      {(tool.standard || tool.unit) && <div className="game-standard">{tool.standard?.code} {tool.unit || tool.standard?.area}</div>}
      <div className="show-actions">
        <RunButton tool={tool} className="show-launch"/>
        <button type="button" aria-haspopup="dialog" onClick={()=>setIntro(true)}>게임 소개</button>
      </div>
      {intro && <GameIntro tool={tool} onClose={()=>setIntro(false)}/>}
    </article>;
  }
  return (
    <article className="card">
      <Link to={`/tools/${tool.id}`} className="card__thumb" aria-label={`${tool.title} 열기`}>
        <span className="card__level">{levels}</span>
        {!tool.hasHtml && !tool.url && <span className="card__run">예시</span>}
        {tool.hasHtml && <span className="card__run">바로 실행</span>}
        {isLinkTool(tool) && <span className="card__run card__run--link">링크</span>}
        <Cover tool={tool} />
      </Link>
      <div className="card__body">
        <span className="card__subject">
          {subjects} · {tool.author || '익명'}
        </span>
        <h3>
          <Link to={`/tools/${tool.id}`} className="card__title-link">
            {tool.title}
          </Link>
        </h3>
        <p>{tool.desc}</p>
        {isLinkTool(tool) && <span className="card__host">{linkHost(tool.url)} ↗</span>}
      </div>
      <div className="card__foot">
        <span className="card__stat">
          사용 {formatCount(tool.uses)}회
        </span>
        <div className="card__actions">
          <button
            type="button"
            className="save-btn"
            aria-pressed={saved}
            aria-label={saved ? `${tool.title} 저장 취소` : `${tool.title} 저장`}
            onClick={() => onToggleSave(tool.id)}
          >
            <BookmarkIcon />
          </button>
          <Link to={`/tools/${tool.id}`} className="more-link">
            자세히
          </Link>
        </div>
      </div>
    </article>
  );
}
