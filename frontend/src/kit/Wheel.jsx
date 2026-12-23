import { useEffect, useRef, useState } from 'react';
import { wheelItems } from './logic';
import { sfx } from './sfx';
import { calm, useClass, useStored } from './store';
import { Confetti, Toggle } from './ui';

const PALETTE = ['#ff6f59', '#ffce45', '#3f8cff', '#38c793', '#a477ff', '#ff9f43'];
const SETS = [
  ['청소 당번', '칠판\n바닥 쓸기\n책상 줄 맞추기\n분리수거\n창문 닫기\n오늘은 쉬기'],
  ['오늘의 보상', '숙제 한 번 면제\n자리 먼저 고르기\n사탕 하나\n5분 자유 시간\n칭찬 박수\n한 번 더'],
  ['발표 미션', '속삭이며 말하기\n로봇처럼 말하기\n친구 칭찬 넣기\n세 문장으로\n노래하듯이\n선생님이 대신'],
];
const at = (deg, r) => [Math.cos((deg - 90) * Math.PI / 180) * r, Math.sin((deg - 90) * Math.PI / 180) * r].map((x) => x.toFixed(2)).join(' ');

export default function Wheel() {
  const { students } = useClass();
  const [set, setSet] = useStored('wheel', { text: SETS[0][1], out: false });
  const [turn, setTurn] = useState(0);
  const [won, setWon] = useState(null);
  const [busy, setBusy] = useState(false);
  const [shot, setShot] = useState(0);
  const disc = useRef(null), needle = useRef(null), frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const items = wheelItems(set.text), n = items.length, grab = useRef({});
  const under = (deg) => { const a = (((-deg) % 360) + 360) % 360; return items.findIndex((x) => a < x.to); }; // 바늘 아래 칸
  const color = (i) => PALETTE[i === n - 1 && n % PALETTE.length === 1 ? 2 : i % PALETTE.length];

  function spin(dir = 1, from = turn) {
    const a = Math.random() * 360, it = items.find((x) => a < x.to) ?? items[n - 1];
    const stop = it.from + (it.to - it.from) * (0.15 + Math.random() * 0.7), mod = (x) => ((x % 360) + 360) % 360;
    const to = dir > 0 ? from + 360 * 6 + mod(-stop - from) : from - 360 * 6 - mod(from + stop), time = calm() ? 1 : 5600;
    let start, last = under(from);
    setBusy(true); setWon(null);
    const step = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / time), now = from + (to - from) * (1 - (1 - p) ** 3.6);
      disc.current.style.transform = `rotate(${now}deg)`;
      if (under(now) !== last) {
        last = under(now);
        if (!calm()) { sfx.tick(); needle.current.animate([{ transform: `rotate(${-16 * dir}deg)` }, { transform: 'none' }], { duration: 130, easing: 'ease-out' }); }
      }
      if (p < 1) { frame.current = requestAnimationFrame(step); return; }
      setTurn(to); setBusy(false); setWon(it.text); sfx.tada(); setShot((x) => x + 1);
    };
    frame.current = requestAnimationFrame(step);
  }
  // 손으로 돌리기. 세게 놓으면 그 방향으로 돌고, 살살 놓으면 그 자리에 섭니다.
  const angle = (e) => { const b = e.currentTarget.querySelector('svg').getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
  function hold(e) { if (e.button !== 0) return; grab.current = { on: true, last: angle(e), deg: turn, moved: 0, speed: 0, t: e.timeStamp }; e.currentTarget.setPointerCapture(e.pointerId); }
  function drag(e) {
    const g = grab.current;
    if (!g.on) return;
    const a = angle(e), d = ((a - g.last + 540) % 360) - 180, dt = Math.max(1, e.timeStamp - g.t);
    g.last = a; g.t = e.timeStamp; g.deg += d; g.moved += Math.abs(d); g.speed = g.speed * 0.6 + (d / dt) * 400;
    disc.current.style.transform = `rotate(${g.deg}deg)`;
  }
  function release(e) {
    const g = grab.current;
    if (!g.on) return;
    g.on = false;
    if (g.moved < 4) return;
    if (e.type === 'pointerup' && Math.abs(g.speed) > 60 && e.timeStamp - g.t < 120) spin(Math.sign(g.speed), g.deg); else setTurn(g.deg);
  }
  const press = () => { if ((grab.current.moved ?? 0) < 4) spin(1, turn); grab.current = {}; };
  function close() {
    if (set.out && n > 2) {
      const lines = set.text.split('\n'), i = lines.findIndex((s) => wheelItems(s)[0]?.text === won);
      setSet((s) => ({ ...s, text: lines.filter((_, k) => k !== i).join('\n') }));
    }
    setWon(null);
  }

  return <>
    <div className="kt-stage wheel">
      <Confetti shot={shot} />
      <button type="button" className="wheel__box" onClick={press} onPointerDown={hold} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} disabled={busy || n < 2 || won !== null} aria-label="돌림판 돌리기">
        <svg viewBox="-110 -110 220 220">
          <circle r="107" fill="#7d2a1c" /><circle r="103" fill="#fff6e6" />
          <g ref={disc} style={{ transform: `rotate(${turn}deg)` }}>
            {items.map(({ text, from, to }, i) => {
              const slice = to - from, size = Math.min(11, 150 / Math.max(6, [...text].length + 1), slice * 0.62);
              return <g key={i}>
                <path d={n === 1 ? 'M0-98a98 98 0 1 0 .01 0z' : `M0 0L${at(from, 98)}A98 98 0 ${slice > 180 ? 1 : 0} 1 ${at(to, 98)}Z`} fill={color(i)} stroke="#fff6e6" strokeWidth="1" />
                <text transform={`rotate(${(from + to) / 2 - 90}) translate(92 0)`} textAnchor="end" dominantBaseline="central" fontSize={size} fill={color(i) === '#ffce45' || color(i) === '#ff9f43' ? '#3a2408' : '#fff'}>{text}</text>
              </g>;
            })}
          </g>
          {Array.from({ length: 24 }, (_, i) => <circle key={i} className="wheel__bulb" cx={Math.cos(i * Math.PI / 12) * 105} cy={Math.sin(i * Math.PI / 12) * 105} r="1.9" style={{ '--i': i % 2 }} />)}
          <circle r="15" fill="#7d2a1c" /><circle r="11.5" fill="#fff6e6" />
          <text y=".8" textAnchor="middle" dominantBaseline="central" fontSize="7" fill="#7d2a1c">{busy ? '' : '돌리기'}</text>
          <g transform="translate(0 -106)"><path ref={needle} className="wheel__pin" d="M-8-3a8 8 0 0 1 16 0L0 17z" fill="#1f2b3d" /></g>
        </svg>
      </button>
      {won !== null && <div className="won" role="dialog" aria-label="돌림판 결과" onClick={(e) => e.target === e.currentTarget && close()}>
        <p className="won__text" aria-live="assertive">{won}</p>
        <div className="won__buttons"><button type="button" className="kt-btn" onClick={close}>확인</button></div>
      </div>}
      <div className="kt-action"><button type="button" className="kt-btn" disabled={busy || n < 2} onClick={() => spin()}>돌리기</button></div>
    </div>
    <aside className="kt-side">
      <label className="kt-area"><span>칸에 적을 내용 <b>{n}</b></span>
        <textarea rows="9" value={set.text} disabled={busy} onChange={(e) => setSet((s) => ({ ...s, text: e.target.value }))} placeholder="한 줄에 하나씩" /></label>
      <p className="kt-hint">사탕*3 처럼 적으면 칸이 세 배 넓어집니다. 판을 잡아 직접 돌려도 됩니다.</p>
      <div className="kt-row">
        {SETS.map(([name, text]) => <button type="button" key={name} className="kt-btn kt-btn--line" disabled={busy} onClick={() => setSet((s) => ({ ...s, text }))}>{name}</button>)}
        <button type="button" className="kt-btn kt-btn--line" disabled={busy} onClick={() => setSet((s) => ({ ...s, text: students.map((x) => x.name).join('\n') }))}>우리 반 이름</button>
      </div>
      <Toggle label="나온 칸은 빼기" value={set.out} onChange={(out) => setSet((s) => ({ ...s, out }))} />
    </aside>
  </>;
}
