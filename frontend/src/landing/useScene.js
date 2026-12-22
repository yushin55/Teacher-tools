import { useEffect } from 'react';
import { clamp01, reducedMotion } from '../hooks/useReveal';

// 긴 구역(.lp-scene) 안에 화면 하나를 고정해 두고, 스크롤한 만큼 장면을 진행시킵니다.
//   진행도 0 ~ 1 을 구역의 --t 에 넣고 onChange(t, el) 를 부릅니다.
//   목표값을 조금 늦게 따라가게 해서 휠을 한 칸씩 굴려도 끊기지 않고 이어집니다.
//   움직임 줄이기 설정이면 아무것도 하지 않고, 정지 화면은 landing.css 가 맡습니다.
// range: 'pin' 은 고정되어 있는 동안, 'view' 는 화면에 들어와서 나갈 때까지.
// onChange 는 다시 만들어지지 않는 함수여야 합니다 (컴포넌트 밖이나 useCallback).
export function useScene(ref, onChange, range = 'pin') {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return undefined;
    let frame = 0;
    let last = 0;
    let current = null;

    const measure = () => {
      const { top, height } = el.getBoundingClientRect();
      const vh = window.innerHeight;
      return clamp01(range === 'pin' ? -top / Math.max(1, height - vh) : (vh - top) / (vh + height));
    };
    const step = (now) => {
      const target = measure();
      const dt = Math.min(64, Math.max(1, now - last)); // 프레임 시각이 last 보다 이를 때가 있음
      last = now;
      current = current === null ? target : current + (target - current) * (1 - Math.exp(-dt / 90));
      if (Math.abs(target - current) < 0.0004) current = target;
      el.style.setProperty('--t', current.toFixed(4));
      onChange?.(current, el);
      frame = current === target ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [ref, onChange, range]);
}

// t 가 from ~ to 를 지나는 동안 0 → 1 로 부드럽게 바뀌는 값
export function ease(t, from, to) {
  const x = clamp01((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}
