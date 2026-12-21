import { formatCount } from '../utils/tools';
import { BookmarkIcon } from './Icons';
import Thumb from './Thumb';

export default function ToolCard({ tool, saved, onToggleSave, onOpen }) {
  return (
    <article className="card">
      <div className="card__thumb">
        <span className="card__level">{tool.level}</span>
        {tool.badge && <span className="card__badge">{tool.badge}</span>}
        <Thumb thumb={tool.thumb} />
      </div>
      <div className="card__body">
        <span className="card__subject">
          {tool.subject} · {tool.tool}
        </span>
        <h3>{tool.title}</h3>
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
          <a
            href="#spotlight"
            className="more-link"
            onClick={() => onOpen(tool.id)}
          >
            자세히
          </a>
        </div>
      </div>
    </article>
  );
}
