import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MyPosts from '../aiclass/MyPosts';
import Cover from '../components/Cover';
import ToolCard from '../components/ToolCard';
import VisibilityButton from '../components/VisibilityButton';
import { shelfIds } from '../components/GameArt';
import { STATUS_LABEL } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useAuth } from '../hooks/useAuth';
import { useSavedTools } from '../hooks/useSavedTools';
import { api } from '../lib/api';
import { getMine, getToken, removeMine } from '../lib/storage';

// 내 보관함: 내가 올린 자료(이 브라우저의 수정 키 + 로그인한 계정)와 이 브라우저에 저장한 도구
export default function MyPage() {
  const { checking, user } = useAuth();
  const { saved, toggle } = useSavedTools();
  const allTools = useApiData(api.getTools);
  const savedTools = allTools.data.filter((t) => (t.isGame || t.isHelper || shelfIds.includes(t.id)) && saved.has(t.id));

  return (
    <div className="container page">
      <div className="page-head">
        <h1>내 보관함</h1>
        <p>{user
          ? '로그인하고 올린 자료는 어느 기기에서나 관리할 수 있습니다. 저장한 도구는 이 브라우저에만 남습니다.'
          : '이 브라우저에서 올리거나 저장한 자료입니다. 사이트 데이터를 지우면 목록과 수정 권한이 사라집니다.'}</p>
      </div>

      {!checking && <MyUploads key={user?.uid} user={user} />}
      {!checking && <MyPosts key={`posts-${user?.uid}`} user={user} />}

      <section className="my-section">
        <div className="info__head">
          <strong>저장한 수업 도구</strong>
          <span className="note">{savedTools.length}개</span>
        </div>
        {allTools.loading && <p className="note detail__empty">불러오는 중입니다</p>}
        {!allTools.loading && savedTools.length === 0 && (
          <p className="note detail__empty">
            목록에서 책갈피 버튼을 누르면 여기에 모입니다. <Link to="/main">수업 도구 둘러보기</Link>
          </p>
        )}
        <div className="card-grid">
          {savedTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} saved onToggleSave={toggle} />
          ))}
        </div>
      </section>
    </div>
  );
}

function MyUploads({ user }) {
  const [items, setItems] = useState(null); // [{ id, tool | null, title, token }]
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    let account = [];
    try {
      if (user) account = await api.getMyTools();
    } catch (err) {
      setMessage(err.message);
    }
    const inAccount = new Set(account.map((tool) => tool.id));
    const mine = Object.entries(getMine()).filter(([id]) => !inAccount.has(id));
    const loaded = account.map((tool) => ({ id: tool.id, title: tool.title, savedAt: tool.createdAt, tool }));
    loaded.push(...await Promise.all(
      mine.map(async ([id, info]) => {
        try {
          return { id, ...info, tool: await api.getTool(id, { token: info.token }) };
        } catch (err) {
          return { id, ...info, tool: null, gone: err.status === 404 };
        }
      }),
    ));
    const time = (item) => Date.parse(item.tool?.createdAt || item.savedAt) || 0;
    loaded.sort((a, b) => time(b) - time(a));
    setItems(loaded);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (item) => {
    if (!window.confirm(`'${item.title}'을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      if (!item.gone) await api.deleteTool(item.id, getToken(item.id));
      removeMine(item.id);
      setMessage('삭제했습니다.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <section className="my-section">
      <div className="info__head">
        <strong>내가 올린 자료</strong>
        <Link to="/upload" className="btn btn--dark btn--sm">
          게임 올리기
        </Link>
      </div>
      <span className="status" role="status">
        {message}
      </span>
      {items === null && <p className="note detail__empty">불러오는 중입니다</p>}
      {items?.length === 0 && <p className="note detail__empty">아직 올린 자료가 없습니다.</p>}
      <ul className="my-list">
        {items?.map((item) => (
          <li key={item.id} className="my-item">
            <div className="my-item__thumb">{item.tool && <Cover tool={item.tool} />}</div>
            <div className="my-item__body">
              <strong>{item.tool?.title ?? item.title}</strong>
              {item.tool ? (
                <span className="muted">
                  {item.tool.private && <><span className="badge badge--private">비공개</span>{' '}</>}
                  {!(item.tool.private && item.tool.status === 'published')
                    && <span className={`badge badge--${item.tool.status}`}>{STATUS_LABEL[item.tool.status]}</span>}{' '}
                  {item.tool.level} {item.tool.subject}, 조회 {item.tool.views}, 저장 {item.tool.saves}, {item.tool.isGame ? '플레이' : '사용'} {item.tool.uses}
                </span>
              ) : (
                <span className="muted">
                  {item.gone ? '운영자가 삭제했거나 찾을 수 없는 자료입니다.' : '지금은 불러올 수 없습니다.'}
                </span>
              )}
            </div>
            <div className="my-item__actions">
              {item.tool && (
                <>
                  <VisibilityButton tool={item.tool} onError={setMessage}
                    onChange={(tool) => setItems((prev) => prev.map((i) => (i.id === tool.id ? { ...i, tool } : i)))} />
                  <Link to={`/tools/${item.id}`} className="btn btn--line btn--sm">
                    보기
                  </Link>
                  <Link to={`/upload?edit=${item.id}`} className="btn btn--line btn--sm">
                    수정
                  </Link>
                </>
              )}
              <button type="button" className="btn btn--line btn--sm" onClick={() => remove(item)}>
                {item.gone ? '목록에서 지우기' : '삭제'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
