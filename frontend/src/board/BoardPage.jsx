import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SearchIcon } from '../components/Icons';
import { ALL } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';
import { arrangeBoard, categoriesOf, CATEGORIES, filterBoard, GROUPS } from './board';
import { Meta, Tag } from './BoardParts';

// 게시판 (/board). 선생님들께, 운영진에게, 모두에게(자유게시판)
export default function BoardPage() {
  const uid = useAuth().user?.uid; // 로그인·로그아웃하면 '내 글' 표시를 다시 받습니다
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetcher = useCallback(() => api.getBoard(), [uid]);
  const posts = useApiData(fetcher);
  const [params, setParams] = useSearchParams();
  const group = GROUPS[params.get('to')] ? params.get('to') : '';
  const query = params.get('query') || '';
  const kinds = group ? categoriesOf(group) : [];
  const category = kinds.includes(params.get('kind')) ? params.get('kind') : '';
  const input = useRef(null);
  const [text, setText] = useState(query); // 조합 중인 한글이 겹치지 않게 입력창의 글자는 따로 듭니다
  useEffect(() => { if (document.activeElement !== input.current) setText(query); }, [query]);

  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (key === 'to') next.delete('kind');
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const { notices, hot, rest } = arrangeBoard(posts.data, { group, category, query });
  const shown = [...notices, ...hot, ...rest];
  const row = (post) => (
    <li key={post.id} className={[post.pinned ? 'bd-pin bd-pin--notice' : post.hot ? 'bd-pin bd-pin--hot' : '', post.category === 'promo' ? 'bd-promo' : ''].filter(Boolean).join(' ') || undefined}>
      {post.hot && !post.pinned ? <span className="bd-tag bd-tag--hot">HOT</span> : <Tag category={post.category} />}
      <div>
        <h2>{post.secret && <span className="bd-lock" aria-label="비공개 글">🔒</span>}<Link to={`/board/${post.id}`} className={post.locked && post.secret === 'all' ? 'bd-locked' : undefined}>{post.title}</Link>{post.mine && <span className="badge badge--private">내 글</span>}</h2>
        <Meta post={post} />
      </div>
      {post.category === 'game' && !post.official && (
        <span className={`bd-count${post.takers ? ' bd-count--on' : ''}`}>
          {post.takers ? `${post.takers}명이 만드는 중` : '만들 분을 기다려요'}
        </span>
      )}
    </li>
  );
  const write = `/board/new${group ? `?to=${group}${category ? `&kind=${category}` : ''}` : ''}`;
  const first = posts.loading && !posts.data.length;

  return (
    <div className="container page ai">
      <div className="ai-head">
        <div>
          <h1>게시판</h1>
          <p>선생님들과 운영진에게 요청하고 자유롭게 이야기 나눠 보세요. 이름 없이 학교급과 과목만 보입니다.</p>
        </div>
        <Link to={write} className="btn btn--dark">글쓰기</Link>
      </div>

      <div className="ai-filter">
        <div className="ai-tabs" role="group" aria-label="누구에게 쓴 글">
          {[['', ALL], ...Object.entries(GROUPS).map(([key, g]) => [key, g.label])].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={group === key} onClick={() => change('to', key)}>
              {label}{!first && !posts.error && <small>{filterBoard(posts.data.filter((p) => !p.pinned), { group: key, query }).length}</small>}
            </button>
          ))}
        </div>
        <label className="search">
          <span className="search__field"><SearchIcon />
            <input ref={input} type="search" aria-label="게시판 검색" placeholder="제목, 내용, 과목" value={text}
              onChange={(e) => {
                setText(e.target.value);
                change('query', e.target.value.replace(/[ㄱ-ㅎㅏ-ㅣ]+$/, ''));
              }} /></span>
        </label>
      </div>

      {kinds.length > 1 && (
        <div className="bd-kinds" role="group" aria-label="하위 카테고리">
          {[['', '전체'], ...kinds.map((key) => [key, CATEGORIES[key].label])].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={category === key} onClick={() => change('kind', key)}>
              {label}{!first && !posts.error && <small>{filterBoard(posts.data.filter((p) => !p.pinned), { group, category: key, query }).length}</small>}
            </button>
          ))}
        </div>
      )}

      {first ? <div className="empty">글을 불러오고 있습니다…</div>
        : posts.error ? <div className="empty">글을 불러오지 못했습니다.<button type="button" className="btn btn--line" onClick={posts.reload}>다시 시도</button></div>
          : shown.length ? (
            <ul className="bd-list">{shown.map(row)}</ul>
          ) : query ? (
            <div className="empty">조건에 맞는 글이 없습니다.
              <button type="button" className="btn btn--line" onClick={() => { setText(''); setParams({}, { replace: true }); }}>모두 보기</button>
            </div>
          ) : (
            <div className="empty">아직 글이 없습니다. 첫 글을 남겨 주세요.
              <Link to={write} className="btn btn--line">글쓰기</Link>
            </div>
          )}
    </div>
  );
}
