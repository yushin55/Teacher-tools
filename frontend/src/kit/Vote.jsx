import { useState } from 'react';
import Face, { COLORS } from './Face';
import { countVotes, shuffle } from './logic';
import { sfx } from './sfx';
import { calm, useAlive, useClass, useStored, wait } from './store';
import { Confetti, Stepper } from './ui';

const START = { title: '반장 선거', seats: 1, voters: 0, mode: 'device', people: [{ name: '', word: '' }, { name: '', word: '' }], phase: 'setup', votes: [], round: 1 };

// 다섯 표마다 正 한 글자. 획을 하나씩 긋습니다.
function Tally({ n }) {
  const strokes = ['M4 5H28', 'M16 5V28', 'M16 16H26', 'M8 14V28', 'M2 28H30'];
  return <span className="tally" aria-hidden="true">{Array.from({ length: Math.ceil(n / 5) }, (_, k) => (
    <svg key={k} viewBox="0 0 32 33">{strokes.slice(0, Math.min(5, n - k * 5)).map((d) => <path key={d} d={d} pathLength="1" />)}</svg>
  ))}</span>;
}

export default function Vote() {
  const { all, students } = useClass();
  const [v, setV] = useStored('vote', START);
  const [choice, setChoice] = useState(null);
  const [step, setStep] = useState('wait'); // 투표소: wait → ballot → drop
  const [opened, setOpened] = useState(v.phase === 'result' ? Infinity : 0);
  const [slip, setSlip] = useState(null);
  const [busy, setBusy] = useState(false);
  const [shot, setShot] = useState(0);
  const alive = useAlive();
  const update = (part) => setV((s) => ({ ...s, ...part }));
  const people = v.people.map((p, i) => ({ ...p, name: p.name.trim() || `후보 ${i + 1}`, no: p.no ?? i + 1 }));
  const total = v.voters || students.length;
  const paper = v.mode === 'paper';
  const seen = paper ? v.votes : v.votes.slice(0, opened);
  const { counts, order, winners, tie } = countVotes(seen, people.length, v.seats);
  const most = Math.max(1, ...countVotes(v.votes, people.length).counts);
  const result = v.phase === 'result';

  const editPerson = (i, key, value) => update({ people: v.people.map((p, k) => (k === i ? { ...p, [key]: value } : p)) });
  function begin(mode) {
    update({ mode, phase: mode === 'paper' ? 'count' : 'vote', votes: [] });
    setChoice(null); setStep('wait'); setOpened(0);
  }
  async function cast() {
    // 누가 어떤 표를 넣었는지 알 수 없게 아무 자리에나 끼워 넣습니다.
    const at = Math.floor(Math.random() * (v.votes.length + 1)), votes = [...v.votes.slice(0, at), choice, ...v.votes.slice(at)];
    setStep('drop'); sfx.drop();
    await wait(calm() ? 200 : 1100);
    update({ votes });
    setChoice(null); setStep('wait');
  }
  function openBox() {
    update({ phase: 'count', votes: shuffle(v.votes) });
    setOpened(0); setSlip(null);
  }
  async function openOne(i, quick) {
    setSlip({ key: i, who: v.votes[i] }); sfx.pop();
    await wait(quick ? 330 : 700);
    if (!alive.on) return;
    sfx.stamp(); setOpened(i + 1);
  }
  async function openNext() { setBusy(true); await openOne(opened); setBusy(false); }
  async function openRest() {
    setBusy(true);
    for (let i = opened; i < v.votes.length && alive.on; i++) {
      const last = v.votes.length - i <= 3; // 마지막 세 표는 뜸을 들입니다
      if (last && !calm()) { sfx.drum(0.9); await wait(950); }
      await openOne(i, !last);
      await wait(last ? 350 : 130);
    }
    setBusy(false);
  }
  function finish() {
    update({ phase: 'result' });
    setOpened(Infinity); setSlip(null);
    if (winners.length) { sfx.tada(); setShot((n) => n + 1); }
  }
  function runoff() {
    update({ people: tie.map((i) => ({ ...v.people[i], name: people[i].name, no: people[i].no })), seats: v.seats - winners.length, round: v.round + 1, phase: v.mode === 'paper' ? 'count' : 'vote', votes: [] });
    setStep('wait'); setOpened(0);
  }
  const heading = v.round > 1 ? `${v.title} 결선 투표` : v.title;

  const board = <div className="count">
    <ul>{(result ? order : people.map((_, i) => i)).map((i) => (
      <li key={i} className={result && winners.includes(i) ? 'is-won' : ''} style={{ '--c': COLORS[(people[i].no - 1) % COLORS.length] }}>
        <Face id={people[i].name} mood={result ? (winners.includes(i) ? 'joy' : 'smile') : slip?.who === i ? 'wow' : 'smile'} />
        <div><b>{people[i].no}. {people[i].name}</b><Tally n={counts[i]} /><i style={{ '--p': counts[i] / most }} /></div>
        <strong>{counts[i]}</strong>
        {paper && !result && <button type="button" className="kt-btn" disabled={v.votes.length >= total} onClick={() => { update({ votes: [...v.votes, i] }); sfx.stamp(); }}>한 표</button>}
        {paper && !result && <button type="button" className="kt-btn kt-btn--soft count__off" aria-label={`${people[i].name} 한 표 빼기`} disabled={!counts[i]} onClick={() => { const at = v.votes.lastIndexOf(i); update({ votes: v.votes.filter((_, k) => k !== at) }); sfx.drop(); }}>−</button>}
      </li>
    ))}</ul>
    <p>{paper ? `${total}표 중 ${seen.length}표` : `${v.votes.length}표 중 ${seen.length}표`} 개표, 기권·무효 {seen.filter((x) => x < 0).length}표</p>
  </div>;

  return <>
    <div className={`kt-stage vote is-${v.phase}`}>
      <Confetti shot={shot} />
      {v.phase === 'setup' && <div className="vote__setup">
        <input className="vote__title" aria-label="선거 이름" value={v.title} maxLength={16} onChange={(e) => update({ title: e.target.value })} />
        <ul>{v.people.map((p, i) => (
          <li key={i} style={{ '--c': COLORS[i % COLORS.length] }}>
            <em>{i + 1}</em><Face id={people[i].name} />
            <div>
              <input list="kit-names" aria-label={`${i + 1}번 후보 이름`} placeholder="후보 이름" value={p.name} maxLength={12} onChange={(e) => editPerson(i, 'name', e.target.value)} />
              <input aria-label={`${i + 1}번 후보 한마디`} placeholder="공약 한마디 (선택)" value={p.word} maxLength={30} onChange={(e) => editPerson(i, 'word', e.target.value)} />
            </div>
            {v.people.length > 2 && <button type="button" aria-label={`${i + 1}번 후보 빼기`} onClick={() => update({ people: v.people.filter((_, k) => k !== i) })}>✕</button>}
          </li>
        ))}
        {v.people.length < 8 && <li><button type="button" className="vote__add" onClick={() => update({ people: [...v.people, { name: '', word: '' }] })}>후보 추가</button></li>}
        </ul>
        <datalist id="kit-names">{all.map((s) => <option key={s.id} value={s.name} />)}</datalist>
      </div>}

      {v.phase === 'vote' && <div className="booth">
        <h2>{heading}</h2>
        {step === 'wait' && (v.votes.length < total ? <div className="booth__wait">
          <Box />
          <p><b>{v.votes.length + 1}번째</b> 친구, 나와서 투표하세요</p>
          <button type="button" className="kt-btn" onClick={() => { setStep('ballot'); sfx.pop(); }}>투표용지 받기</button>
        </div> : <div className="booth__wait"><Box /><p>모두 투표했습니다</p><button type="button" className="kt-btn" onClick={openBox}>투표함 열기</button></div>)}
        {step !== 'wait' && <div className={`ballot${step === 'drop' ? ' is-drop' : ''}`} role="radiogroup" aria-label="투표용지">
          <h3>{heading} 투표용지</h3>
          {people.map((p, i) => (
            <button type="button" key={i} role="radio" aria-checked={choice === i} disabled={step === 'drop'} onClick={() => { setChoice(i); sfx.stamp(); }}>
              <em>{p.no}</em><span><b>{p.name}</b>{p.word && <small>{p.word}</small>}</span><i>{choice === i && <Stamp />}</i>
            </button>
          ))}
          <button type="button" className="ballot__none" role="radio" aria-checked={choice === -1} disabled={step === 'drop'} onClick={() => setChoice(-1)}>기권할게요{choice === -1 && ' (고름)'}</button>
        </div>}
        {step === 'ballot' && <button type="button" className="kt-btn" disabled={choice === null} onClick={cast}>접어서 투표함에 넣기</button>}
      </div>}

      {(v.phase === 'count' || result) && <div className="vote__count">
        <h2>{result ? (winners.length ? <>{winners.map((i) => people[i].name).join(', ')} <small>당선</small></> : tie.length ? '표가 똑같습니다' : '당선자가 없습니다') : `${heading} 개표`}</h2>
        {!paper && !result && <div className="slip-spot" aria-live="polite">{slip && <span key={slip.key} className="slip">{slip.who < 0 ? '기권' : `${people[slip.who].no}. ${people[slip.who].name}`}</span>}</div>}
        {board}
      </div>}

      <div className="kt-action">
        {v.phase === 'setup' && <>
          <button type="button" className="kt-btn" onClick={() => begin('device')}>이 기기로 투표 시작</button>
          <button type="button" className="kt-btn kt-btn--soft" onClick={() => begin('paper')}>종이 투표 개표하기</button>
        </>}
        {v.phase === 'count' && !paper && (opened < v.votes.length ? <>
          <button type="button" className="kt-btn" disabled={busy} onClick={openNext}>한 표 열기</button>
          <button type="button" className="kt-btn kt-btn--soft" disabled={busy} onClick={openRest}>끝까지 열기</button>
        </> : <button type="button" className="kt-btn" disabled={busy} onClick={finish}>결과 발표</button>)}
        {v.phase === 'count' && paper && <>
          <button type="button" className="kt-btn kt-btn--soft" disabled={v.votes.length >= total} onClick={() => update({ votes: [...v.votes, -1] })}>무효표</button>
          <button type="button" className="kt-btn kt-btn--soft" disabled={!v.votes.length} onClick={() => update({ votes: v.votes.slice(0, -1) })}>한 표 취소</button>
          <button type="button" className="kt-btn" disabled={!v.votes.length} onClick={finish}>결과 발표</button>
        </>}
        {result && <>
          {tie.length > 0 && <button type="button" className="kt-btn" onClick={runoff}>동점 {tie.length}명 결선 투표</button>}
          <button type="button" className="kt-btn kt-btn--soft" onClick={() => update({ ...START, seats: 1, voters: v.voters, title: v.title })}>새 선거</button>
        </>}
      </div>
    </div>
    <aside className="kt-side">
      {v.phase === 'setup' ? <>
        <Stepper label="뽑을 사람" value={v.seats} min={1} max={Math.max(1, v.people.length - 1)} unit="명" onChange={(seats) => update({ seats })} />
        <Stepper label="투표할 사람" value={total} min={1} max={60} unit="명" onChange={(voters) => update({ voters })} />
        <p className="kt-hint">한 명씩 나와 투표하면 표가 섞여 담깁니다. 누가 누구를 뽑았는지는 남지 않습니다.</p>
      </> : <>
        {v.phase === 'vote' && <div className="kt-meter"><b>{v.votes.length}<small> / {total}명 투표</small></b><i style={{ '--p': v.votes.length / total }} /></div>}
        {!result && (paper || v.phase === 'vote') && <Stepper label="투표할 사람" value={total} min={Math.max(1, v.votes.length)} max={60} unit="명" onChange={(voters) => update({ voters })} />}
        {v.phase === 'vote' && <button type="button" className="kt-btn kt-btn--line" disabled={!v.votes.length || step !== 'wait'} onClick={openBox}>여기서 투표 마감</button>}
        {!result && <button type="button" className="kt-btn kt-btn--line" onClick={() => confirm('지금까지의 표가 모두 지워집니다. 처음으로 돌아갈까요?') && update({ phase: 'setup', votes: [] })}>처음으로</button>}
      </>}
    </aside>
  </>;
}

const Box = () => <svg className="box" viewBox="0 0 220 180" aria-hidden="true">
  <path d="M20 60h180v104a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10z" fill="#f6efe2" /><path d="M10 40h200v26H10z" fill="#e5533d" /><rect x="66" y="48" width="88" height="9" rx="4.5" fill="#3b120c" />
  <circle cx="110" cy="118" r="34" fill="none" stroke="#e5533d" strokeWidth="7" /><path d="M106 97v42M106 115l16 12" stroke="#e5533d" strokeWidth="7" strokeLinecap="round" />
</svg>;
const Stamp = () => <svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" fill="none" stroke="#d8362a" strokeWidth="5" /><path d="M27 15v31M27 28l12 9" stroke="#d8362a" strokeWidth="5" strokeLinecap="round" /></svg>;
