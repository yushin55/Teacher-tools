import { useEffect, useRef, useState } from 'react';
import Face, { colorOf } from './Face';
import { shuffle } from './logic';
import { sfx } from './sfx';
import { calm, useAlive, useClass, useStored, wait } from './store';
import { ClassSize, Confetti, Stepper, Toggle } from './ui';

// 유리구 안에서 구르는 공. blow 동안에는 바람에 뒤섞입니다.
function Balls({ students, blow }) {
  const canvas = useRef(null), state = useRef({ balls: [], blow: false });
  const key = students.map((s) => s.id).join();
  useEffect(() => { state.current.blow = blow; state.current.wake?.(); }, [blow]);
  useEffect(() => {
    const c = canvas.current, g = c.getContext('2d'), S = 640, R = 300, st = state.current;
    c.width = c.height = S;
    const r = Math.max(24, Math.min(58, R * Math.sqrt(0.46 / Math.max(1, students.length))));
    const old = new Map(st.balls.map((b) => [b.id, b]));
    st.balls = students.map((s) => {
      const a = Math.random() * 6.28, d = Math.random() * (R - r);
      return { x: S / 2 + Math.cos(a) * d, y: S / 2 + Math.sin(a) * d, vx: 0, vy: 0, a: (Math.random() - 0.5) * 0.7, ...old.get(s.id), r, id: s.id, text: s.name.length > 3 ? s.name.slice(-3) : s.name, color: colorOf(s.id) };
    });
    let frame = 0, still = 0;
    const step = () => {
      let energy = 0;
      for (const b of st.balls) {
        b.vy += 0.55;
        if (st.blow) { b.vx += (Math.random() - 0.5) * 5.5; b.vy -= Math.random() * (b.y > S * 0.55 ? 3.6 : 0.7); }
        b.vx *= 0.985; b.vy *= 0.985; b.x += b.vx; b.y += b.vy; b.a += b.vx * 0.012;
        energy += Math.abs(b.vx) + Math.abs(b.vy);
      }
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < st.balls.length; i++) {
          const p = st.balls[i];
          for (let j = i + 1; j < st.balls.length; j++) {
            const q = st.balls[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, over = p.r + q.r - d;
            if (over <= 0) continue;
            const nx = dx / d, ny = dy / d, v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
            p.x -= nx * over / 2; p.y -= ny * over / 2; q.x += nx * over / 2; q.y += ny * over / 2;
            if (v < 0) { const m = v * 0.75; p.vx += nx * m; p.vy += ny * m; q.vx -= nx * m; q.vy -= ny * m; }
          }
          const dx = p.x - S / 2, dy = p.y - S / 2, d = Math.hypot(dx, dy), max = R - p.r;
          if (d > max) {
            const nx = dx / d, ny = dy / d, v = p.vx * nx + p.vy * ny;
            p.x = S / 2 + nx * max; p.y = S / 2 + ny * max;
            if (v > 0) { p.vx -= 1.5 * v * nx; p.vy -= 1.5 * v * ny; }
          }
        }
      }
      return energy / Math.max(1, st.balls.length);
    };
    const draw = () => {
      g.clearRect(0, 0, S, S);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const b of st.balls) {
        g.save(); g.translate(b.x, b.y);
        g.fillStyle = b.color; g.beginPath(); g.arc(0, 0, b.r, 0, 7); g.fill();
        g.fillStyle = '#ffffff38'; g.beginPath(); g.arc(-b.r * 0.32, -b.r * 0.4, b.r * 0.3, 0, 7); g.fill();
        g.rotate(b.a);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, b.r * 0.7, 0, 7); g.fill();
        g.fillStyle = '#1c2636'; g.font = `800 ${b.r * (b.text.length > 2 ? 0.46 : 0.58)}px Pretendard, sans-serif`; g.fillText(b.text, 0, 1);
        g.restore();
      }
    };
    const loop = () => {
      const e = step(); draw();
      still = e < 0.9 && !st.blow ? still + 1 : 0;
      frame = still < 50 ? requestAnimationFrame(loop) : 0;
    };
    st.wake = () => { still = 0; if (!frame) frame = requestAnimationFrame(loop); };
    if (calm()) { for (let i = 0; i < 260; i++) step(); draw(); st.wake = () => {}; } else st.wake();
    return () => { cancelAnimationFrame(frame); frame = 0; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={canvas} aria-hidden="true" />;
}

export default function Picker() {
  const { all, students, nameOf } = useClass();
  const [set, setSet] = useStored('picker', { count: 1, keep: false, done: [] });
  const [phase, setPhase] = useState('ready'); // ready → blow → roll → open
  const [won, setWon] = useState([]);
  const [shown, setShown] = useState(0);
  const [shot, setShot] = useState(0);
  const alive = useAlive();
  const pool = students.filter((s) => !set.done.includes(s.id));
  const inside = phase === 'roll' || phase === 'open' ? pool.filter((s) => !won.includes(s.id)) : pool;
  const count = Math.min(set.count, pool.length), done = set.done.filter((id) => all.some((s) => s.id === id));

  async function draw() {
    const picked = shuffle(pool).slice(0, count).map((s) => s.id);
    setShown(0); setWon(picked); setPhase('blow'); sfx.drum(calm() ? 0.4 : 1.7);
    await wait(calm() ? 300 : 1800);
    if (!alive.on) return;
    setPhase('roll'); sfx.drop();
    await wait(calm() ? 100 : 900);
    if (!alive.on) return;
    setPhase('open');
    for (let i = 1; i <= picked.length; i++) {
      setShown(i); sfx.pop();
      await wait(picked.length > 1 ? 650 : 200);
      if (!alive.on) return;
    }
    sfx.tada(); setShot((n) => n + 1);
    if (!set.keep) setSet((s) => ({ ...s, done: [...new Set([...s.done, ...picked])] }));
  }

  return <>
    <div className="kt-stage picker">
      <Confetti shot={shot} />
      <div className={`gacha is-${phase}`}>
        <div className="gacha__globe"><Balls students={inside} blow={phase === 'blow'} /><i /></div>
        <div className="gacha__body">
          <button type="button" className="gacha__knob" aria-label="손잡이 돌려 뽑기" disabled={phase === 'blow' || phase === 'roll' || !count} onClick={draw}><i /></button>
          <div className="gacha__door">{(phase === 'roll') && <span style={{ '--c': colorOf(won[0]) }} />}</div>
        </div>
      </div>
      {phase === 'open' && (
        <div className="won" role="dialog" aria-label="뽑힌 친구" onClick={(e) => e.target === e.currentTarget && setPhase('ready')}>
          <div className={`won__list${won.length > 1 ? ' is-many' : ''}`} aria-live="polite">
            {won.slice(0, shown).map((id) => <figure key={id} style={{ '--c': colorOf(id) }}><Face id={id} mood="joy" /><figcaption>{nameOf(id)}</figcaption></figure>)}
          </div>
          <div className="won__buttons">
            <button type="button" className="kt-btn" disabled={shown < won.length || !count} onClick={draw}>{count ? '한 번 더 뽑기' : '모두 뽑았습니다'}</button>
            <button type="button" className="kt-btn kt-btn--soft" onClick={() => setPhase('ready')}>닫기</button>
          </div>
        </div>
      )}
      <div className="kt-action">
        {pool.length ? <button type="button" className="kt-btn" disabled={phase !== 'ready'} onClick={draw}>{count > 1 ? `${count}명 뽑기` : '뽑기'}</button>
          : <button type="button" className="kt-btn" onClick={() => setSet((s) => ({ ...s, done: [] }))}>모두 뽑았어요. 공 다시 넣기</button>}
      </div>
    </div>
    <aside className="kt-side">
      <ClassSize disabled={phase !== 'ready'} />
      <Stepper label="한 번에" value={set.count} min={1} max={6} unit="명" onChange={(n) => setSet((s) => ({ ...s, count: n }))} />
      <Toggle label="뽑힌 친구도 다시 넣기" hint="끄면 모두 한 번씩 뽑힙니다" value={set.keep} onChange={(keep) => setSet((s) => ({ ...s, keep }))} />
      <div className="kt-list">
        <h2>기계에 든 친구 <b>{pool.length}</b></h2>
        <p className="kt-hint">이름을 누르면 빼거나 다시 넣습니다.</p>
        <div className="kt-chips">{students.map((s) => (
          <button type="button" key={s.id} aria-pressed={!set.done.includes(s.id)} disabled={phase !== 'ready'} onClick={() => { sfx.pop(); setSet((x) => ({ ...x, done: x.done.includes(s.id) ? x.done.filter((d) => d !== s.id) : [...x.done, s.id] })); }}>{s.name}</button>
        ))}</div>
        {done.length > 0 && <button type="button" className="kt-btn kt-btn--line" disabled={phase !== 'ready'} onClick={() => setSet((s) => ({ ...s, done: [] }))}>모두 다시 넣기</button>}
      </div>
    </aside>
  </>;
}
