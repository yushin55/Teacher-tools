import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Thumb from '../components/Thumb';
import ToolCard from '../components/ToolCard';
import { STATUS_LABEL } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useSavedTools } from '../hooks/useSavedTools';
import { api } from '../lib/api';
import { getMine, removeMine } from '../lib/storage';

// 내 보관함: 로그인 없이 이 브라우저에 저장된 '내가 올린 자료'와 '저장한 도구'
export default function MyPage() {
  const { saved, toggle } = useSavedTools();
  const allTools = useApiData(api.getTools);
  const savedTools = allTools.data.filter((t) => saved.has(t.id));

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">MY</span>
        <h1>내 보관함</h1>
        <p>
          로그인 없이 <strong>이 브라우저</strong>에 저장됩니다. 브라우저 기록(사이트 데이터)을 지우거나 다른 기기에서는 보이지
          않습니다.
        </p>
      </div>

      <MyUploads />

      <section className="my-section">
        <div className="info__head">
          <strong>저장한 수업 도구</strong>
          <span className="note">{savedTools.length}개</span>
        </div>
        {allTools.loading && <p className="note detail__empty">불러오는 중입니다…</p>}
        {!allTools.loading && savedTools.length === 0 && (
          <p className="note detail__empty">
            목록에서 책갈피 버튼을 누르면 여기에 모입니다. <Link to="/#archive">수업 도구 둘러보기</Link>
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

function MyUploads() {
  const [items, setItems] = useState(null); // [{ id, tool | null, title, token }]
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    const mine = Object.entries(getMine());
    const loaded = await Promise.all(
      mine.map(async ([id, info]) => {
        try {
          return { id, ...info, tool: await api.getTool(id, { token: info.token }) };
        } catch (err) {
          return { id, ...info, tool: null, gone: err.status === 404 };
        }
      }),
    );
    loaded.sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
    setItems(loaded);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (item) => {
    if (!window.confirm(`'${item.title}'을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      if (!item.gone) await api.deleteTool(item.id, item.token);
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
          자료 올리기
        </Link>
      </div>
      <span className="status" role="status">
        {message}
      </span>
      {items === null && <p className="note detail__empty">불러오는 중입니다…</p>}
      {items?.length === 0 && <p className="note detail__empty">아직 이 브라우저에서 올린 자료가 없습니다.</p>}
      <ul className="my-list">
        {items?.map((item) => (
          <li key={item.id} className="my-item">
            <div className="my-item__thumb">{item.tool && <Thumb thumb={item.tool.thumb} />}</div>
            <div className="my-item__body">
              <strong>{item.tool?.title ?? item.title}</strong>
              {item.tool ? (
                <span className="muted">
                  <span className={`badge badge--${item.tool.status}`}>{STATUS_LABEL[item.tool.status]}</span>{' '}
                  {item.tool.level} · {item.tool.subject} · 사용 {item.tool.uses} · 리믹스 {item.tool.remixes}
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
