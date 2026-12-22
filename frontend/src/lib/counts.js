import { useSyncExternalStore } from 'react';
import { api } from './api';

// 조회 수·저장 수를 서버에 알리는 곳. 로그인이 없어 저장은 브라우저마다, 조회는 탭마다 한 번씩 셉니다.
const COUNTED_KEY = 'ssammade:save-counted'; // 서버 저장 수에 이미 들어간 도구 id
const latest = new Map(); // 서버가 알려 준 최신 조회·저장 수
const listeners = new Set();
let queue = Promise.resolve();

function publish(id, { views, saves }) {
  latest.set(id, { views, saves });
  listeners.forEach((notify) => notify());
}

function readIds(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    return new Set();
  }
}

// 이 브라우저의 책갈피와 서버의 저장 수를 맞춥니다. 실패하면 다음에 다시 시도합니다.
export function syncSaves(saved) {
  queue = queue.then(async () => {
    const counted = readIds(COUNTED_KEY);
    const changes = [
      ...[...saved].filter((id) => !counted.has(id)).map((id) => [id, true]),
      ...[...counted].filter((id) => !saved.has(id)).map((id) => [id, false]),
    ];
    for (const [id, add] of changes) {
      try {
        publish(id, await (add ? api.countSave(id) : api.countUnsave(id)));
      } catch (err) {
        if (err.status !== 404) continue; // 지워진 자료는 다시 보내지 않습니다.
      }
      if (add) counted.add(id);
      else counted.delete(id);
      localStorage.setItem(COUNTED_KEY, JSON.stringify([...counted]));
    }
  });
}

function subscribe(notify) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useCounts(tool) {
  const { views, saves } = useSyncExternalStore(subscribe, () => latest.get(tool.id)) ?? tool;
  return { views: views ?? 0, saves: saves ?? 0 };
}

// 새로고침이나 뒤로 가기로 조회 수가 부풀지 않도록 한 탭에서는 도구마다 한 번만 보냅니다.
export async function countView(id) {
  const key = `ssammade:viewed:${id}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, '1');
  try {
    publish(id, await api.countView(id));
  } catch {
    sessionStorage.removeItem(key);
  }
}
