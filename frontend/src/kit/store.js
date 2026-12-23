import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { numbered, parseNames } from './logic';

// 수업 도구가 함께 쓰는 값. 학생 이름은 서버로 보내지 않고 이 브라우저에만 둡니다.
const PREFIX = 'ssammade:kit:';
const cache = {}, listeners = new Set();

export function read(key, fallback) {
  if (!(key in cache)) {
    try { cache[key] = JSON.parse(localStorage.getItem(PREFIX + key)) ?? undefined; } catch { cache[key] = undefined; }
  }
  return cache[key] === undefined ? fallback : cache[key];
}

export function write(key, value) {
  cache[key] = value;
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* 저장 공간이 막힌 브라우저에서는 이번 화면에서만 유지 */ }
  listeners.forEach((f) => f());
}

const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };

// useState 와 같지만 새로 고침해도 남습니다.
export function useStored(key, initial) {
  const [first] = useState(initial);
  const value = useSyncExternalStore(subscribe, () => read(key, first));
  return [value, (next) => write(key, typeof next === 'function' ? next(read(key, first)) : next)];
}

const EMPTY = [];

// 우리 반. 이름 명단을 쓰거나, 인원수만 정해 1번~N번으로 씁니다. 아무것도 정하지 않으면 24명입니다.
export function useClass() {
  const [list, setList] = useStored('class', EMPTY);
  const [out, setOut] = useStored('out', EMPTY); // 오늘 빠진 학생 id
  const [size, setSize] = useStored('size', 0); // 인원수만 정했을 때. 0 이면 아직 안 정함
  const [by, setBy] = useStored('class-by', 'names'); // names | count. 인원수로 바꿔도 이름 명단은 남겨 둡니다
  const byName = by === 'names' && list.length > 0, count = size || 24;
  const all = useMemo(() => (byName ? list : numbered(count)), [byName, list, count]);
  const students = all.filter((s) => !out.includes(s.id));
  return {
    all, students, out, byName, names: list, isSample: !byName && !size,
    setCount: (n) => { setSize(n); setBy('count'); },
    nameOf: (id) => all.find((s) => s.id === id)?.name ?? id,
    save: (text) => { const next = parseNames(text); setList(next); setBy('names'); setOut(out.filter((id) => next.some((s) => s.id === id))); },
    toggleOut: (id) => setOut(out.includes(id) ? out.filter((x) => x !== id) : [...out, id]),
  };
}

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 화면을 떠난 뒤 남은 움직임이 값을 바꾸지 않게 합니다.
export function useAlive() {
  const [ref] = useState({ on: true });
  useEffect(() => { ref.on = true; return () => { ref.on = false; }; }, [ref]);
  return ref;
}
