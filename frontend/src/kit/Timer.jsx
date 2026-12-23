import { useEffect, useRef, useState } from 'react';
import { clock } from './logic';
import { sfx } from './sfx';
import { calm, useStored } from './store';
import { Stepper } from './ui';

const CORD = 'M40 300C40 150 200 130 240 250S400 400 450 250 600 90 660 230 790 380 850 270 900 210 930 214';

// 다 탄 뒤 터지는 불꽃놀이
function Fireworks() {
  const canvas = useRef(null);
  useEffect(() => {
    const c = canvas.current, g = c.getContext('2d'), W = (c.width = c.clientWidth), H = (c.height = c.clientHeight);
    const colors = ['#ffd34d', '#ff6f59', '#5ec8ff', '#7ef0b0', '#d9a3ff', '#ffffff'];
    let bits = [], frame, next = 0, count = 0;
    const loop = (t) => {
      if (t > next && count < 22) {
        next = t + 260 + Math.random() * 260; count += 1;
        const x = W * (0.12 + Math.random() * 0.76), y = H * (0.12 + Math.random() * 0.45), col = colors[count % 6], v = Math.min(W, H) * (0.008 + Math.random() * 0.006);
        for (let i = 0; i < 80; i++) { const a = Math.random() * 6.28, s = v * (0.35 + Math.random() * 0.65); bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c: col }); }
        if (count % 2) sfx.boom();
      }
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      bits = bits.filter((b) => b.life > 0);
      bits.forEach((b) => { b.vx *= 0.975; b.vy = b.vy * 0.975 + 0.05; b.x += b.vx; b.y += b.vy; b.life -= 0.012; g.globalAlpha = Math.max(0, b.life); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, 2.6, 0, 7); g.fill(); });
      g.globalAlpha = 1;
      if (count < 22 || bits.length) frame = requestAnimationFrame(loop); else g.clearRect(0, 0, W, H);
    };
    if (!calm()) frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={canvas} className="timer__fire" aria-hidden="true" />;
}

export default function Timer() {
  const [total, setTotal] = useStored('timer', 300);
  const [left, setLeft] = useState(total * 1000);
  const [full, setFull] = useState(total * 1000); // 30초를 더하면 심지도 길어집니다
  const [end, setEnd] = useState(null); // 끝나는 시각. 멈춰 있으면 null
  const [done, setDone] = useState(false);
  const cord = useRef(null), beeped = useRef(0);
  const [spark, setSpark] = useState([40, 300]);
  const sec = Math.ceil(left / 1000), burnt = 1 - left / full;

  useEffect(() => {
    if (!end) return undefined;
    const id = setInterval(() => {
      const ms = Math.max(0, end - Date.now()), s = Math.ceil(ms / 1000);
      setLeft(ms);
      if (s <= 10 && s > 0 && s !== beeped.current) { beeped.current = s; sfx.tick(); }
      if (!ms) { setEnd(null); setDone(true); sfx.tada(); }
    }, 80);
    return () => clearInterval(id);
  }, [end]);
  useEffect(() => {
    const p = cord.current.getPointAtLength(cord.current.getTotalLength() * burnt);
    setSpark([p.x, p.y]);
  }, [burnt]);
  useEffect(() => {
    const old = document.title;
    if (end) document.title = `${clock(sec)} 남음`;
    return () => { document.title = old; };
  }, [end, sec]);

  const reset = (s = total) => { const v = Math.min(5400, Math.max(5, s)); setTotal(v); setLeft(v * 1000); setFull(v * 1000); setEnd(null); setDone(false); beeped.current = 0; };
  const start = () => { beeped.current = 0; setEnd(Date.now() + left); };
  const more = () => { setLeft(left + 30000); setFull(full + 30000); if (end) setEnd(end + 30000); };
  // 불꽃을 끌어 남은 시간을 정합니다.
  const track = useRef(null);
  function dragSpark(e) {
    if (e.type === 'pointerdown') {
      const p = cord.current, len = p.getTotalLength();
      track.current = Array.from({ length: 301 }, (_, i) => p.getPointAtLength((len * i) / 300));
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!track.current) return;
    if (e.type === 'pointerup' || e.type === 'pointercancel') { track.current = null; return; }
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(cord.current.getScreenCTM().inverse()), far = (q) => Math.hypot(q.x - at.x, q.y - at.y);
    const k = track.current.reduce((b, q, i) => (far(q) < far(track.current[b]) ? i : b), 0), ms = Math.max(1, Math.round((full * (1 - k / 300)) / 1000)) * 1000;
    beeped.current = 0; setLeft(ms); if (end) setEnd(Date.now() + ms);
  }
  const touched = left !== total * 1000 || end;

  return <>
    <div className={`kt-stage timer${sec <= 10 && end ? ' is-hot' : ''}${done ? ' is-done' : ''}`}>
      {done && <Fireworks />}
      <output className="timer__clock" role="timer">{done ? '끝!' : clock(sec)}</output>
      <svg viewBox="0 0 1000 420" className="timer__cord" aria-hidden="true">
        <path d={CORD} className="timer__ash" /><path ref={cord} d={CORD} />
        <path d={CORD} className="timer__rope" pathLength="1" strokeDasharray="1 2" strokeDashoffset={-burnt} />
        <path d={CORD} className="timer__twist" pathLength="200" strokeDasharray="1.5 2.5" mask="url(#left)" />
        <mask id="left" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="420"><path d={CORD} fill="none" stroke="#fff" strokeWidth="20" pathLength="1" strokeDasharray="1 2" strokeDashoffset={-burnt} /></mask>
        <g className="timer__rockets" transform="translate(946 214)">
          <rect x="-26" y="-4" width="66" height="88" rx="9" fill="#c93a2b" /><rect x="-26" y="16" width="66" height="26" fill="#ffd34d" /><path d="M7 20l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#c93a2b" />
          {[-14, 7, 28].map((x, i) => <g key={x} transform={`translate(${x} ${-46 + (i % 2) * -12})`}><path d="M-7 10h14v36H-7z" fill={['#5ec8ff', '#fff3d6', '#7ef0b0'][i]} /><path d="M0-6 10 11h-20z" fill="#ff6f59" /></g>)}
        </g>
        {!done && <g className={`timer__spark${end ? ' is-on' : ''}`} transform={`translate(${spark[0]} ${spark[1]})`} onPointerDown={dragSpark} onPointerMove={dragSpark} onPointerUp={dragSpark} onPointerCancel={dragSpark}>
          <circle r="56" fill="transparent" />
          <circle r="30" fill="#ff9f2e" opacity=".25" /><path d="M0-26 6-8 24-10 11 3 18 20 0 10-18 20-11 3-24-10-6-8z" fill="#ffb52e" /><circle r="8" fill="#fff6d8" />
        </g>}
      </svg>
      <div className="kt-action">
        {done ? <button type="button" className="kt-btn" onClick={() => reset()}>다시 하기</button> : <>
          <button type="button" className="kt-btn" onClick={end ? () => setEnd(null) : start}>{end ? '잠깐 멈춤' : touched ? '이어서' : '불 붙이기'}</button>
          <button type="button" className="kt-btn kt-btn--soft" onClick={more}>+30초</button>
          {touched && <button type="button" className="kt-btn kt-btn--soft" onClick={() => reset()}>처음으로</button>}
        </>}
      </div>
    </div>
    <aside className="kt-side">
      <div className="kt-row timer__presets">{[1, 3, 5, 10, 15, 20].map((m) => <button type="button" key={m} className="kt-btn kt-btn--line" aria-pressed={total === m * 60} onClick={() => reset(m * 60)}>{m}분</button>)}</div>
      <Stepper label="분" value={Math.floor(total / 60)} min={0} max={90} onChange={(m) => reset(m * 60 + total % 60)} />
      <Stepper label="초" value={total % 60} min={0} max={59} step={10} onChange={(s) => reset(total - (total % 60) + s)} />
      <p className="kt-hint">심지의 불꽃을 끌면 남은 시간을 줄이거나 늘릴 수 있습니다.</p>
    </aside>
  </>;
}
