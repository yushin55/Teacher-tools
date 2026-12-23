import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MAX_CLASS, clampCount } from './logic';
import { calm, useClass } from './store';

// 버튼으로 하나씩 바꾸거나 숫자를 직접 적습니다.
export function Stepper({ label, value, min, max, onChange, unit = '', step = 1, disabled = false }) {
  const [draft, setDraft] = useState(null); // 적는 중인 글자
  const down = Math.ceil(value / step) * step - step, up = Math.floor(value / step) * step + step;
  const commit = () => {
    if (draft === null) return;
    const next = clampCount(draft, min, max, value);
    setDraft(null);
    if (next !== value) onChange(next);
  };
  return (
    <div className="kt-field kt-stepper" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label={`${label} 줄이기`} disabled={disabled || value <= min} onClick={() => onChange(Math.max(min, down))}>−</button>
      <label><input inputMode="numeric" aria-label={`${label} 직접 적기`} value={draft ?? value} maxLength={3} disabled={disabled}
        onFocus={(e) => e.target.select()} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />{unit}</label>
      <button type="button" aria-label={`${label} 늘리기`} disabled={disabled || up > max} onClick={() => onChange(up)}>+</button>
    </div>
  );
}

// 이름 명단이 없을 때 도구 옆에서 바로 인원수를 정합니다.
export function ClassSize({ disabled }) {
  const { all, byName, setCount } = useClass();
  return byName ? null : <Stepper label="우리 반" value={all.length} min={2} max={MAX_CLASS} unit="명" disabled={disabled} onChange={setCount} />;
}

export function Segment({ label, value, options, onChange }) {
  return (
    <div className="kt-field">
      <span>{label}</span>
      <div className="kt-segment" role="group" aria-label={label}>
        {options.map(([key, text]) => <button type="button" key={key} aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>)}
      </div>
    </div>
  );
}

export function Toggle({ label, hint, value, onChange }) {
  return (
    <label className="kt-toggle">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}{hint && <small>{hint}</small>}</span>
    </label>
  );
}

// 떨어뜨려 앉힐 친구 (자리 바꾸기와 모둠 나누기가 함께 씁니다)
export function ApartField({ all, apart, setApart }) {
  const pick = useRef([]);
  const add = () => {
    const [a, b] = pick.current.map((el) => el.value);
    if (!a || !b || a === b || apart.some((p) => p.includes(a) && p.includes(b))) return;
    setApart([...apart, [a, b]]);
    pick.current.forEach((el) => { el.value = ''; });
  };
  const name = (id) => all.find((s) => s.id === id)?.name;
  const shown = apart.filter((p) => p.every(name));
  return (
    <details className="kt-more">
      <summary>떨어뜨릴 친구 {shown.length > 0 && <b>{shown.length}</b>}</summary>
      <div className="kt-apart">
        {[0, 1].map((i) => (
          <select key={i} ref={(el) => { pick.current[i] = el; }} aria-label={`떨어뜨릴 친구 ${i + 1}`} defaultValue="">
            <option value="">고르기</option>
            {all.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        ))}
        <button type="button" onClick={add}>추가</button>
      </div>
      {shown.map((p) => (
        <p key={p.join()}>{p.map(name).join(' · ')} <button type="button" aria-label={`${p.map(name).join(', ')} 조건 지우기`}
          onClick={() => setApart(apart.filter((x) => x !== p))}>지우기</button></p>
      ))}
    </details>
  );
}

// 움직이는 중에도 원래 놓인 자리를 잽니다.
const place = (el, root) => { let x = 0, y = 0; for (let e = el; e && e !== root; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y }; };
// data-flip 이 붙은 요소가 자리를 옮기면 예전 자리에서 폴짝 뛰어옵니다.
export function useHop(ref, key, { duration = 620, height = 70 } = {}) {
  const old = useRef(new Map()), landed = useRef(null); // 손으로 내려놓은 요소는 뛰지 않습니다
  useLayoutEffect(() => {
    const now = new Map();
    ref.current?.querySelectorAll('[data-flip]').forEach((el) => {
      const to = place(el, document.body), id = el.dataset.flip, was = old.current.get(id);
      now.set(id, to);
      if (!was || calm() || id === landed.current) return;
      const fly = new DOMMatrix(getComputedStyle(el).transform), x = was.x - to.x + fly.e, y = was.y - to.y + fly.f;
      if (Math.abs(was.x - to.x) + Math.abs(was.y - to.y) < 2) return;
      el.getAnimations().forEach((a) => a.id === 'hop' && a.cancel());
      const near = Math.hypot(x, y) < 90; // 옆으로 조금 비키는 정도면 뛰지 않습니다
      el.animate(near ? [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }] : [
        { transform: `translate(${x}px,${y}px)`, zIndex: 5 },
        { transform: `translate(${x / 2}px,${y / 2 - height}px) scale(1.12)`, zIndex: 5 },
        { transform: 'none', zIndex: 5 },
      ], { duration: duration * (0.85 + Math.random() * 0.3), easing: 'cubic-bezier(.45,.05,.35,1)', id: 'hop' });
    });
    old.current = now;
    landed.current = null;
  }, [ref, key, duration, height]);
  return landed;
}

// data-drag 요소를 끌어 data-drop 요소에 놓습니다. 마우스와 손가락 모두 되고, 놓으면 drop(id, 놓은 곳) 을 부릅니다.
export function useDrag(ref, { drop, disabled }) {
  const now = useRef({});
  now.current = { drop, disabled };
  useEffect(() => {
    const root = ref.current;
    let held = null;
    const over = (el) => { if (held.over !== el) { held.over?.removeAttribute('data-over'); el?.setAttribute('data-over', ''); held.over = el; } };
    const lift = () => {
      const src = held.el.querySelector('[data-ghost]') ?? held.el, box = src.getBoundingClientRect(), g = src.cloneNode(true);
      g.querySelectorAll('[data-flip]').forEach((x) => x.removeAttribute('data-flip'));
      ['data-flip', 'data-drag'].forEach((a) => g.removeAttribute(a));
      g.classList.add('kt-ghost');
      g.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`;
      document.body.append(g);
      held.ghost = g; held.el.setAttribute('data-lift', ''); root.setAttribute('data-dragging', '');
      getSelection()?.removeAllRanges();
    };
    const move = (e) => {
      if (!held || e.pointerId !== held.pointer) return;
      const x = e.clientX - held.x, y = e.clientY - held.y;
      if (!held.ghost) { if (Math.hypot(x, y) < 7) return; lift(); }
      held.ghost.style.transform = `translate(${x}px,${y}px) scale(1.15) rotate(-4deg)`;
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]');
      over(el && root.contains(el) ? el : null);
    };
    const end = (e) => {
      if (!held || (e.pointerId !== undefined && e.pointerId !== held.pointer)) return;
      const { ghost, el, id, over: target } = held;
      over(null); ghost?.remove(); el.removeAttribute('data-lift'); root.removeAttribute('data-dragging');
      held = null;
      ['pointermove', 'pointerup', 'pointercancel', 'keydown'].forEach((n) => removeEventListener(n, n === 'pointermove' ? move : n === 'keydown' ? key : end));
      if (!ghost) return;
      const stop = (c) => { c.stopPropagation(); c.preventDefault(); }; // 끌고 난 뒤의 클릭은 무시
      addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => removeEventListener('click', stop, { capture: true }), 0);
      if (e.type === 'pointerup' && target) now.current.drop(id, target.dataset.drop);
    };
    const key = (e) => { if (e.key === 'Escape') end(e); };
    const down = (e) => {
      const el = e.target.closest('[data-drag]');
      if (!el || held || e.button !== 0 || now.current.disabled) return;
      held = { el, id: el.dataset.drag, x: e.clientX, y: e.clientY, pointer: e.pointerId };
      addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('keydown', key);
    };
    root.addEventListener('pointerdown', down);
    return () => { root.removeEventListener('pointerdown', down); if (held) end({ type: 'cancel' }); };
  }, [ref]);
}

// 색종이. shot 값이 바뀔 때마다 한 번 터집니다.
export function Confetti({ shot }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (!shot || calm()) return undefined;
    const c = canvas.current, g = c.getContext('2d'), W = (c.width = innerWidth), H = (c.height = innerHeight);
    const colors = ['#ffce45', '#ff6f59', '#3f8cff', '#38c793', '#c98bff', '#ffffff'];
    const bits = Array.from({ length: 170 }, (_, i) => {
      const left = i % 2, a = (left ? -0.35 : -0.65) * Math.PI + (Math.random() - 0.5) * 0.7, v = H * (0.018 + Math.random() * 0.016);
      return { x: left ? 0 : W, y: H * 0.8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, s: 7 + Math.random() * 9, c: colors[i % 6] };
    });
    let frame, start = performance.now(), last = start;
    const draw = (t) => {
      const k = Math.min(3, (t - last) / 16.7);
      last = t;
      g.clearRect(0, 0, W, H);
      bits.forEach((b) => {
        b.vy += H * 0.00042 * k; b.vx *= 0.988 ** k; b.vy *= 0.99 ** k;
        b.x += b.vx * k; b.y += b.vy * k; b.r += 0.13 * k;
        g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.cos(b.r * 2)); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66); g.restore();
      });
      if (t - start < 4500) frame = requestAnimationFrame(draw); else g.clearRect(0, 0, W, H);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); g.clearRect(0, 0, W, H); };
  }, [shot]);
  return <canvas ref={canvas} className="kt-confetti" aria-hidden="true" />;
}
