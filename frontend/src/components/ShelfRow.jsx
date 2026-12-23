import { useEffect, useRef, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

// 옆으로 넘겨 보는 게임 한 줄. 한 화면에 다 들어오면 넘김 버튼과 '모두 보기'는 숨깁니다.
export default function ShelfRow({ title, count, onAll, children }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current;
    const update = () => setEdge({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
    });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => { observer.disconnect(); el.removeEventListener('scroll', update); };
  }, [count]);

  const move = (direction) => track.current.scrollBy({
    left: direction * track.current.clientWidth * 0.9,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
  const fits = edge.start && edge.end;

  return (
    <section className="shelf-row" aria-label={`${title} 게임`}>
      <div className="shelf-row__head">
        <h3>{title} <span>{count}</span></h3>
        {!fits && <>
          <button type="button" className="shelf-row__all" onClick={onAll}>모두 보기</button>
          <div className="shelf-row__nav">
            <button type="button" aria-label={`${title} 이전 게임`} disabled={edge.start} onClick={() => move(-1)}><ChevronLeftIcon /></button>
            <button type="button" aria-label={`${title} 다음 게임`} disabled={edge.end} onClick={() => move(1)}><ChevronRightIcon /></button>
          </div>
        </>}
      </div>
      <div className="shelf-row__track" ref={track}>{children}</div>
    </section>
  );
}
