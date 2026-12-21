import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReviewBox from '../components/ReviewBox';
import { STATUS_LABEL } from '../constants/filters';
import { api } from '../lib/api';
import { getAdminKey, setAdminKey } from '../lib/storage';

const TABS = ['pending', 'rejected', 'published'];

// 운영자 확인 페이지 (/admin). 메뉴에는 없고, backend/.env 의 ADMIN_KEY 를 입력해야 씁니다.
export default function AdminPage() {
  const [key, setKey] = useState(getAdminKey);
  const [input, setInput] = useState('');
  const [tab, setTab] = useState('pending');
  const [tools, setTools] = useState([]);
  const [state, setState] = useState({ loading: false, error: '' });

  const load = useCallback(async () => {
    if (!key) return;
    setState({ loading: true, error: '' });
    try {
      setTools(await api.adminList(tab, key));
      setState({ loading: false, error: '' });
    } catch (err) {
      if (err.status === 401) {
        setAdminKey('');
        setKey('');
      }
      setState({ loading: false, error: err.message });
    }
  }, [key, tab]);

  useEffect(() => {
    load();
  }, [load]);

  const login = (e) => {
    e.preventDefault();
    setAdminKey(input);
    setKey(input);
    setInput('');
  };

  const act = async (fn, tool, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    try {
      await fn(tool.id, key);
      load();
    } catch (err) {
      setState({ loading: false, error: err.message });
    }
  };

  if (!key) {
    return (
      <div className="container page">
        <div className="page-head">
          <span className="eyebrow">ADMIN</span>
          <h1>운영자 확인</h1>
          <p>공개 전 점검에서 확인이 필요하다고 나온 자료를 보고 공개하거나 반려합니다.</p>
        </div>
        <form className="admin-login" onSubmit={login}>
          <label className="field">
            <span className="field__label">운영자 키</span>
            <input type="password" required value={input} onChange={(e) => setInput(e.target.value)} />
            <span className="field__hint">backend/.env 의 ADMIN_KEY 값입니다. 이 탭을 닫으면 지워집니다.</span>
          </label>
          <button type="submit" className="btn btn--dark">
            들어가기
          </button>
          {state.error && <span className="status status--error">{state.error}</span>}
        </form>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-head page-head--row">
        <div>
          <span className="eyebrow">ADMIN</span>
          <h1>운영자 확인</h1>
        </div>
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setAdminKey('');
            setKey('');
          }}
        >
          나가기
        </button>
      </div>

      <div className="level-tabs level-tabs--3" role="group" aria-label="상태">
        {TABS.map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
            {STATUS_LABEL[t]}
          </button>
        ))}
      </div>

      {state.error && <p className="status status--error">{state.error}</p>}
      {state.loading && <p className="note detail__empty">불러오는 중입니다…</p>}
      {!state.loading && tools.length === 0 && <p className="note detail__empty">해당하는 자료가 없습니다.</p>}

      <ul className="admin-list">
        {tools.map((tool) => (
          <li key={tool.id} className="admin-item">
            <div className="admin-item__head">
              <div>
                <strong>{tool.title}</strong>
                <span className="muted">
                  {tool.author} · {tool.level} {tool.subject} · {tool.createdAt} ·{' '}
                  {tool.hasHtml ? 'HTML' : <a href={tool.url} target="_blank" rel="noopener noreferrer">링크 ↗</a>}
                  {tool.original && ` · 원작: ${tool.original.title}`}
                </span>
              </div>
              <div className="admin-item__actions">
                <Link to={`/tools/${tool.id}`} className="btn btn--line btn--sm">
                  보기
                </Link>
                {tool.hasHtml && (
                  <Link to={`/tools/${tool.id}/run`} className="btn btn--line btn--sm">
                    실행
                  </Link>
                )}
                {tool.status !== 'published' && (
                  <button type="button" className="btn btn--dark btn--sm" onClick={() => act(api.adminPublish, tool)}>
                    공개
                  </button>
                )}
                {tool.status !== 'rejected' && (
                  <button type="button" className="btn btn--line btn--sm" onClick={() => act(api.adminReject, tool)}>
                    반려
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn--line btn--sm"
                  onClick={() => act(api.adminDelete, tool, `'${tool.title}'을(를) 삭제할까요?`)}
                >
                  삭제
                </button>
              </div>
            </div>
            <p className="admin-item__desc">{tool.desc}</p>
            <details>
              <summary>프롬프트 보기</summary>
              <div className="prompt-box">{tool.prompt}</div>
            </details>
            {tool.review && <ReviewBox review={tool.review} title="자동 점검 결과" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
