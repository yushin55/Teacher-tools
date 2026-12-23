import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Face, { COLORS } from './Face';
import { fillTeams, makeTeams } from './logic';
import { sfx } from './sfx';
import { calm, useAlive, useClass, useStored, wait, write } from './store';
import { ApartField, ClassSize, Confetti, Segment, Stepper, useDrag, useHop } from './ui';

export default function Teams() {
  const { all, students, nameOf } = useClass();
  const [set, setSet] = useStored('teams', { by: 'count', count: 6, size: 4, teams: [], names: {} });
  const [apart, setApart] = useStored('apart', []);
  const [dealt, setDealt] = useState(Infinity); // 나눠 준 사람 수 (한 명씩 뛰어갑니다)
  const [picked, setPicked] = useState(null);
  const [note, setNote] = useState('');
  const [shot, setShot] = useState(0);
  const stage = useRef(null), alive = useAlive(), go = useNavigate();
  const ids = students.map((s) => s.id);
  const [past, setPast] = useState([]); // 되돌리기
  const kept = set.teams.map((t) => t.filter((id) => ids.includes(id)));
  const teams = set.hand || kept.some((t) => t.length) ? kept : []; // hand: 빈 모둠부터 놓고 손으로 나누는 중
  const order = teams.flatMap((t, i) => t.map((id, k) => [k, i, id])).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
  const placed = new Set(order.slice(0, dealt)), waiting = ids.filter((id) => !placed.has(id));
  const busy = dealt !== Infinity;
  const count = Math.min(ids.length, set.by === 'count' ? set.count : Math.max(1, Math.round(ids.length / set.size)));
  const name = (i) => set.names[i] || `${i + 1}모둠`;
  const landed = useHop(stage, JSON.stringify(teams) + dealt, { duration: 480, height: 50 });

  const change = (part) => { setPast((p) => [...p, { teams: set.teams, names: set.names, hand: set.hand }].slice(-30)); setSet((s) => ({ ...s, ...part })); };
  const undo = () => { setSet((s) => ({ ...s, ...past.at(-1) })); setPast(past.slice(0, -1)); setPicked(null); sfx.hop(); };
  // 모둠을 옮깁니다. to 가 -1 이면 모둠에서 뺍니다.
  function move(id, to) {
    if (teams[to]?.includes(id) || (to < 0 && waiting.includes(id))) return;
    change({ teams: teams.map((t, i) => (i === to ? [...t, id] : t.filter((x) => x !== id))), hand: true });
    sfx.hop(); setPicked(null);
  }
  const removeTeam = (i) => change({ teams: teams.filter((_, k) => k !== i), names: Object.fromEntries(Object.entries(set.names).filter(([k]) => +k !== i).map(([k, v]) => [+k > i ? +k - 1 : +k, v])) });
  useDrag(stage, { disabled: busy || !teams.length, drop: (id, to) => { landed.current = id; move(id, Number(to)); } });

  async function start() {
    setPast((p) => (teams.length ? [...p, { teams: set.teams, names: set.names, hand: set.hand }].slice(-30) : p));
    const plan = makeTeams(ids, count, apart);
    setPicked(null);
    setNote(plan.misses ? `떨어뜨릴 친구 ${plan.misses}쌍은 갈라놓지 못했습니다.` : '');
    if (!calm()) {
      setDealt(0);
      setSet((s) => ({ ...s, teams: plan.teams, hand: false }));
      await wait(500);
      for (let i = 1; i <= ids.length; i++) {
        if (!alive.on) return;
        setDealt(i); sfx.hop();
        await wait(Math.max(70, 170 - ids.length * 2));
      }
      await wait(450);
      if (!alive.on) return;
    }
    setSet((s) => ({ ...s, teams: plan.teams, hand: false }));
    setDealt(Infinity); sfx.tada(); setShot((n) => n + 1);
  }
  function click(id) {
    if (busy) return;
    if (!picked || picked === id) return setPicked(picked ? null : id);
    change({ teams: teams.map((t) => t.map((x) => (x === id ? picked : x === picked ? id : x))) });
    sfx.hop(); setPicked(null);
  }
  function toScore() {
    write('score', { teams: teams.flatMap((t, i) => (t.length ? [{ name: name(i), score: 0 }] : [])), past: [] });
    go('/kit/score');
  }
  const kid = (id) => (
    <button type="button" key={id} className={`kid${picked === id ? ' is-picked' : ''}`} data-flip={id} data-drag={id} onClick={(e) => { e.stopPropagation(); click(id); }} aria-pressed={picked === id}>
      <Face id={id} mood={picked === id ? 'wow' : 'smile'} /><span>{nameOf(id)}</span>
    </button>
  );

  return <>
    <div className="kt-stage teams" ref={stage}>
      <Confetti shot={shot} />
      {waiting.length > 0 && <div className="teams__wait" data-drop="-1">{(busy ? ids : waiting).map((id) => (busy && placed.has(id) ? <span key={id} className="kid" />
        : !busy && teams.length ? kid(id)
          : <span key={id} className="kid" data-flip={id}><Face id={id} mood={busy ? 'joy' : 'smile'} /><span>{nameOf(id)}</span></span>
      ))}</div>}
      {teams.length > 0 && <div className="teams__grid" style={{ '--n': teams.length <= 4 ? 2 : teams.length <= 9 ? 3 : 4 }}>
        {teams.map((t, i) => (
          <section key={i} className={`team${picked && !t.includes(picked) ? ' is-target' : ''}`} style={{ '--c': COLORS[i % COLORS.length] }} data-drop={i} onClick={() => picked && !busy && move(picked, i)}>
            <input aria-label={`${i + 1}번째 모둠 이름`} value={set.names[i] ?? name(i)} maxLength={10} onChange={(e) => setSet((s) => ({ ...s, names: { ...s.names, [i]: e.target.value } }))} />
            {!t.length && !busy && teams.length > 2 && <button type="button" className="team__off" aria-label={`${name(i)} 빼기`} onClick={() => removeTeam(i)}>✕</button>}
            <div>{t.filter((id) => placed.has(id)).map(kid)}</div>
          </section>
        ))}
      </div>}
      <div className="kt-action">
        {picked && <p><b>{nameOf(picked)}</b> 다른 친구를 누르면 서로 바꾸고, 모둠 빈 곳을 누르면 그리로 옮깁니다</p>}
        {!picked && !busy && waiting.length > 0 && teams.length > 0 && <p>아직 {waiting.length}명이 남았습니다. 끌어서 모둠에 넣으세요</p>}
        {!busy && waiting.length > 0 && teams.length > 0 && <button type="button" className="kt-btn" onClick={() => { change({ teams: fillTeams(teams, waiting, apart) }); sfx.tada(); }}>남은 친구 채우기</button>}
        <button type="button" className={`kt-btn${teams.length && waiting.length && !busy ? ' kt-btn--soft' : ''}`} disabled={busy || ids.length < 2} onClick={start}>{teams.length ? '다시 나누기' : '모둠 나누기'}</button>
        {!busy && past.length > 0 && <button type="button" className="kt-btn kt-btn--soft" onClick={undo}>되돌리기</button>}
        {teams.length > 1 && !busy && !waiting.length && <button type="button" className="kt-btn kt-btn--soft" onClick={toScore}>이 모둠으로 점수판 열기</button>}
      </div>
    </div>
    <aside className="kt-side">
      <ClassSize disabled={busy} />
      <Segment label="나누는 기준" value={set.by} options={[['count', '모둠 수'], ['size', '모둠 인원']]} onChange={(by) => setSet((s) => ({ ...s, by }))} />
      {set.by === 'count'
        ? <Stepper label="모둠 수" value={set.count} min={2} max={12} unit="개" onChange={(n) => setSet((s) => ({ ...s, count: n }))} />
        : <Stepper label="한 모둠에" value={set.size} min={2} max={10} unit="명" onChange={(n) => setSet((s) => ({ ...s, size: n }))} />}
      <p className="kt-hint">{ids.length}명을 {count}모둠으로, 한 모둠에 {[...new Set([Math.floor(ids.length / count), Math.ceil(ids.length / count)])].join('~')}명씩 나눕니다.</p>
      <div className="kt-row">
        <button type="button" className="kt-btn kt-btn--line" disabled={busy} onClick={() => { change({ teams: Array.from({ length: count }, () => []), hand: true }); setPicked(null); }}>빈 모둠 놓고 직접 나누기</button>
        {teams.length > 0 && <button type="button" className="kt-btn kt-btn--line" disabled={busy || teams.length >= 12} onClick={() => change({ teams: [...teams, []], hand: true })}>모둠 하나 더</button>}
      </div>
      <p className="kt-hint">친구를 끌어서 다른 모둠으로 옮길 수 있습니다.</p>
      <ApartField all={all} apart={apart} setApart={setApart} />
      {note && <p className="kt-note" role="status">{note}</p>}
    </aside>
  </>;
}
