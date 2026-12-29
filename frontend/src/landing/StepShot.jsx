import { useEffect, useRef, useState } from 'react';
import { reducedMotion } from '../hooks/useReveal';

// 단계 그림. 화면을 가득 채웁니다.
//   단계에 들어서면 짧은 영상(step-*.mp4)을 한 번 틀고, 끝나면 같은 장면의 선명한 그림으로 바꿉니다.
//   그림은 뒤쪽 공간(-back)과 앞쪽 물건(-front) 두 겹이라, 마우스를 따라 서로 다르게 움직여 깊이가 보입니다.
//   영상을 아직 못 받았거나 틀 수 없을 때는 그림만 보입니다. 좁은 화면과 움직임 줄이기에서는 Solution.jsx 의 한 장짜리 그림을 씁니다.
//   그림과 영상은 tools/covers/scenesLanding.js 로 만들며, 영상의 끝 장면이 그림과 같습니다.
const FADE = 600; // 단계가 바뀔 때 겹쳐 사라지는 시간 (landing.css .lp-shot)

// 겹쳐 놓은 두 그림을 마우스 쪽으로, 가만히 있어도 천천히 흔들어 줍니다 (-1~1 을 --x, --y 로)
function useDepth(box, live) {
  useEffect(() => {
    const el = box.current;
    if (!el || !live || reducedMotion()) return undefined;
    let frame = 0;
    let start;
    const at = [0, 0];
    const to = [0, 0];
    const onMove = (e) => { to[0] = (e.clientX / window.innerWidth) * 2 - 1; to[1] = (e.clientY / window.innerHeight) * 2 - 1; };
    const step = (now) => {
      start ??= now;
      const s = (now - start) / 1000;
      const sway = Math.sin(s * 0.7) * 0.35;
      at[0] += (to[0] * 0.65 + sway - at[0]) * 0.05;
      at[1] += (to[1] * 0.65 - at[1]) * 0.05;
      el.style.setProperty('--x', at[0].toFixed(4));
      el.style.setProperty('--y', at[1].toFixed(4));
      frame = requestAnimationFrame(step);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, [box, live]);
}

export default function StepShot({ name, on, next }) {
  const box = useRef(null);
  const video = useRef(null);
  const [near, setNear] = useState(false); // 구역이 가까워지면 받기 시작
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false); // 반 넘게 보이면 시작, 완전히 벗어나면 처음으로
  const [film, setFilm] = useState(false); // 영상을 보이는 중 (첫 장면에서 기다리거나 재생)
  const [load, setLoad] = useState(false); // 영상은 무거워서 지금 단계와 다음 단계 것만 미리 받습니다
  const playing = on && seen;
  if (near && (on || next) && !load) setLoad(true);
  useDepth(box, playing && !film);

  useEffect(() => {
    const el = box.current;
    if (!el || reducedMotion() || !('IntersectionObserver' in window)) return undefined;
    // 바쁠 때는 기록이 여러 개 묶여 오므로 마지막(지금) 것을 봅니다
    const ahead = new IntersectionObserver((list) => { if (list.at(-1).isIntersecting) { setNear(true); ahead.disconnect(); } }, { rootMargin: '150% 0px' });
    const here = new IntersectionObserver((list) => {
      const now = list.at(-1);
      if (now.intersectionRatio >= 0.5) setSeen(true);
      else if (!now.isIntersecting) setSeen(false);
    }, { threshold: [0, 0.5] });
    ahead.observe(el);
    here.observe(el);
    return () => { ahead.disconnect(); here.disconnect(); };
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!ready) return undefined;
    if (playing && film) {
      v.play().catch((err) => { if (err.name !== 'AbortError') setFilm(false); });
      return () => v.pause();
    }
    if (playing) return undefined; // 다 봤거나, 보는 도중에 받아졌으면 그림 그대로
    const id = setTimeout(() => {
      v.currentTime = 0;
      box.current?.style.setProperty('--x', 0);
      box.current?.style.setProperty('--y', 0);
      setFilm(true);
    }, FADE);
    return () => clearTimeout(id);
  }, [ready, playing, film]);

  return (
    <div ref={box} className={`lp-shot${on ? ' is-on' : ''}${film ? ' is-film' : ''}`}>
      {near && ['back', 'front'].map((side) => (
        <img key={side} className={`lp-shot__${side}`} src={`/landing/step-${name}-${side}.webp`} alt="" width="2400" height="1350" decoding="async" />
      ))}
      {load && (
        <video ref={video} src={`/landing/step-${name}.mp4`} muted playsInline preload="auto"
          onLoadedData={() => setReady(true)} onEnded={() => setFilm(false)} />
      )}
    </div>
  );
}
