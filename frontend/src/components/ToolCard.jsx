import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCount, isLinkTool, linkHost, toolLevels, toolSubjects, toolSummary } from '../utils/tools';
import { AssessMarks } from './Assessment';
import Author from './Author';
import Cover from './Cover';
import GameFacts from './GameFacts';
import GameIntro from './GameIntro';
import RunButton from './RunButton';
import { BookmarkIcon } from './Icons';
import { useCounts } from '../lib/counts';
import { LEVEL_COLORS, SUBJECT_COLORS } from '../constants/filters';

// 카드의 학교급·과목 글자를 누르면 게임 목록을 그 조건으로 다시 보여 줍니다.
const categoryLink = (key, value) => `/main?${new URLSearchParams({ [key]: value })}`;
const scrollToArchive = () => setTimeout(() => document.getElementById('archive')?.scrollIntoView({ behavior: 'smooth' }), 50);

export default function ToolCard({ tool, saved, onToggleSave }) {
  const [intro, setIntro] = useState(false);
  const { saves } = useCounts(tool);
  const whoseSide = tool.id === 'whose-side';
  const levels = toolLevels(tool).join(' · ');
  const subjects = toolSubjects(tool).join(' · ');
  const studio = tool.id.startsWith('studio-');
  if (whoseSide || tool.isGame || studio) {
    const tags = [
      ...toolLevels(tool).map(value => ['level', value, LEVEL_COLORS[value]]),
      ...toolSubjects(tool).map(value => ['subject', value, SUBJECT_COLORS[value]]),
    ];
    return <article className="show-card">
      <Link className="show-cover" aria-label={tool.title+' 소개'} to={'/tools/'+tool.id}>
        {studio ? <Cover tool={tool}/> : <>
          <Cover tool={{...tool, title:''}}/>
          <span className="show-strip">{whoseSide ? 'whose side?' : tool.title}<small>{toolSummary(tool)}</small></span>
        </>}
      </Link>
      <button type="button" className="save-btn show-save" aria-pressed={saved}
        aria-label={`${tool.title} ${saved ? '저장 취소' : '저장'} (저장 ${formatCount(saves)})`}
        onClick={()=>onToggleSave(tool.id)}>
        <BookmarkIcon/>
        <span aria-hidden="true">{formatCount(saves)}</span>
      </button>
      <div className="show-info">
        <ul className="show-tags">
          {tags.map(([key, value, color]) => <li key={key+value}>
            <Link className="show-tag" style={{'--c': color || '#475569'}} to={categoryLink(key, value)}
              title={`${value} 게임만 보기`} onClick={scrollToArchive}>{value}</Link>
          </li>)}
          <li className="show-tags__assess"><AssessMarks tool={tool}/></li>
        </ul>
        {!whoseSide && !studio && tool.author && <span className="show-author"><Author tool={tool}/></span>}
      </div>
      <GameFacts tool={tool} compact/>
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
          {subjects} · <Author tool={tool} />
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
