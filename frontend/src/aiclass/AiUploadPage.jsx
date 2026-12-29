import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';
import { getAuthorName, myPosts, setAuthorName } from '../lib/storage';
import { KINDS, playerOf } from './media';
import { PostPlayer } from './PostParts';

const EMPTY = { kind: 'video', url: '', title: '', desc: '', body: '', tool: '', image: '', author: '', private: false, sourceConfirmed: false };
const isLink = (url) => /^https?:\/\/[^\s]+\.[^\s]+/.test(url);

// AI 교육에 올리기 (/ai/new, 고칠 때는 ?edit=<id>)
export default function AiUploadPage() {
  const editId = useSearchParams()[0].get('edit');
  return <PostForm key={editId || 'new'} editId={editId} />;
}

function PostForm({ editId }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(() => ({ ...EMPTY, author: getAuthorName() }));
  const [source, setSource] = useState({ loading: Boolean(editId), error: '' });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [info, setInfo] = useState({ loading: false, text: '' });
  const token = editId ? myPosts.token(editId) : undefined;

  useEffect(() => {
    if (!editId) return undefined;
    let cancelled = false;
    api.getPost(editId, { token }).then((post) => {
      if (!post.mine) throw new Error('직접 올린 글만 수정할 수 있습니다. 올릴 때 쓴 계정으로 로그인했는지 확인해 주세요.');
      if (cancelled) return;
      setForm({ ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, post[k] ?? EMPTY[k]])), sourceConfirmed: true });
      setSource({ loading: false, error: '' });
    }).catch((err) => !cancelled && setSource({ loading: false, error: err.message }));
    return () => { cancelled = true; };
  }, [editId, token, user?.uid]);

  const set = (patch) => { setForm((prev) => ({ ...prev, ...patch })); setMessage(''); };
  const field = (name) => ({ value: form[name], onChange: (e) => set({ [name]: e.target.value }) });
  const video = form.kind === 'video';
  const url = form.url.trim();

  // 링크의 제목·설명·대표 이미지로 비어 있는 칸만 채웁니다
  const fill = async () => {
    if (!isLink(url)) { setInfo({ loading: false, text: 'http:// 또는 https:// 로 시작하는 주소를 넣어 주세요.' }); return; }
    setInfo({ loading: true, text: '' });
    try {
      const data = await api.linkPreview(url);
      setForm((prev) => (prev.url.trim() !== url ? prev : {
        ...prev,
        title: prev.title || data.title.slice(0, 60),
        desc: prev.desc || data.description.slice(0, 200),
        image: prev.image || (playerOf(url)?.thumb ? '' : data.image),
      }));
      setInfo({ loading: false, text: '비어 있는 칸을 채웠습니다. 내용을 확인해 주세요.' });
    } catch (err) {
      setInfo({ loading: false, text: err.message });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const { post, editToken } = editId ? await api.updatePost(editId, form, token) : await api.createPost(form);
      if (editToken || token) myPosts.save(post.id, editToken, post.title);
      setAuthorName(form.author);
      navigate(`/ai/${post.id}`, { replace: Boolean(editId) });
    } catch (err) {
      setMessage(err.message);
      setBusy(false);
    }
  };

  if (source.loading) return <div className="container page"><div className="empty">불러오는 중입니다</div></div>;
  if (source.error) {
    return (
      <div className="container page">
        <div className="empty">
          <strong>수정을 시작할 수 없습니다</strong>
          <span>{source.error}</span>
          <Link to="/ai" className="btn btn--line btn--sm">목록으로</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>{editId ? '올린 글 수정하기' : 'AI 교육에 올리기'}</h1>
        <p>{user
          ? '로그인한 계정으로 어느 기기에서나 수정하고 삭제할 수 있습니다.'
          : '로그인하지 않으면 수정과 삭제는 글을 올린 브라우저에서만 할 수 있습니다.'}</p>
      </div>

      <form className="upload__form ai-form" onSubmit={submit}>
        <fieldset className="form-section">
          <legend>무엇을 올리나요?</legend>
          <div className="seg" role="radiogroup" aria-label="종류">
            {Object.entries(KINDS).map(([key, label]) => (
              <button key={key} type="button" role="radio" aria-checked={form.kind === key} onClick={() => set({ kind: key })}>{label}</button>
            ))}
          </div>
          <label className="field">
            <span className="field__label">{video ? '영상 링크' : <>자료 링크 <small>본문에 직접 쓰면 비워도 됩니다</small></>}</span>
            <input type="url" maxLength={500} required={video} placeholder={video ? 'https://youtu.be/…' : 'https://…'} {...field('url')} />
            <span className="field__hint">{video
              ? '유튜브, 비메오, 구글 드라이브 주소를 넣으면 이 사이트에서 바로 재생됩니다. 영상 파일만 있다면 유튜브에 ‘일부 공개’로 올린 뒤 주소를 넣어 주세요.'
              : '구글 드라이브, 캔바, 노션처럼 누구나 열 수 있게 공유한 주소를 넣어 주세요.'}</span>
          </label>
          <div className="link-fetch__row">
            <button type="button" className="btn btn--line btn--sm" onClick={fill} disabled={info.loading || !url}>{info.loading ? '불러오는 중' : '링크 정보 불러오기'}</button>
            <span className="field__hint" role="status">{info.text}</span>
          </div>
          {video && isLink(url) && (playerOf(url)
            ? <PostPlayer post={form} />
            : <p className="note">이 주소는 여기에서 바로 재생할 수 없어, 새 창으로 열리는 버튼이 놓입니다.</p>)}
        </fieldset>

        <fieldset className="form-section">
          <legend>소개</legend>
          <label className="field">
            <span className="field__label">제목</span>
            <input required minLength={2} maxLength={60} placeholder={video ? '예: 분수 카드 게임 만드는 과정' : '예: 6학년 동아리용 프롬프트 모음'} {...field('title')} />
          </label>
          <label className="field">
            <span className="field__label">한 줄 설명 <small>{form.desc.length}/200</small></span>
            <textarea required minLength={5} maxLength={200} rows={2} placeholder="누구에게, 어떤 도움이 되는지 적어 주세요." {...field('desc')} />
          </label>
          <label className="field">
            <span className="field__label">{video || url ? <>본문 <small>선택</small></> : '본문'}</span>
            <textarea required={!video && !url} maxLength={10000} rows={10} placeholder={video ? '영상에서 쓴 프롬프트나 정리한 내용을 적으면 보는 사람이 바로 따라 할 수 있습니다.' : '프롬프트, 수업 순서, 활용 방법을 적어 주세요.'} {...field('body')} />
          </label>
          <label className="field">
            <span className="field__label">사용한 AI 도구 <small>선택</small></span>
            <input maxLength={30} placeholder="예: Claude" {...field('tool')} />
          </label>
        </fieldset>

        <fieldset className="form-section">
          <legend>올린 사람과 출처</legend>
          <label className="field">
            <span className="field__label">이름 또는 별명</span>
            <input required maxLength={20} placeholder="예: 햇살반 쌤" {...field('author')} />
          </label>
          <label className="check">
            <input type="checkbox" checked={form.private} onChange={(e) => set({ private: e.target.checked })} />
            <span>비공개로 올리기 <small className="muted">나만 볼 수 있습니다. 언제든 바꿀 수 있습니다.</small></span>
          </label>
          <label className="check">
            <input type="checkbox" checked={form.sourceConfirmed} onChange={(e) => set({ sourceConfirmed: e.target.checked })} />
            <span>직접 만들었거나 나눠도 되는 자료이고, 다른 사람의 글·그림·영상을 썼다면 출처를 밝혔습니다.</span>
          </label>
        </fieldset>

        <div className="upload__actions">
          <button type="submit" className="btn btn--dark" disabled={busy}>{busy ? '올리는 중' : editId ? '수정 저장' : '올리기'}</button>
          <span className="status status--error" role="alert">{message}</span>
        </div>
        <p className="note">개인정보와 출처 점검을 통과하면 바로 공개됩니다. 그 외에는 운영자가 확인합니다.</p>
      </form>
    </div>
  );
}
