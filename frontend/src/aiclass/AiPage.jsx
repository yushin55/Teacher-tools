import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SearchIcon } from '../components/Icons';
import { ALL } from '../constants/filters';
import { useApiData } from '../hooks/useApiData';
import { api } from '../lib/api';
import { filterPosts, KINDS } from './media';
import { PostRow } from './PostParts';

// AI 교육 (/ai). 바이브코딩 강의 영상과 교육 자료를 올리고 나누는 곳
export default function AiPage() {
  const posts = useApiData(api.getPosts);
  const [params, setParams] = useSearchParams();
  const kind = KINDS[params.get('kind')] ? params.get('kind') : '';
  const query = params.get('query') || '';
  const input = useRef(null);
  const [text, setText] = useState(query); // 조합 중인 한글이 겹치지 않게 입력창의 글자는 따로 듭니다
  useEffect(() => { if (document.activeElement !== input.current) setText(query); }, [query]);

  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const count = (k) => filterPosts(posts.data, { kind: k, query }).length;
  const shown = filterPosts(posts.data, { kind, query });

  return (
    <div className="container page ai">
      <div className="ai-head">
        <div>
          <h1>AI 교육</h1>
          <p>바이브코딩 강의 영상과 교육 자료를 선생님들이 함께 올리고 나눕니다.</p>
        </div>
        <Link to="/ai/new" className="btn btn--dark">영상·자료 올리기</Link>
      </div>

      <div className="ai-filter">
        <div className="ai-tabs" role="group" aria-label="종류">
          {[['', ALL], ...Object.entries(KINDS)].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={kind === key} onClick={() => change('kind', key)}>
              {label}{!posts.loading && !posts.error && <small>{count(key)}</small>}
            </button>
          ))}
        </div>
        <label className="search">
          <span className="search__field"><SearchIcon />
            <input ref={input} type="search" aria-label="AI 교육 글 검색" placeholder="제목, 내용, 올린 사람" value={text}
              onChange={(e) => {
                setText(e.target.value);
                change('query', e.target.value.replace(/[ㄱ-ㅎㅏ-ㅣ]+$/, ''));
              }} /></span>
        </label>
      </div>

      {posts.loading ? <div className="empty">글을 불러오고 있습니다…</div>
        : posts.error ? <div className="empty">글을 불러오지 못했습니다.<button type="button" className="btn btn--line" onClick={posts.reload}>다시 시도</button></div>
          : shown.length ? <ul className="ai-list">{shown.map((post) => <PostRow key={post.id} post={post} />)}</ul>
            : (
              <div className="empty">조건에 맞는 글이 없습니다.
                <button type="button" className="btn btn--line" onClick={() => { setText(''); setParams({}, { replace: true }); }}>모두 보기</button>
              </div>
            )}
    </div>
  );
}
