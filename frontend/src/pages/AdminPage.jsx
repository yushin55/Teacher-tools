import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KINDS } from '../aiclass/media';
import ReviewBox from '../components/ReviewBox';
import { STATUS_LABEL } from '../constants/filters';
import { api } from '../lib/api';
import { getAdminKey, setAdminKey } from '../lib/storage';

const TABS = ['pending', 'rejected', 'published'];
const when = (iso) => (iso ? new Date(iso).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }) : '');

// 도입 안내에서 받은 문의와 베타 사전신청
function Contacts({ contacts }) {
  return (
    <>
      <h2 className="admin-sub">도입 문의 {contacts.inquiries.length}건</h2>
      {contacts.inquiries.length === 0 && <p className="note">아직 들어온 문의가 없습니다.</p>}
      <ul className="admin-list">
        {contacts.inquiries.map((q) => (
          <li key={q.createdAt + q.email} className="admin-item">
            <div className="admin-item__head">
              <div>
                <strong>{q.school}, {q.name}</strong>
                <span className="muted">{when(q.createdAt)}{q.size && `, 학급 수: ${q.size}`}</span>
              </div>
              <a className="btn btn--line btn--sm" href={`mailto:${q.email}?subject=${encodeURIComponent('쌤메이드 도입 문의 답변')}`}>{q.email}</a>
            </div>
            {q.message && <p className="admin-item__desc">{q.message}</p>}
          </li>
        ))}
      </ul>
      <h2 className="admin-sub">베타 사전신청 {contacts.beta.length}건</h2>
      {contacts.beta.length === 0 && <p className="note">아직 사전신청이 없습니다.</p>}
      <ul className="admin-emails">
        {contacts.beta.map((b) => <li key={b.email}><a href={`mailto:${b.email}`}>{b.email}</a><span className="muted">{[b.school, b.subject, b.freeDownloads && `이용권 ${b.freeDownloads}회`, when(b.createdAt)].filter(Boolean).join(' · ')}</span></li>)}
      </ul>
    </>
  );
}

// 운영자 확인 페이지 (/admin). 메뉴에는 없고, backend/.env 의 ADMIN_KEY 를 입력해야 씁니다.
export default function AdminPage() {
  const [key, setKey] = useState(getAdminKey);
  const [input, setInput] = useState('');
  const [tab, setTab] = useState('pending');
  const [tools, setTools] = useState([]);
  const [contacts, setContacts] = useState({ inquiries: [], beta: [] });
  const [state, setState] = useState({ loading: false, error: '' });

  const load = useCallback(async () => {
    if (!key) return;
    setState({ loading: true, error: '' });
    try {
      if (tab === 'contacts') setContacts(await api.adminContacts(key));
      else {
        const [games, posts] = await Promise.all([api.adminList(tab, key), api.adminList(tab, key, 'posts')]);
        setTools([...posts.map((post) => ({ ...post, isPost: true })), ...games]);
      }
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
      await fn(tool.id, key, tool.isPost ? 'posts' : 'tools');
      load();
    } catch (err) {
      setState({ loading: false, error: err.message });
    }
  };

  if (!key) {
    return (
      <div className="container page">
        <div className="page-head">
          <h1>운영자 확인</h1>
          <p>공개 전 점검에서 확인이 필요하다고 나온 자료를 살피고, 도입 문의에 답합니다.</p>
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

      <div className="level-tabs level-tabs--4" role="group" aria-label="볼 내용">
        {TABS.map((t) => (
          <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
            {STATUS_LABEL[t]}
          </button>
        ))}
        <button type="button" aria-pressed={tab === 'contacts'} onClick={() => setTab('contacts')}>문의·신청</button>
      </div>

      {state.error && <p className="status status--error">{state.error}</p>}
      {state.loading && <p className="note detail__empty">불러오는 중입니다</p>}
      {!state.loading && tab === 'contacts' && <Contacts contacts={contacts} />}
      {!state.loading && tab !== 'contacts' && tools.length === 0 && <p className="note detail__empty">해당하는 자료가 없습니다.</p>}

      {tab !== 'contacts' && <ul className="admin-list">
        {tools.map((tool) => (
          <li key={tool.id} className="admin-item">
            <div className="admin-item__head">
              <div>
                <strong>{tool.title}</strong>
                <span className="muted">
                  {tool.author}, {tool.isPost ? `AI 교육의 ${KINDS[tool.kind]}` : `${tool.level} ${tool.subject}`}, {tool.createdAt.slice(0, 10)},{' '}
                  {tool.hasHtml ? 'HTML' : !tool.url ? '본문만 있음' : <a href={tool.url} target="_blank" rel="noopener noreferrer">링크 열기</a>}
                  {tool.original && `, 원작: ${tool.original.title}`}
                </span>
              </div>
              <div className="admin-item__actions">
                <Link to={tool.isPost ? `/ai/${tool.id}` : `/tools/${tool.id}`} className="btn btn--line btn--sm">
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
            {tool.review && <ReviewBox review={tool.review} title="자동 점검 결과" />}
          </li>
        ))}
      </ul>}
    </div>
  );
}
