import { useEffect, useRef, useState } from 'react';
import { clock } from './logic';
import { sfx } from './sfx';
import { useStored } from './store';
import { Confetti, Stepper } from './ui';

function Bear({ state, breath }) {
  const fur = '#8a5a3c', light = '#c99a6b', dark = '#1c1512', awake = state === 'awake', half = state === 'half';
  return (
    <svg viewBox="0 0 520 330" className={`bear is-${state}`} aria-hidden="true">
      <ellipse cx="270" cy="306" rx="235" ry="18" fill="#0003" />
      <g className="bear__body" style={{ '--b': breath }}><rect x="170" y="110" width="310" height="196" rx="82" fill={fur} /><circle cx="482" cy="222" r="22" fill={fur} /><rect x="238" y="188" width="170" height="118" rx="54" fill={light} opacity=".5" /></g>
      <rect x="376" y="256" width="92" height="50" rx="24" fill="#74492f" /><rect x="196" y="258" width="84" height="48" rx="24" fill="#74492f" />
      <g className="bear__head">
        <circle cx="72" cy="112" r="30" fill={fur} /><circle cx="72" cy="112" r="16" fill={light} /><circle cx="196" cy="112" r="30" fill={fur} /><circle cx="196" cy="112" r="16" fill={light} />
        <rect x="42" y="104" width="184" height="160" rx="42" fill={fur} />
        <rect x="90" y="184" width="88" height="66" rx="27" fill={light} /><rect x="118" y="188" width="32" height="20" rx="9" fill={dark} />
        {awake ? <><rect x="74" y="146" width="36" height="38" rx="13" fill="#fff" /><rect x="158" y="146" width="36" height="38" rx="13" fill="#fff" /><rect x="86" y="156" width="15" height="21" rx="6" fill={dark} /><rect x="168" y="156" width="15" height="21" rx="6" fill={dark} /><path d="M70 134l40 12M198 134l-40 12" stroke={dark} strokeWidth="9" strokeLinecap="round" /><rect x="106" y="214" width="56" height="32" rx="12" fill="#6a1b1d" /><path d="M114 214l7 11 7-11zM140 214l7 11 7-11z" fill="#fff" /></>
          : half ? <><path d="M76 166q16 10 32 0" fill="none" stroke={dark} strokeWidth="8" strokeLinecap="round" /><rect x="158" y="150" width="34" height="30" rx="12" fill="#fff" /><rect x="167" y="160" width="14" height="18" rx="6" fill={dark} /><rect x="156" y="146" width="38" height="13" rx="5" fill={fur} /><path d="M122 230h24" stroke={dark} strokeWidth="6" strokeLinecap="round" /></>
            : <><path d="M76 164q16 12 32 0M160 164q16 12 32 0" fill="none" stroke={dark} strokeWidth="8" strokeLinecap="round" /><path d="M120 228q14 10 28 0" fill="none" stroke={dark} strokeWidth="6" strokeLinecap="round" /></>}
        <path d="M46 116Q58 34 150 26q58 0 70 22-34 0-44 26-6 26 46 42z" fill="#3f7fd0" /><rect x="38" y="104" width="192" height="24" rx="12" fill="#f4ead8" /><circle cx="224" cy="50" r="15" fill="#f4ead8" />
      </g>
      {state === 'sleep' && [0, 1, 2].map((i) => <text key={i} className="bear__z" x={236 + i * 34} y={96 - i * 30} fontSize={28 + i * 12} style={{ '--i': i }}>Z</text>)}
    </svg>
  );
}

export default function Noise() {
  const [set, setSet] = useStored('noise', { ease: 2, minutes: 3, best: 0 });
  const [on, setOn] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState({ level: 0, wake: 0, state: 'sleep', calm: 0, woke: 0, won: false });
  const [shot, setShot] = useState(0);
  const mic = useRef(null), live = useRef(set);
  live.current = set;
  const stop = () => { mic.current?.close(); mic.current = null; setOn(false); };
  useEffect(() => () => mic.current?.close(), []);

  async function start() {
    setError('');
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      setError(e.name === 'NotFoundError' ? '마이크를 찾지 못했습니다. 연결을 확인한 뒤 다시 눌러 주세요.' : '마이크를 쓸 수 없습니다. 주소창 옆 설정에서 마이크를 허용한 뒤 다시 눌러 주세요.');
      return;
    }
    const ctx = new AudioContext(), an = ctx.createAnalyser(), data = new Float32Array(2048);
    an.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(an);
    const m = { level: 0, wake: 0, state: 'sleep', calm: 0, woke: 0, won: false };
    let last = performance.now(), hold = 0;
    const id = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000), { ease, minutes } = live.current;
      last = now;
      an.getFloatTimeDomainData(data);
      const db = 20 * Math.log10(Math.sqrt(data.reduce((s, x) => s + x * x, 0) / data.length) + 1e-6);
      // 조용한 교실이 -55dB, 떠드는 교실이 -20dB 쯤입니다. 민감도마다 12dB 씩 옮깁니다.
      const level = Math.max(0, Math.min(100, (db + 60 - (2 - ease) * 12) * 2.2));
      m.level += (level - m.level) * (level > m.level ? 0.5 : 0.15);
      if (m.won) { /* 성공한 뒤에는 그대로 둡니다 */ } else if (hold > now) { /* 깨어나 두리번거리는 동안 */ } else {
        if (m.state === 'awake') m.wake = 45;
        m.wake = Math.max(0, Math.min(100, m.wake + (m.level > 55 ? (m.level - 50) * 0.9 : -9) * dt));
        const was = m.state;
        m.state = m.wake >= 100 ? 'awake' : m.wake > 38 ? 'half' : 'sleep';
        if (m.state === 'awake' && was !== 'awake') { m.woke += 1; m.calm = 0; hold = now + 3500; sfx.growl(); } else m.calm += dt;
        if (m.calm > live.current.best) setSet((s) => ({ ...s, best: Math.floor(m.calm) }));
        if (m.calm >= minutes * 60) { m.won = true; m.state = 'sleep'; sfx.tada(); setShot((n) => n + 1); }
      }
      setView({ ...m });
    }, 100);
    mic.current = { close: () => { clearInterval(id); stream.getTracks().forEach((t) => t.stop()); ctx.close(); } };
    setView({ ...m }); setOn(true);
  }
  const text = !on ? '쉿, 곰이 막 잠들었어요' : view.won ? `${set.minutes}분 동안 푹 잤어요!` : { sleep: '새근새근 잘 자고 있어요', half: '뒤척이고 있어요. 조금만 더 작게!', awake: '으르렁! 곰이 깼어요' }[view.state];

  return <>
    <div className={`kt-stage noise is-${view.state}`}>
      <Confetti shot={shot} />
      <p className="noise__text" role="status">{text}</p>
      <div className="noise__scene"><Bear state={view.state} breath={view.level / 100} /></div>
      <div className="noise__meter" role="meter" aria-label="소리 크기" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(view.level)}>
        {Array.from({ length: 24 }, (_, i) => <i key={i} className={view.level > i * 4.17 ? 'is-on' : ''} style={{ '--h': i }} />)}
      </div>
      <div className="kt-action">
        {error && <p className="noise__error" role="alert">{error}</p>}
        {on && <p><b>{clock(Math.floor(view.calm))}</b> 조용히 버텼어요</p>}
        <button type="button" className={`kt-btn${on && !view.won ? ' kt-btn--soft' : ''}`} onClick={on ? (view.won ? () => { stop(); start(); } : stop) : start}>{on ? (view.won ? '한 번 더' : '그만하기') : '마이크 켜고 시작'}</button>
      </div>
    </div>
    <aside className="kt-side">
      <Stepper label="목표 시간" value={set.minutes} min={1} max={60} unit="분" onChange={(minutes) => setSet((s) => ({ ...s, minutes }))} />
      <label className="kt-field kt-range"><span>곰의 잠귀</span>
        <input type="range" min="0" max="4" step="0.1" value={set.ease} onChange={(e) => setSet((s) => ({ ...s, ease: Number(e.target.value) }))} />
        <small><span>어두움</span><span>밝음</span></small></label>
      <p className="kt-hint">조용한데 깨면 왼쪽으로, 시끄러운데 자면 오른쪽으로 옮기세요. 하는 중에도 바뀝니다.</p>
      <div className="noise__facts"><p>깨운 횟수 <b>{view.woke}번</b></p><p>최고 기록 <b>{clock(set.best)}</b></p></div>
      <p className="kt-hint">소리 크기만 재고, 녹음하거나 보내지 않습니다.</p>
    </aside>
  </>;
}
