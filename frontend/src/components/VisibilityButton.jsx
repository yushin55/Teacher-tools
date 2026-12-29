import { useState } from 'react';
import { api } from '../lib/api';
import { getToken } from '../lib/storage';

// 공개 ↔ 비공개. onChange 에는 바뀐 자료를, onError 에는 오류 문구를 넘깁니다. AI 교육 글은 setPrivate 와 token 을 따로 받습니다.
export default function VisibilityButton({ tool, onChange, onError, setPrivate = api.setPrivate, token = getToken(tool.id) }) {
  const [busy, setBusy] = useState(false);
  const toggle = async () => {
    setBusy(true);
    try {
      onChange(await setPrivate(tool.id, !tool.private, token));
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" className="btn btn--line btn--sm" disabled={busy} onClick={toggle}>
      {tool.private ? '공개로 바꾸기' : '비공개로 바꾸기'}
    </button>
  );
}
