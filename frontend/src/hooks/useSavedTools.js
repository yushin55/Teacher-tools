import { useCallback, useEffect, useState } from 'react';
import { syncSaves } from '../lib/counts';

const STORAGE_KEY = 'ssammade:saved';

function readSaved() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

// 저장(북마크)한 수업 도구 id 목록. 목록은 브라우저에 두고, 저장 수만 서버에서 셉니다.
// TODO: 로그인 사용자는 Firestore(users/{uid}/saved)에 저장하도록 백엔드 API 추가
export function useSavedTools() {
  const [saved, setSaved] = useState(readSaved);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...saved]));
    syncSaves(saved);
  }, [saved]);

  const toggle = useCallback((id) => {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return { saved, toggle };
}
