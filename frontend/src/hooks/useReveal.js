import { useEffect, useRef, useState } from 'react';

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const clamp01 = (v) => Math.min(1, Math.max(0, v));

// 화면에 들어오면 한 번 true 가 되는 값. 스크롤에 맞춰 나타나는 효과(.reveal → .is-in)에 씁니다.
// 움직임 줄이기 설정이면 처음부터 보이게 합니다.
export function useReveal({ threshold = 0.2, rootMargin = '0px 0px -8% 0px' } = {}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => reducedMotion());

  useEffect(() => {
    const el = ref.current;
    if (shown || !el) return undefined;
    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown, threshold, rootMargin]);

  return [ref, shown];
}

// 스크롤할 때마다(한 프레임에 한 번) update(el, rect, viewportHeight) 를 부릅니다.
// React 상태 대신 CSS 변수를 직접 바꿔서 다시 그리기 없이 움직이게 합니다.
// update 는 컴포넌트 밖에 정의한 함수처럼 바뀌지 않는 함수여야 합니다.
export function useScrollFrame(ref, update) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return undefined;
    let frame = 0;
    const run = () => {
      frame = 0;
      update(el, el.getBoundingClientRect(), window.innerHeight);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref, update]);
}

// 패럴랙스: 요소 가운데가 화면 가운데에서 얼마나 떨어졌는지 (-1 ~ 1) 를 --p 로 넣습니다.
// CSS 에서 translate: 0 calc(var(--p) * -40px) 처럼 써서 요소마다 다른 속도로 움직입니다.
export function setParallax(el, rect, vh) {
  const p = (rect.top + rect.height / 2 - vh / 2) / vh;
  el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
}
