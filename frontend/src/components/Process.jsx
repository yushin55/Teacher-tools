import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from './Icons';
import ProcessPhone from './ProcessPhone';

// 이용 방법 4단계. 왼쪽은 펼쳐지는 단계 목록, 오른쪽은 단계별 화면 목업.
// 화면에 보이는 동안 AUTO_MS 마다 다음 단계로 넘어가고, 마우스를 올리거나 직접 고르면 멈춥니다.
const AUTO_MS = 6000;

const STEPS = [
  {
    title: '만들기',
    desc: 'Claude, ChatGPT, Cursor처럼 익숙한 AI 도구에\n수업 내용을 말로 설명하면 수업 도구가 만들어집니다.',
    cta: { label: '프롬프트 예시 보기', to: '/#spotlight' },
  },
  {
    title: '올리기',
    desc: '링크나 HTML 파일, 만들 때 쓴 프롬프트를 올리고\n학교급과 교과를 고릅니다. 로그인은 필요 없습니다.',
    cta: { label: '자료 올리기', to: '/upload' },
  },
  {
    title: '점검',
    desc: '학생 개인정보를 받는지, 외부로 보내는지, 출처를 밝혔는지\n자동으로 확인한 뒤 공개합니다.',
    cta: { label: '점검 기준 보기', to: '/#info' },
  },
  {
    title: '함께 고쳐 쓰기',
    desc: '다른 선생님이 실행하고 우리 반에 맞게 고쳐 올립니다.\n원작자 이름은 리믹스에도 계속 남습니다.',
    cta: { label: '수업 도구 둘러보기', to: '/#archive' },
  },
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function Process() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef(null);
  const autoPlay = inView && !paused && !prefersReducedMotion();

  // 섹션이 화면에 들어왔을 때만 자동으로 넘깁니다.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoPlay) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % STEPS.length), AUTO_MS);
    return () => clearTimeout(timer);
  }, [active, autoPlay]);

  const choose = (i) => {
    setActive(i);
    setPaused(true); // 직접 고르면 자동 넘김을 멈춥니다.
  };

  return (
    <section id="process" className="process" ref={sectionRef}>
      <div className="container flow">
        <div className="flow__text">
          <span className="eyebrow">PROCESS</span>
          <h2 className="flow__title">
            내 수업 도구를 나누는 데
            <br />
            네 단계면 충분합니다
          </h2>

          <ol
            className="flow__list"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
          >
            {STEPS.map((step, i) => {
              const open = i === active;
              return (
                <li key={step.title} className={`flow__item${open ? ' is-open' : ''}`}>
                  {open && autoPlay && (
                    <span key={active} className="flow__progress" style={{ animationDuration: `${AUTO_MS}ms` }} />
                  )}
                  <h3>
                    <button
                      type="button"
                      className="flow__head"
                      aria-expanded={open}
                      aria-controls={`flow-panel-${i}`}
                      onClick={() => choose(i)}
                    >
                      <span className="flow__num">{String(i + 1).padStart(2, '0')}</span>
                      {step.title}
                    </button>
                  </h3>
                  <div id={`flow-panel-${i}`} className="flow__panel" hidden={!open}>
                    <p>{step.desc}</p>
                    <Link to={step.cta.to} className="pill-btn">
                      {step.cta.label}
                      <span className="pill-btn__icon" aria-hidden="true">
                        <ArrowRightIcon size={14} strokeWidth={2.4} />
                      </span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flow__visual">
          <ProcessPhone active={active} />
        </div>
      </div>
    </section>
  );
}
