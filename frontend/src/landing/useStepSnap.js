import { useEffect } from 'react';
import { reducedMotion } from '../hooks/useReveal';

// 단계 화면(찾기 → 맞추기 → 모이기 → 돌아보기) 넘김.
//   이 구역 안에서 휠을 살짝 두 번쯤(THRESHOLD) 굴리면 다음(또는 이전) 단계가 화면 가운데에 오도록
//   페이지가 저절로 부드럽게 넘어갑니다. 첫 단계에서 위로, 마지막 단계에서 아래로 굴리면 평소처럼 스크롤됩니다.
//   넘어가는 동안과 그 직후의 관성 휠(트랙패드)은 무시해서 두 단계씩 건너뛰지 않게 합니다.
//   고정 화면이 없는 좁은 화면과 움직임 줄이기 설정에서는 아무것도 하지 않습니다.
const THRESHOLD = 120; // 휠 한 칸이 보통 100 이라 두 칸쯤
const DURATION = 750;
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

export function useStepSnap(ref, itemSelector, pinSelector) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return undefined;
    let sum = 0;
    let lastWheel = 0;
    let busyUntil = 0;
    let frame = 0;

    const pin = el.querySelector(pinSelector);
    const enabled = () => pin && getComputedStyle(pin).display !== 'none';
    // 단계 글이 놓일 자리: 머리말 아래 남은 화면의 가운데
    const centerY = () => {
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      return top + (window.innerHeight - top) / 2;
    };

    const glide = (to) => {
      const from = window.scrollY;
      const start = performance.now();
      busyUntil = start + DURATION;
      cancelAnimationFrame(frame);
      const step = (now) => {
        const x = Math.min(1, (now - start) / DURATION);
        window.scrollTo({ top: from + (to - from) * easeInOut(x), behavior: 'instant' });
        frame = x < 1 ? requestAnimationFrame(step) : 0;
      };
      frame = requestAnimationFrame(step);
    };

    const onWheel = (e) => {
      if (e.ctrlKey || !enabled()) return;
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (!dy) return;
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 구역이 화면 절반 이상 들어와 있을 때만
      if (rect.top > vh / 2 || rect.bottom < vh / 2) { sum = 0; return; }
      // 넘어가는 중이거나, 그 직후 이어지는 관성 휠
      if (now < busyUntil || (now - busyUntil < 400 && gap < 120)) { e.preventDefault(); sum = 0; return; }

      const c = centerY();
      const centers = [...el.querySelectorAll(itemSelector)].map((li) => {
        const r = li.getBoundingClientRect();
        return r.top + r.height / 2 - c;
      });
      const target = dy > 0 ? centers.find((d) => d > 8) : [...centers].reverse().find((d) => d < -8);
      if (target === undefined) { sum = 0; return; } // 첫·마지막 단계 바깥으로는 평소처럼

      e.preventDefault();
      if (gap > 250 || Math.sign(sum) !== Math.sign(dy)) sum = 0;
      sum += dy;
      if (Math.abs(sum) < THRESHOLD) return;
      sum = 0;
      glide(window.scrollY + target);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', onWheel);
    };
  }, [ref, itemSelector, pinSelector]);
}
