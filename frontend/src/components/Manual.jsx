import { useEffect, useState } from 'react';
import '../styles/guide.css';

// 설명서형 페이지의 틀. 왼쪽에 목차(지금 읽는 장 표시), 오른쪽에 장(section)들.
// sections: [{ id, title, children }]
export default function Manual({ eyebrow, title, lead, actions, sections }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (seen[0]) setActive(seen[0].target.id);
    }, { rootMargin: '-20% 0px -65% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const jump = (e, id) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id);
  };

  return (
    <div className="gd">
      <header className="gd-hero">
        <div className="container">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {lead && <p>{lead}</p>}
          {actions && <div className="gd-hero__actions">{actions}</div>}
        </div>
      </header>

      <div className="container gd-body">
        <nav className="gd-toc" aria-label="목차">
          <strong>목차</strong>
          <ol>
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={'#' + s.id} aria-current={active === s.id ? 'true' : undefined} onClick={(e) => jump(e, s.id)}>
                  <span>{String(i + 1).padStart(2, '0')}</span>{s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="gd-content">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="gd-sec">
              <span className="gd-sec__num">{String(i + 1).padStart(2, '0')}</span>
              <h2>{s.title}</h2>
              {s.children}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

// 번호가 붙은 순서 (1 → 2 → 3)
export function Steps({ items }) {
  return (
    <ol className="gd-steps">
      {items.map(([head, body], i) => (
        <li key={i}>
          <b>{head}</b>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  );
}

// 가로로 이어지는 흐름 (진행 설정 → 시작 준비 → 게임 진행)
export function Flow({ items }) {
  return (
    <ol className="gd-flow">
      {items.map(([head, body], i) => (
        <li key={i}><small>{String(i + 1).padStart(2, '0')}</small><b>{head}</b>{body && <span>{body}</span>}</li>
      ))}
    </ol>
  );
}

export function Tip({ kind = 'tip', title, children }) {
  return (
    <aside className={'gd-tip gd-tip--' + kind}>
      <b>{title ?? (kind === 'warn' ? '주의' : '도움말')}</b>
      <div>{children}</div>
    </aside>
  );
}

export function Shot({ src, alt, caption }) {
  return (
    <figure className="gd-shot">
      <img src={src} alt={alt} loading="lazy" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
