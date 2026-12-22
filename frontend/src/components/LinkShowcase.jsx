import { Link } from 'react-router-dom';
import { useReveal } from '../hooks/useReveal';
import { api } from '../lib/api';
import { isLinkTool, linkHost } from '../utils/tools';
import Cover from './Cover';
import { ArrowRightIcon } from './Icons';

// 링크로 등록된 수업 사이트 모음. 대표 이미지 + 제목 + 설명 + 주소를 둥근 큰 카드로 보여 줍니다.
// 첫 번째 카드는 가로로 넓게, 마지막에는 '내 사이트 등록하기' 카드를 둡니다.
const MAX_ITEMS = 5;

function SiteCard({ tool, featured, index, onToolUpdate }) {
  const host = linkHost(tool.url);
  const open = () => {
    api.countUse(tool.id).then(onToolUpdate).catch(() => {});
  };
  return (
    <article className={`site-card reveal-line${featured ? ' site-card--featured' : ''}`} style={{ '--i': index }}>
      <Link to={`/tools/${tool.id}`} className="site-card__media" tabIndex={-1} aria-hidden="true">
        <Cover tool={tool} />
      </Link>
      <div className="site-card__body">
        <span className="site-card__meta">
          {tool.level} · {tool.subject}
          {tool.badge && <span className="tag">{tool.badge}</span>}
        </span>
        <h3>
          <Link to={`/tools/${tool.id}`} className="card__title-link">
            {tool.title}
          </Link>
        </h3>
        <p>{tool.desc}</p>
        <div className="site-card__foot">
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="site-card__link"
            onClick={open}
            aria-label={`${tool.title} 사이트 새 창으로 열기 (${host})`}
          >
            <span className="link-card__dot" aria-hidden="true" />
            {host}
            <span aria-hidden="true">↗</span>
          </a>
          <Link to={`/tools/${tool.id}`} className="more-link">
            자세히
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function LinkShowcase({ tools, onToolUpdate }) {
  const [ref, shown] = useReveal({ threshold: 0.1 });
  const sites = tools
    .filter(isLinkTool)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, MAX_ITEMS);

  return (
    <section id="links" className="section container showcase" aria-labelledby="showcase-title">
      <div className="section__head">
        <div>
          <span className="eyebrow">LINKED SITES</span>
          <h2 id="showcase-title">
            링크로 등록된
            <br />
            수업 사이트
          </h2>
        </div>
        <p className="section__desc">
          직접 배포한 수업 사이트도 주소만 올리면 됩니다. 대표 이미지와 설명, 바로 가는 링크가 한 장의 카드에 담깁니다.
        </p>
      </div>

      <div ref={ref} className={`showcase__grid reveal-group${shown ? ' is-in' : ''}`}>
        {sites.map((tool, i) => (
          <SiteCard key={tool.id} tool={tool} featured={i === 0} index={i} onToolUpdate={onToolUpdate} />
        ))}
        <Link to="/upload" className="site-card site-card--add reveal-line" style={{ '--i': sites.length }}>
          <span className="site-card__plus" aria-hidden="true">
            +
          </span>
          <strong>내 수업 사이트 등록하기</strong>
          <span>링크를 붙여 넣으면 대표 이미지와 설명을 자동으로 가져옵니다.</span>
          <span className="pill-btn">
            링크로 올리기
            <span className="pill-btn__icon" aria-hidden="true">
              <ArrowRightIcon size={14} strokeWidth={2.4} />
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}
