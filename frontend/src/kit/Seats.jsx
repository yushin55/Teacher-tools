import { useRef, useState } from 'react';
import Face from './Face';
import { arrangeSeats, deskMate, explainPlan, matesOf, seatPlan, shuffle } from './logic';
import { sfx } from './sfx';
import { calm, useAlive, useClass, useStored, wait } from './store';
import { ApartField, ClassSize, Confetti, Segment, Stepper, Toggle, useDrag, useHop } from './ui';

export default function Seats() {
  const { all, students, nameOf } = useClass();
  const [set, setSet] = useStored('seats', { cols: 6, pair: true, avoid: true, show: 'run', seats: [], fixed: [], front: [], last: [] });
  const [apart, setApart] = useStored('apart', []);
  const [picked, setPicked] = useState(null);
  const [covered, setCovered] = useState(new Set());
  const [busy, setBusy] = useState(false);
  const [flip, setFlip] = useState(false); // 교탁에서 본 방향
  const [note, setNote] = useState([]); // 지키지 못한 조건과 그 까닭
  const [shot, setShot] = useState(0);
  const room = useRef(null), alive = useAlive();
  const [past, setPast] = useState([]); // 되돌리기
  const [desks, setDesks] = useState(false); // 책상을 놓고 치우는 중
  const update = (part) => setSet((s) => ({ ...s, ...part }));

  // 저장된 배치에서 빠진 학생은 비우고, 새 학생은 빈자리에 앉힙니다.
  const ids = students.map((s) => s.id);
  const closed = set.closed ?? [], want = set.rows ?? 0;
  const seats = arrangeSeats({ saved: set.seats, ids, cols: set.cols, rows: want, closed });
  const rows = seats.length / set.cols, used = Math.max(1, Math.ceil((seats.findLastIndex(Boolean) + 1) / set.cols));
  const landed = useHop(room, seats.join() + flip);
  const change = (part) => { setPast((p) => [...p, { seats, closed, rows: want, fixed: set.fixed }].slice(-30)); update(part); };
  const undo = () => { update(past.at(-1)); setPast(past.slice(0, -1)); setPicked(null); sfx.hop(); };
  // 두 자리를 맞바꿉니다. 치운 자리에 놓으면 책상이 다시 생깁니다.
  function swap(from, to) {
    const next = [...seats];
    [next[from], next[to]] = [next[to], next[from]];
    change({ seats: next, closed: closed.filter((s) => s !== to) });
    sfx.hop(); setPicked(null);
  }
  function toggleDesk(s) {
    const next = [...seats];
    next[s] = null; // 앉아 있던 친구는 빈자리로 갑니다
    change({ seats: next, closed: closed.includes(s) ? closed.filter((x) => x !== s) : [...closed, s], rows });
    sfx.pop();
  }
  useDrag(room, {
    disabled: busy || covered.size > 0 || desks,
    drop: (id, to) => { const from = seats.indexOf(id); if (from < 0 || from === Number(to)) return; landed.current = id; swap(from, Number(to)); },
  });

  async function start() {
    const fixed = Object.fromEntries(set.fixed.filter((id) => seats.includes(id)).map((id) => [seats.indexOf(id), id]));
    const opts = { ids, cols: set.cols, size: seats.length, slots: seats.flatMap((id, s) => (id ? [s] : [])), pair: set.pair, fixed, apart, front: set.front, last: set.avoid ? matesOf(seats, set.cols, set.pair) : [] };
    const plan = seatPlan(opts), why = explainPlan(opts, plan.broken);
    setPast((p) => [...p, { seats, closed, rows: want, fixed: set.fixed }].slice(-30));
    setPicked(null); setNote([]); setBusy(true);
    if (set.show === 'run' && !calm()) {
      sfx.drum(1.9);
      const free = plan.seats.map((id, s) => (id && !fixed[s] ? s : -1)).filter((s) => s >= 0);
      for (let k = 0; k < 3; k++) {
        const mix = shuffle(free.map((s) => plan.seats[s])), next = [...plan.seats];
        free.forEach((s, i) => { next[s] = mix[i]; });
        update({ seats: next }); sfx.hop();
        await wait(620);
        if (!alive.on) return update({ seats: plan.seats });
      }
    }
    if (set.show === 'open') setCovered(new Set(plan.seats.flatMap((id, s) => (id && !fixed[s] ? [s] : []))));
    else { sfx.tada(); setShot((n) => n + 1); }
    update({ seats: plan.seats });
    setBusy(false);
    // 앞줄에 못 앉은 친구는 까닭이 같으면 한 줄로 묶습니다
    const merged = why.reduce((out, b) => {
      const same = b.kind === 'front' && out.find((x) => x.kind === 'front' && x.cause === b.cause && x.who.join() === b.who.join());
      if (same) same.ids = [...same.ids, ...b.ids]; else out.push({ ...b });
      return out;
    }, []);
    setNote(merged.map((b) => explain(b, nameOf)));
  }

  function open(seat) {
    sfx.pop();
    const next = new Set(covered);
    next.delete(seat);
    setCovered(next);
    if (!next.size) { sfx.tada(); setShot((n) => n + 1); }
  }
  async function openAll() {
    setBusy(true);
    const left = [...covered].sort((a, b) => b - a);
    for (const s of left) {
      if (!alive.on) return;
      sfx.pop();
      setCovered((c) => { const n = new Set(c); n.delete(s); return n; });
      await wait(left.length > 20 ? 260 : 380);
    }
    sfx.tada(); setShot((n) => n + 1); setBusy(false);
  }

  function click(seat) {
    if (busy) return;
    if (desks) return toggleDesk(seat);
    if (covered.has(seat)) return open(seat);
    if (covered.size) return;
    if (picked === null) { if (seats[seat]) setPicked(seat); return; }
    if (picked !== seat) return swap(picked, seat);
    setPicked(null);
  }
  const mark = (key) => {
    const id = seats[picked];
    update({ [key]: set[key].includes(id) ? set[key].filter((x) => x !== id) : [...set[key], id] });
    setPicked(null);
  };
  const who = picked !== null && seats[picked];

  return <>
    <div className="kt-stage seats">
      <Confetti shot={shot} />
      <div className={`seats__room${flip ? ' is-flip' : ''}`}>
        <div className="seats__board">칠판</div>
        <div className="seats__area">
          <div className={`seats__grid${desks ? ' is-desks' : ''}`} ref={room} style={{ '--cols': set.cols, '--rows': rows }}>
            {(flip ? seats.map((_, i) => seats.length - 1 - i) : seats.map((_, i) => i)).map((s) => {
              const id = seats[s], hidden = covered.has(s);
              const left = flip ? s % set.cols % 2 === 1 : s % set.cols % 2 === 0;
              const shut = closed.includes(s);
              const joined = set.pair && deskMate(s, set.cols) >= 0 ? (left ? ' is-left' : ' is-right') : '';
              return (
                <button type="button" key={s} className={`desk${joined}${id && set.fixed.includes(id) ? ' is-fixed' : ''}${picked === s ? ' is-picked' : ''}${id ? '' : ' is-empty'}${hidden ? ' is-hidden' : ''}${shut ? ' is-shut' : ''}`}
                  data-drop={s} data-drag={id && !hidden ? id : undefined} tabIndex={shut && !desks ? -1 : undefined}
                  onClick={() => click(s)} aria-label={desks ? `${shut ? '책상 놓기' : '책상 치우기'}${id ? ` (${nameOf(id)})` : ''}` : hidden ? '가려진 자리 열기' : id ? `${nameOf(id)} 자리` : '빈자리'}>
                  {id && !hidden && <span className="desk__kid" data-flip={id} data-ghost=""><Face id={id} mood={busy ? 'joy' : 'smile'} /></span>}
                  <span className="desk__top">{hidden ? '?' : id ? nameOf(id) : ''}</span>
                  {id && !hidden && set.fixed.includes(id) && <i className="desk__mark desk__mark--fix">📌 고정</i>}
                  {id && !hidden && !set.fixed.includes(id) && set.front.includes(id) && <i className="desk__mark">앞자리</i>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="kt-action">
        {desks ? <>
          <p>책상을 누르면 치우고, 빈 곳을 누르면 다시 놓습니다</p>
          <button type="button" className="kt-btn" onClick={() => setDesks(false)}>다 됐어요</button>
          <button type="button" className="kt-btn kt-btn--soft" disabled={!closed.length} onClick={() => change({ closed: [] })}>모두 다시 놓기</button>
        </> : who ? <>
          <p><b>{nameOf(who)}</b> 다른 자리를 누르면 서로 바꿉니다</p>
          <button type="button" className="kt-btn kt-btn--soft" onClick={() => mark('fixed')}>{set.fixed.includes(who) ? '고정 풀기' : '이 자리에 고정'}</button>
          <button type="button" className="kt-btn kt-btn--soft" onClick={() => mark('front')}>{set.front.includes(who) ? '앞자리 해제' : '늘 앞자리로'}</button>
        </> : covered.size ? <>
          <p>자리를 눌러 하나씩 여세요</p>
          <button type="button" className="kt-btn" disabled={busy} onClick={openAll}>뒷자리부터 차례로 열기</button>
        </> : <button type="button" className="kt-btn" disabled={busy || ids.length < 2} onClick={start}>자리 바꾸기</button>}
        {!who && !desks && !covered.size && past.length > 0 && <button type="button" className="kt-btn kt-btn--soft" disabled={busy} onClick={undo}>되돌리기</button>}
      </div>
    </div>
    <aside className="kt-side">
      {note.length > 0 && <div className="kt-note kt-note--list" role="status">
        <p>지키지 못한 조건이 있어요. 아래를 고치고 다시 돌려 보세요.</p>
        <ul>{note.map(([head, why], i) => <li key={i}><b>{head}</b> {why}</li>)}</ul>
      </div>}
      <Segment label="바꾸는 방법" value={set.show} options={[['run', '우르르 이동'], ['open', '하나씩 공개']]} onChange={(show) => update({ show })} />
      <ClassSize disabled={busy || covered.size > 0} />
      <Stepper label="한 줄에" value={set.cols} min={2} max={10} unit="명" disabled={busy || covered.size > 0} onChange={(cols) => { setPast([]); update({ cols, seats: seats.filter(Boolean), closed: [], rows: 0 }); }} />
      <Stepper label="줄 수" value={rows} min={used} max={12} unit="줄" disabled={busy || covered.size > 0} onChange={(n) => change({ seats, rows: n })} />
      <button type="button" className="kt-btn kt-btn--line" aria-pressed={desks} disabled={busy || covered.size > 0} onClick={() => { setPicked(null); setDesks(!desks); }}>책상 놓기·치우기</button>
      <Toggle label="짝꿍 자리" hint="두 자리씩 붙여 놓기" value={set.pair} onChange={(pair) => update({ pair })} />
      {set.pair && <Toggle label="지난번 짝 피하기" value={set.avoid} onChange={(avoid) => update({ avoid })} />}
      <details className="kt-more" open={set.fixed.some((id) => ids.includes(id)) || undefined}>
        <summary>자리 고정할 친구 {set.fixed.filter((id) => ids.includes(id)).length > 0 && <b>{set.fixed.filter((id) => ids.includes(id)).length}</b>}</summary>
        <p className="kt-hint">고른 친구는 자리를 바꿔도 지금 자리에 그대로 앉아 있습니다.</p>
        <div className="kt-fixchips">
          {seats.filter(Boolean).map((id) => (
            <button type="button" key={id} aria-pressed={set.fixed.includes(id)} disabled={busy || covered.size > 0}
              onClick={() => update({ fixed: set.fixed.includes(id) ? set.fixed.filter((x) => x !== id) : [...set.fixed, id] })}>
              {set.fixed.includes(id) && <span aria-hidden="true">📌 </span>}{nameOf(id)}
            </button>
          ))}
        </div>
        {set.fixed.some((id) => ids.includes(id)) && <button type="button" className="kt-link" onClick={() => update({ fixed: [] })}>고정 모두 풀기</button>}
      </details>
      <ApartField all={all} apart={apart} setApart={setApart} />

      <p className="kt-hint">친구를 끌어서 원하는 자리에 놓으세요. 친구를 눌러 늘 앞자리에 앉히거나, 아래 '자리 고정할 친구'에서 자리를 고정할 수 있습니다.</p>
      <div className="kt-row">
        <button type="button" className="kt-btn kt-btn--line" onClick={() => setFlip(!flip)}>{flip ? '학생 쪽에서 보기' : '교탁에서 보기'}</button>
        <button type="button" className="kt-btn kt-btn--line" disabled={covered.size > 0} onClick={() => print()}>인쇄</button>
      </div>
    </aside>
  </>;
}

// 지키지 못한 조건 하나 → [무엇이 깨졌는지, 왜 그랬고 무엇을 고치면 되는지]
function explain(b, nameOf) {
  const two = b.ids.map(nameOf).join(' · ');
  const end = two.charCodeAt(two.length - 1) - 0xac00, ga = end < 0 || end > 11171 ? '이(가)' : end % 28 ? '이' : '가';
  const head = b.kind === 'apart' ? `${two}${ga} 붙어 앉았어요.` : b.kind === 'front' ? `${two}${ga} 앞줄에 못 앉았어요.` : `${two}${ga} 또 짝이 됐어요.`;
  const who = b.who.map(nameOf).join(' · ');
  const what = b.kind === 'apart' ? '떼어 놓을' : b.kind === 'front' ? '앞줄에 둘' : '짝을 바꿀';
  const why = {
    pinned: b.kind === 'front'
      ? `자리를 고정해 두어 앞줄로 옮길 수 없었어요. '자리 고정할 친구'에서 ${who} 고정을 풀어 주세요.`
      : `두 친구 모두 자리를 고정해 두어 옮길 수 없었어요. '자리 고정할 친구'에서 한 명의 고정을 풀어 주세요.`,
    fixed: `고정한 자리가 많아 남은 자리로는 ${what} 곳이 없었어요. '자리 고정할 친구'에서 ${who ? `${who} 고정을` : '고정 몇 개를'} 풀어 보세요.`,
    front: b.kind === 'apart'
      ? '앞자리 친구들을 앞줄에 모으느라 떼어 놓을 자리가 없었어요. 친구를 눌러 \'앞자리 해제\'를 하거나 \'한 줄에\' 인원을 늘려 보세요.'
      : '앞자리 친구들을 앞줄에 모으느라 짝을 바꿀 자리가 없었어요. 친구를 눌러 \'앞자리 해제\'를 해 보세요.',
    apart: b.many > 1
      ? `${who}의 떨어뜨릴 친구가 ${b.many}명이라 모두 피할 자리가 없었어요. '떨어뜨릴 친구'에서 덜 급한 조건을 지워 보세요.`
      : `다른 '떨어뜨릴 친구' 조건과 겹쳐 ${what} 자리가 없었어요. '떨어뜨릴 친구'에서 덜 급한 조건을 지워 보세요.`,
    last: `'지난번 짝 피하기' 때문에 ${what} 자리가 모자랐어요. 이번에는 '지난번 짝 피하기'를 꺼 보세요.`,
    room: b.kind === 'front'
      ? "앞자리 친구가 앞줄 자리보다 많아요. '늘 앞자리' 친구를 줄이거나 '한 줄에' 인원을 늘려 보세요."
      : "지금 자리 모양으로는 방법이 없었어요. '한 줄에' 인원을 바꾸거나 다른 조건을 줄여 보세요.",
  }[b.cause];
  return [head, why];
}
