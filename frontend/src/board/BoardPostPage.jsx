import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PostBody } from '../aiclass/PostParts';
import { useApiData } from '../hooks/useApiData';
import { useAuth } from '../hooks/useAuth';
import { usePageTitle } from '../hooks/usePageTitle';
import { api } from '../lib/api';
import { getAdminKey, getWriter, setWriter } from '../lib/storage';
import { dateOf, writerOf } from './board';
import { BoardBody, Meta, Tag, WriterFields } from './BoardParts';

// 새로고침으로 조회수가 부풀지 않도록 한 탭에서는 글마다 한 번만 셉니다.
async function countView(id) {
  const key = `ssammade:viewed-post:${id}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, '1');
  await api.countBoardView(id).catch(() => sessionStorage.removeItem(key));
}

// 비공개 글의 비밀번호는 이 탭에서만 기억합니다. 새로고침해도 다시 묻지 않게, 탭을 닫으면 사라지게
const passwordKey = (id) => `ssammade:board-password:${id}`;

// 게시판 글 하나 (/board/:id)
export default function BoardPostPage() {
  const { id } = useParams();
  return <PostDetail key={id} id={id} />;
}

function PostDetail({ id }) {
  const navigate = useNavigate();
  const uid = useAuth().user?.uid; // 로그인·로그아웃하면 다시 불러옵니다
  const [password, setPassword] = useState(() => sessionStorage.getItem(passwordKey(id)) || '');
  const fetcher = useCallback(async () => {
    await countView(id);
    const saved = sessionStorage.getItem(passwordKey(id));
    if (saved) {
      try {
        return await api.getBoardPost(id, saved);
      } catch (err) {
        if (err.status !== 403) throw err;
        sessionStorage.removeItem(passwordKey(id));
        setPassword('');
      }
    }
    return api.getBoardPost(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, uid]);
  const { data: post, setData: setPost, loading, error } = useApiData(fetcher, null);
  const [writer, setWriterFields] = useState(getWriter); // 댓글과 수락에 같이 씁니다
  const [message, setMessage] = useState('');
  const admin = Boolean(getAdminKey());
  usePageTitle(post?.title);

  if (loading && !post) return <div className="container page"><div className="empty">불러오는 중입니다</div></div>;
  if (!post) {
    return (
      <div className="container page">
        <div className="empty">
          <strong>{error?.status === 404 ? '글을 찾을 수 없습니다' : '불러오지 못했습니다'}</strong>
          <span>{error?.status === 404 ? '삭제된 글일 수 있습니다.' : error?.message}</span>
          <Link to="/board" className="btn btn--line btn--sm">목록으로</Link>
        </div>
      </div>
    );
  }

  const remove = async () => {
    if (!window.confirm(`'${post.title}'을(를) 삭제할까요? 댓글도 함께 지워지고 되돌릴 수 없습니다.`)) return;
    try {
      await api.deleteBoardPost(id);
      navigate('/board', { replace: true });
    } catch (err) {
      setMessage(err.message);
    }
  };
  const parts = { post, setPost, writer, setWriterFields, password };
  const unlock = (next, word) => {
    sessionStorage.setItem(passwordKey(id), word);
    setPassword(word);
    setPost(next);
  };

  if (post.locked) {
    return (
      <div className="container page bd-post">
        <nav className="breadcrumb" aria-label="위치"><Link to="/board">게시판</Link></nav>
        <article>
          <Tag category={post.category} />
          <h1>{post.secret === 'all' ? <span className="bd-locked">{post.title}</span> : post.title}</h1>
          <div className="bd-post__info"><Meta post={post} /></div>
          <Unlock id={id} onOpen={unlock} />
        </article>
      </div>
    );
  }

  return (
    <div className="container page bd-post">
      <nav className="breadcrumb" aria-label="위치"><Link to="/board">게시판</Link></nav>
      <article>
        <Tag category={post.category} />
        <h1>{post.secret && <span className="bd-lock" aria-label="비공개 글">🔒</span>}{post.title}</h1>
        <div className="bd-post__info">
          <Meta post={post} />
          {(post.mine || admin) && (
            <span className="bd-post__actions">
              {post.mine && <Link to={`/board/new?edit=${id}`} className="link-btn">수정</Link>}
              <button type="button" className="link-btn" onClick={remove}>삭제</button>
            </span>
          )}
        </div>
        {message && <p className="status status--error" role="alert">{message}</p>}
        <BoardBody text={post.body} />
      </article>
      {post.category === 'game' && !post.official && <Takers {...parts} />}
      <Comments {...parts} admin={admin} />
    </div>
  );
}

// 비공개 글 열기. 글쓴이가 정한 비밀번호를 적습니다.
function Unlock({ id, onOpen }) {
  const [word, setWord] = useState('');
  const [state, setState] = useState({ busy: false, error: '' });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: '' });
    try {
      onOpen(await api.getBoardPost(id, word), word);
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };
  return (
    <form className="bd-unlock" onSubmit={submit}>
      <strong>🔒 비공개 글입니다</strong>
      <p>글쓴이가 정한 비밀번호를 적으면 볼 수 있습니다. 글쓴이는 글을 쓴 계정이나 브라우저에서 비밀번호 없이 볼 수 있습니다.</p>
      <div className="bd-unlock__row">
        <input type="password" required maxLength={20} autoComplete="off" aria-label="비밀번호" placeholder="비밀번호" value={word} onChange={(e) => setWord(e.target.value)} />
        <button type="submit" className="btn btn--dark" disabled={state.busy || !word}>{state.busy ? '확인하는 중' : '열기'}</button>
      </div>
      {state.error && <p className="status status--error" role="alert">{state.error}</p>}
    </form>
  );
}

// 게임 요청 수락. 여러 명이 함께 수락할 수 있습니다.
function Takers({ post, setPost, writer, setWriterFields }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ busy: false, error: '' });
  const taken = post.takerList.some((t) => t.mine);

  const run = async (call) => {
    setState({ busy: true, error: '' });
    try {
      setPost(await call());
      setOpen(false);
      setState({ busy: false, error: '' });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };
  const take = (e) => {
    e.preventDefault();
    run(async () => {
      const next = await api.takeBoardPost(post.id, writer);
      setWriter(writer);
      return next;
    });
  };

  return (
    <section className="bd-take" aria-labelledby="takers">
      <div className="bd-take__head">
        <div>
          <h2 id="takers">{post.takers ? `선생님 ${post.takers}명이 만들고 있습니다` : '만들어 줄 선생님을 기다리고 있습니다'}</h2>
          <p>{taken ? '수락하셨습니다. 다 만들면 게임을 올리고 댓글로 주소를 알려 주세요.'
            : post.mine ? '여러 선생님이 함께 수락할 수 있습니다.'
              : '바이브코딩으로 만들어 볼 수 있다면 수락해 주세요. 여러 명이 함께 해도 됩니다.'}</p>
        </div>
        {taken ? (
          <div className="bd-take__actions">
            <Link to="/upload" className="btn btn--dark">게임 올리기</Link>
            <button type="button" className="btn btn--line" disabled={state.busy} onClick={() => run(() => api.untakeBoardPost(post.id))}>수락 취소</button>
          </div>
        ) : !post.mine && !open && <button type="button" className="btn btn--dark" onClick={() => setOpen(true)}>제가 만들어 볼게요</button>}
      </div>

      {open && !taken && (
        <form className="bd-take__form" onSubmit={take}>
          <WriterFields value={writer} onChange={setWriterFields} />
          <div className="bd-take__actions">
            <button type="submit" className="btn btn--dark" disabled={state.busy}>{state.busy ? '수락하는 중' : '수락하기'}</button>
            <button type="button" className="btn btn--line" onClick={() => setOpen(false)}>닫기</button>
          </div>
        </form>
      )}
      {state.error && <p className="status status--error" role="alert">{state.error}</p>}

      {post.takerList.length > 0 && (
        <ul className="bd-takers" aria-label="수락한 선생님">
          {post.takerList.map((t, i) => <li key={i}>{writerOf(t)}{t.mine && <small>나</small>}</li>)}
        </ul>
      )}
    </section>
  );
}

const ADMIN = { school: '고등학교', subject: '운영진' }; // 서버가 요구하는 값만 채웁니다. 화면에는 '운영진'으로만 보입니다.

function Comments({ post, setPost, writer, setWriterFields, password, admin }) {
  const [body, setBody] = useState('');
  const [state, setState] = useState({ busy: false, error: '' });

  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: '' });
    try {
      setPost(await api.addBoardComment(post.id, { ...(admin ? ADMIN : writer), body }, password));
      if (!admin) setWriter(writer);
      setBody('');
      setState({ busy: false, error: '' });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };
  const remove = async (comment) => {
    if (!window.confirm('이 댓글을 삭제할까요?')) return;
    try {
      setPost(await api.deleteBoardComment(post.id, comment.id, password));
      setState({ busy: false, error: '' });
    } catch (err) {
      setState({ busy: false, error: err.message });
    }
  };

  return (
    <section className="bd-comments" aria-labelledby="comments">
      <h2 id="comments">댓글 {post.comments}</h2>
      {post.commentList.length > 0 && (
        <ul>
          {post.commentList.map((c) => (
            <li key={c.id}>
              <div className="bd-meta">
                <b>{c.byAdmin ? '운영진' : writerOf(c)}</b>
                {c.byAuthor && !c.byAdmin && <span className="badge badge--private">글쓴이</span>}
                <time dateTime={c.createdAt}>{dateOf(c.createdAt)}</time>
                {(c.mine || admin) && <button type="button" className="link-btn" onClick={() => remove(c)}>삭제</button>}
              </div>
              <PostBody text={c.body} />
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit}>
        <label className="field">
          <span className="field__label">{admin ? '운영진으로 댓글 쓰기' : '댓글 쓰기'}</span>
          <textarea required maxLength={1000} rows={3} placeholder="추가 의견이나 궁금한 점을 적어 주세요." value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
        <div className="bd-comments__send">
          {!admin && <WriterFields value={writer} onChange={setWriterFields} />}
          <button type="submit" className="btn btn--dark" disabled={state.busy}>{state.busy ? '올리는 중' : '댓글 올리기'}</button>
        </div>
        {state.error && <p className="status status--error" role="alert">{state.error}</p>}
      </form>
    </section>
  );
}
