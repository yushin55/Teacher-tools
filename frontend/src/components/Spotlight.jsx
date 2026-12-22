import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';
import RunButton from './RunButton';
import Cover from './Cover';

const pad = (n) => String(n).padStart(2, '0');

export default function Spotlight({ items, onToolUpdate }) {
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState('');
  const tool = items[Math.min(index, items.length - 1)];

  useEffect(() => {
    setStatus('');
  }, [tool?.id]);

  if (!tool) return null;

  const move = (step) => setIndex((i) => (i + step + items.length) % items.length);

  return (
    <section id="spotlight" className="section container">
      <div className="section__head">
        <div>
          <span className="eyebrow">SPOTLIGHT</span>
          <h2>수업 도구 미리보기</h2>
        </div>
        <div className="spot-nav">
          <span className="spot-nav__count">
            {pad(index + 1)} / {pad(items.length)}
          </span>
          <button type="button" className="square-btn" aria-label="이전 수업 도구" onClick={() => move(-1)}>
            <ChevronLeftIcon />
          </button>
          <button type="button" className="square-btn" aria-label="다음 수업 도구" onClick={() => move(1)}>
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <div className="spot">
        <div className="spot__stage">
          <Link to={`/tools/${tool.id}`} className="spot__screen" aria-label={`${tool.title} 자세히 보기`}>
            <Cover tool={tool} />
          </Link>
        </div>
        <div className="spot__info">
          <div className="spot__title">
            <span className="muted">
              {tool.level} · {tool.subject} · {tool.author}
            </span>
            <h3>
              <Link to={`/tools/${tool.id}`} className="card__title-link">
                {tool.title}
              </Link>
            </h3>
            <p>{tool.desc}</p>
          </div>
          {tool.memo && (
            <p className="spot__memo">
              <strong>수업 활용 팁</strong> <span>{tool.memo}</span>
            </p>
          )}
          <div className="spot__actions">
            <RunButton tool={tool} onUsed={onToolUpdate} onMessage={setStatus} />
            <Link className="btn btn--line" to={`/tools/${tool.id}`}>자세히 보기</Link>
            <span role="status" className="status">
              {status}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
