import { useState } from 'react';
import Face, { COLORS } from './Face';
import { clampCount } from './logic';
import { sfx } from './sfx';
import { calm, useAlive, useStored, wait } from './store';
import { Confetti, Segment, Stepper } from './ui';

// 점수를 눌러 직접 고칠 수 있습니다.
function Points({ name, value, onChange }) {
  const [draft, setDraft] = useState(null);
  const commit = () => { if (draft === null) return; const n = clampCount(draft, 0, 9999, value); setDraft(null); if (n !== value) onChange(n); };
  return <input className="score__points" inputMode="numeric" aria-label={`${name} 점수`} value={draft ?? value} maxLength={4}
    onFocus={(e) => e.target.select()} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()} />;
}

const blank = (n) => Array.from({ length: n }, (_, i) => ({ name: `${i + 1}모둠`, score: 0 }));

export default function Score() {
  const [s, setS] = useStored('score', { teams: blank(6), past: [] });
  const [unit, setUnit] = useStored('score-unit', 1);
  const [open, setOpen] = useState(null); // 시상식에서 공개한 모둠 수
  const [shot, setShot] = useState(0);
  const alive = useAlive();
  const top = Math.max(...s.teams.map((t) => t.score)), high = Math.max(10, top);
  const change = (teams) => setS({ teams, past: [...s.past, s.teams].slice(-30) });
  const add = (i, n) => { change(s.teams.map((t, k) => (k === i ? { ...t, score: Math.max(0, t.score + n) } : t))); if (n > 0) sfx.pop(); else sfx.drop(); };
  // 점수가 같으면 같은 등수
  const ranks = s.teams.map((t, i) => ({ ...t, i, rank: 1 + s.teams.filter((x) => x.score > t.score).length })).sort((a, b) => b.rank - a.rank || b.i - a.i);

  async function ceremony() {
    setOpen(0);
    for (let k = 1; k <= ranks.length; k++) {
      const last = ranks[k - 1].rank === 1;
      if (last && !calm()) sfx.drum(1.3);
      await wait(calm() ? 50 : last ? 1500 : 850);
      if (!alive.on) return;
      setOpen(k); sfx.pop();
    }
    sfx.tada(); setShot((n) => n + 1);
  }

  return <>
    <div className="kt-stage score">
      <Confetti shot={shot} />
      <div className="score__row" style={{ '--n': s.teams.length }}>
        {s.teams.map((t, i) => (
          <section key={i} style={{ '--c': COLORS[i % COLORS.length], '--p': t.score / high }}>
            <div className="score__tower">
              <div className="score__kid">{t.score === top && top > 0 && <svg viewBox="0 0 60 34" className="crown" aria-hidden="true"><path d="M4 32 0 6l16 11L30 0l14 17L60 6l-4 26z" fill="#ffc933" /></svg>}<Face id={t.name} mood={t.score === top && top > 0 ? 'joy' : 'smile'} /></div>
              <Points key={t.score} name={t.name} value={t.score} onChange={(n) => { change(s.teams.map((x, k) => (k === i ? { ...x, score: n } : x))); sfx.pop(); }} /><i />
            </div>
            <input aria-label={`${i + 1}번째 모둠 이름`} value={t.name} maxLength={10} onChange={(e) => setS({ ...s, teams: s.teams.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} />
            <div className="score__buttons">
              <button type="button" aria-label={`${t.name} ${unit}점 빼기`} disabled={!t.score} onClick={() => add(i, -unit)}>−</button>
              <button type="button" aria-label={`${t.name} ${unit}점 더하기`} onClick={() => add(i, unit)}>+{unit}</button>
            </div>
          </section>
        ))}
      </div>
      <div className="kt-action">
        <button type="button" className="kt-btn" disabled={!top} onClick={ceremony}>시상식</button>
        <button type="button" className="kt-btn kt-btn--soft" disabled={!s.past.length} onClick={() => setS({ teams: s.past.at(-1), past: s.past.slice(0, -1) })}>되돌리기</button>
      </div>
      {open !== null && <div className="won podium" role="dialog" aria-label="시상식">
        <ol aria-live="polite">{[...ranks].reverse().map((t) => {
          const shown = ranks.indexOf(t) < open;
          return <li key={t.i} className={`${shown ? 'is-open' : ''}${t.rank === 1 ? ' is-first' : ''}`} style={{ '--c': COLORS[t.i % COLORS.length] }}>
            <em>{t.rank}</em>{shown ? <><Face id={t.name} mood="joy" /><b>{t.name}</b><strong>{t.score}점</strong></> : <b>?</b>}
          </li>;
        })}</ol>
        <div className="won__buttons"><button type="button" className="kt-btn" disabled={open < ranks.length} onClick={() => setOpen(null)}>닫기</button></div>
      </div>}
    </div>
    <aside className="kt-side">
      <Segment label="한 번에 더할 점수" value={unit} options={[1, 2, 5, 10].map((n) => [n, `${n}점`])} onChange={setUnit} />
      <Stepper label="다른 점수" value={unit} min={1} max={100} unit="점" onChange={setUnit} />
      <Stepper label="모둠" value={s.teams.length} min={2} max={12} unit="개" onChange={(n) => change(n < s.teams.length ? s.teams.slice(0, n) : [...s.teams, ...blank(n).slice(s.teams.length)])} />
      <button type="button" className="kt-btn kt-btn--line" disabled={!top} onClick={() => change(s.teams.map((t) => ({ ...t, score: 0 })))}>점수 모두 0으로</button>
      <p className="kt-hint">탑 위의 숫자를 누르면 점수를 직접 적을 수 있습니다.</p>
    </aside>
  </>;
}
