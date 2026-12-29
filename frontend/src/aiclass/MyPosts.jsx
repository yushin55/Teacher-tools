import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import VisibilityButton from '../components/VisibilityButton';
import { STATUS_LABEL } from '../constants/filters';
import { api } from '../lib/api';
import { myPosts } from '../lib/storage';
import { KINDS } from './media';
import { PostCover } from './PostParts';

// 내 보관함: AI 교육에 내가 올린 글. 올린 글이 없으면 아무것도 보이지 않습니다.
export default function MyPosts({ user }) {
  const [items, setItems] = useState([]); // [{ id, title, post | null, gone }]
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    let account = [];
    try {
      if (user) account = await api.getMyPosts();
    } catch (err) {
      setMessage(err.message);
    }
    const seen = new Set(account.map((p) => p.id));
    const local = await Promise.all(Object.entries(myPosts.all()).filter(([id]) => !seen.has(id)).map(async ([id, { token, title }]) => {
      try {
        return { id, title, post: await api.getPost(id, { token }) };
      } catch (err) {
        return { id, title, post: null, gone: err.status === 404 };
      }
    }));
    const time = (item) => Date.parse(item.post?.createdAt) || 0;
    setItems([...account.map((post) => ({ id: post.id, title: post.title, post })), ...local].sort((a, b) => time(b) - time(a)));
  }, [user]);
  useEffect(() => { load(); }, [load]);

  const remove = async (item) => {
    if (!window.confirm(`'${item.title}'을(를) 삭제할까요? 되돌릴 수 없습니다.`)) return;
    try {
      if (!item.gone) await api.deletePost(item.id, myPosts.token(item.id));
      myPosts.remove(item.id);
      setMessage('삭제했습니다.');
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!items.length && !message) return null;
  return (
    <section className="my-section">
      <div className="info__head">
        <strong>AI 교육에 올린 글</strong>
        <Link to="/ai/new" className="btn btn--dark btn--sm">영상·자료 올리기</Link>
      </div>
      <span className="status" role="status">{message}</span>
      <ul className="my-list">
        {items.map((item) => (
          <li key={item.id} className="my-item">
            <div className="my-item__thumb">{item.post && <PostCover post={item.post} />}</div>
            <div className="my-item__body">
              <strong>{item.post?.title ?? item.title}</strong>
              <span className="muted">
                {!item.post ? (item.gone ? '운영자가 삭제했거나 찾을 수 없는 글입니다.' : '지금은 불러올 수 없습니다.') : <>
                  {item.post.private && <><span className="badge badge--private">비공개</span>{' '}</>}
                  {!(item.post.private && item.post.status === 'published')
                    && <span className={`badge badge--${item.post.status}`}>{STATUS_LABEL[item.post.status]}</span>}{' '}
                  {KINDS[item.post.kind]}
                </>}
              </span>
            </div>
            <div className="my-item__actions">
              {item.post && <>
                <VisibilityButton tool={item.post} onError={setMessage} setPrivate={api.setPostPrivate} token={myPosts.token(item.id)}
                  onChange={(post) => setItems((prev) => prev.map((i) => (i.id === post.id ? { ...i, post } : i)))} />
                <Link to={`/ai/${item.id}`} className="btn btn--line btn--sm">보기</Link>
                <Link to={`/ai/new?edit=${item.id}`} className="btn btn--line btn--sm">수정</Link>
              </>}
              <button type="button" className="btn btn--line btn--sm" onClick={() => remove(item)}>{item.gone ? '목록에서 지우기' : '삭제'}</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
