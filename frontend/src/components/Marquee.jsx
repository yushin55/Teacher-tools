import Thumb from './Thumb';

// 흘러가는 수업 도구 띠. 같은 목록을 두 번 이어 붙여 끊김 없이 돌게 합니다 (CSS -50% 이동).
export default function Marquee({ tools }) {
  if (tools.length === 0) return null;
  const loop = [...tools, ...tools];

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {loop.map((tool, i) => (
          <div key={`${tool.id}-${i}`} className="mq-card">
            <Thumb thumb={tool.thumb} />
            <div className="mq-card__body">
              <strong>{tool.title}</strong>
              <span>
                {tool.level} · {tool.subject}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
