import { Link } from 'react-router-dom';
import { formatCount } from '../utils/tools';
import { BookmarkIcon } from './Icons';
import Thumb from './Thumb';

export default function ToolCard({ tool, saved, onToggleSave }) {
  return (
    <article className="card">
      <div className="card__thumb">
        <span className="card__level">{tool.level}</span>
        {tool.badge && <span className="card__badge">{tool.badge}</span>}
        {tool.hasHtml && <span className="card__run">바로 실행</span>}
        <Thumb thumb={tool.thumb} />
      </div>
      <div className="card__body">
        <span className="card__subject">
          {tool.subject} · {tool.author || tool.tool}
        </span>
        <h3>
          <Link to={`/tools/${tool.id}`} className="card__title-link">
            {tool.title}
          </Link>
        </h3>
        <p>{tool.desc}</p>
      </div>
      <div className="card__foot">
        <span className="card__stat">
          사용 {formatCount(tool.uses)} · 리믹스 {formatCount(tool.remixes)}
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
