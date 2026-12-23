import { useEffect, useRef, useState } from 'react';
import Face, { COLORS } from './Face';
import { makeLadder, shuffle, toggleRung, traceLadder } from './logic';
import { sfx } from './sfx';
import { calm, useAlive, useClass, useStored, wait } from './store';
import { Confetti, Stepper, Toggle } from './ui';

const ROWS = 12, TOP = 20, STEP = 36, HEIGHT = TOP * 2 + STEP * (ROWS + 1);

export default function Ladder() {
  const { students } = useClass();
  const [set, setSet] = useStored('ladder', { tops: ['', '', '', '', ''], ends: ['당첨', '통과', '통과', '통과', '통과'] });
  const n = set.tops.length;
  const [rungs, setRungs] = useState(() => makeLadder(n, ROWS));
  const [runs, setRuns] = useState({}); // { 출발 칸: 지나온 비율 0~1 }
  const [shot, setShot] = useState(0);
  const [gap, setGap] = useState(120); // 세로줄 사이. 종이 너비에 맞춥니다
  const box = useRef(null);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => e.contentRect.height > 0 && setGap((HEIGHT * e.contentRect.width) / e.contentRect.height / n));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [n]);
  const alive = useAlive(), frames = useRef(new Set());
  useEffect(() => { const all = frames.current; return () => all.forEach(cancelAnimationFrame); }, []);

  const started = Object.keys(runs).length > 0, moving = Object.values(runs).some((p) => p < 1);
  const finished = Object.values(runs).filter((p) => p === 1).length === n;
  const name = (i) => set.tops[i] || `${i + 1}번`;
  const [hand, setHand] = useState(false); // 가로줄을 보며 직접 긋기
  function draw(e) {
    if (!hand || started) return;
    const b = box.current.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * n, y = ((e.clientY - b.top) / b.height) * HEIGHT;
    const c = Math.max(0, Math.min(n - 2, Math.floor(x - 0.5))), r = Math.max(0, Math.min(ROWS - 1, Math.round((y - TOP) / STEP) - 1));
    setRungs(toggleRung(rungs, r, c)); sfx.pop();
  }
  const reset = (size = n) => { setRungs(makeLadder(size, ROWS)); setRuns({}); };
  const resize = (size) => {
    const fit = (list, fill) => Array.from({ length: size }, (_, i) => list[i] ?? fill);
    setSet({ tops: fit(set.tops, ''), ends: fit(set.ends, '통과') });
    reset(size);
  };
  const edit = (key, i, text) => setSet((s) => ({ ...s, [key]: s[key].map((x, k) => (k === i ? text : x)) }));
  const points = (i) => traceLadder(rungs, i).path.map(([c, r]) => [gap * (c + 0.5), TOP + r * STEP]);
  const spot = (i, p) => {
    const pts = points(i), len = pts.slice(1).map((q, k) => Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]));
    let left = p * len.reduce((a, b) => a + b, 0);
    for (let k = 0; k < len.length; k++) {
      if (left <= len[k]) return pts[k].map((v, d) => v + (pts[k + 1][d] - v) * (left / len[k]));
      left -= len[k];
    }
    return pts.at(-1);
  };

  function run(i, duration = 3600) {
    if (i in runs) return Promise.resolve();
    if (calm()) { setRuns((r) => ({ ...r, [i]: 1 })); return Promise.resolve(); }
    const turns = points(i).length;
    return new Promise((done) => {
      let start, id, turn = 0;
      const step = (t) => {
        start ??= t;
        const p = Math.min(1, (t - start) / duration);
        if (Math.floor(p * turns) > turn) { turn = Math.floor(p * turns); sfx.tick(); }
        setRuns((r) => ({ ...r, [i]: p }));
        frames.current.delete(id);
        if (p < 1) { id = requestAnimationFrame(step); frames.current.add(id); } else { sfx.pop(); done(); }
      };
      setRuns((r) => ({ ...r, [i]: 0 }));
      id = requestAnimationFrame(step); frames.current.add(id);
    });
  }
  async function runAll() {
    const left = set.tops.map((_, i) => i).filter((i) => !(i in runs));
    await Promise.all(left.map(async (i, k) => { await wait(calm() ? 0 : k * 260); if (alive.on) await run(i, 4200); }));
    if (alive.on) { sfx.tada(); setShot((x) => x + 1); }
  }

  return <>
    <div className="kt-stage ladder" style={{ '--n': n }}>
      <Confetti shot={shot} />
      <div className="ladder__paper">
        <div className="ladder__tops">
          {set.tops.map((_, i) => (
            <button type="button" key={i} disabled={i in runs} style={{ '--c': COLORS[i % COLORS.length] }} onClick={() => run(i)}>
              <Face id={name(i)} mood={runs[i] === undefined ? 'smile' : 'joy'} /><span>{name(i)}</span>
            </button>
          ))}
        </div>
        <svg ref={box} viewBox={`0 0 ${gap * n} ${HEIGHT}`} className={`${started || hand ? 'is-open' : ''}${hand && !started ? ' is-hand' : ''}`} onClick={draw} role="img" aria-label="사다리">
          <g className="ladder__lines">
            {set.tops.map((_, i) => <path key={i} d={`M${gap * (i + 0.5)} ${TOP}V${HEIGHT - TOP}`} />)}
            <g className="ladder__rungs">{rungs.map((row, r) => row.map((on, c) => on && <path key={`${r}-${c}`} d={`M${gap * (c + 0.5)} ${TOP + (r + 1) * STEP}h${gap}`} />))}</g>
          </g>
          {Object.entries(runs).map(([i, p]) => (
            <path key={i} className="ladder__trail" d={`M${points(+i).map((q) => q.join(' ')).join('L')}`} pathLength="1" strokeDasharray={`${p} 2`} stroke={COLORS[i % COLORS.length]} />
          ))}
          {Object.entries(runs).filter(([, p]) => p < 1).map(([i, p]) => {
            const [x, y] = spot(+i, p);
            return <Face key={i} id={name(+i)} mood="wow" x={x - 25} y={y - 25} width="50" height="50" />;
          })}
        </svg>
        <div className="ladder__ends">
          {set.ends.map((text, e) => {
            const from = set.tops.findIndex((_, i) => runs[i] === 1 && traceLadder(rungs, i).end === e);
            return <div key={e} className={from >= 0 ? 'is-hit' : ''} style={{ '--c': COLORS[Math.max(0, from) % COLORS.length] }}><b>{text || '꽝'}</b>{from >= 0 && <span>{name(from)}</span>}</div>;
          })}
        </div>
      </div>
      <div className="kt-action">
        {!started && <p>{hand ? '세로줄 사이를 누르면 가로줄이 생기거나 없어집니다' : '얼굴을 누르면 한 명씩 출발합니다'}</p>}
        {finished || (started && !moving) ? <button type="button" className={`kt-btn${finished ? '' : ' kt-btn--soft'}`} onClick={() => reset()}>새 사다리</button> : null}
        {!finished && <button type="button" className="kt-btn" disabled={moving} onClick={runAll}>{started ? '나머지 모두 출발' : '모두 출발'}</button>}
      </div>
    </div>
    <aside className="kt-side">
      <Stepper label="참가" value={n} min={2} max={12} unit="명" disabled={moving} onChange={resize} />
      <button type="button" className="kt-btn kt-btn--line" disabled={moving} onClick={() => {
        const pick = shuffle(students).slice(0, n).map((s) => s.name);
        setSet({ ...set, tops: Array.from({ length: n }, (_, i) => pick[i] ?? '') }); reset();
      }}>명단에서 아무나 채우기</button>
      <Toggle label="가로줄 직접 긋기" hint="끄면 출발할 때까지 줄이 숨어 있습니다" value={hand} onChange={setHand} />
      <div className="kt-row">
        <button type="button" className="kt-btn kt-btn--line" disabled={started} onClick={() => setSet((s) => ({ ...s, ends: shuffle(s.ends) }))}>결과 섞기</button>
        <button type="button" className="kt-btn kt-btn--line" disabled={started} onClick={() => setRungs(makeLadder(n, ROWS))}>줄 새로 긋기</button>
        {hand && <button type="button" className="kt-btn kt-btn--line" disabled={started} onClick={() => setRungs(rungs.map((row) => row.map(() => false)))}>줄 모두 지우기</button>}
      </div>
      <div className="ladder__fields">
        <b>이름</b><b>결과</b>
        {set.tops.map((top, i) => [
          <input key={`t${i}`} aria-label={`${i + 1}번째 이름`} value={top} placeholder={`${i + 1}번`} maxLength={8} disabled={started} onChange={(e) => edit('tops', i, e.target.value)} />,
          <input key={`e${i}`} aria-label={`${i + 1}번째 결과`} value={set.ends[i]} placeholder="꽝" maxLength={8} disabled={started} onChange={(e) => edit('ends', i, e.target.value)} />,
        ])}
      </div>
    </aside>
  </>;
}
