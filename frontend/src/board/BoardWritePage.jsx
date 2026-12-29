import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';
import { getWriter, setWriter } from '../lib/storage';
import { canBeSecret, categoriesOf, CATEGORIES, GROUPS, readBody, retitle, SECRETS, templateOf } from './board';
import { WriterFields } from './BoardParts';

// 게시판 글쓰기 (/board/new, ?to=<큰 분류>&kind=<하위 분류>, 고칠 때는 ?edit=<id>)
export default function BoardWritePage() {
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const kinds = categoriesOf(params.get('to'));
  const category = kinds.includes(params.get('kind')) ? params.get('kind') : kinds[0] ?? 'game';
  return <WriteForm key={editId || 'new'} editId={editId} category={category} />;
}

function WriteForm({ editId, category }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(() => ({ category, title: retitle('', '', category), body: templateOf(category), secret: '', password: '', ...getWriter() }));
  const [hadPassword, setHadPassword] = useState(false); // 고칠 때: 이미 비밀번호가 있는 비공개 글인지
  const [source, setSource] = useState({ loading: Boolean(editId), error: '', taken: false });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const drafts = useRef({}); // 카테고리를 오가도 채우던 틀이 사라지지 않게 따로 둡니다

  useEffect(() => {
    if (!editId) return undefined;
    let cancelled = false;
    api.getBoardPost(editId).then((post) => {
      if (cancelled) return;
      if (!post.mine) throw new Error('직접 쓴 글만 고칠 수 있습니다. 글을 쓴 계정이나 브라우저인지 확인해 주세요.');
      setForm({ category: post.category, title: post.title, body: post.body, school: post.school, subject: post.subject, secret: post.secret || '', password: '' });
      setHadPassword(Boolean(post.secret));
      setSource({ loading: false, error: '', taken: post.takers > 0 });
    }).catch((err) => !cancelled && setSource({ loading: false, error: err.message, taken: false }));
    return () => { cancelled = true; };
  }, [editId, user?.uid]);

  const set = (patch) => { setForm((prev) => ({ ...prev, ...patch })); setMessage(''); };
  const kind = CATEGORIES[form.category];
  const body = readBody(form.category, form.body);

  // 틀로 쓰던 글은 카테고리마다 따로 두고, 틀 없이 직접 쓴 글은 그대로 가져갑니다
  const pick = (next) => {
    if (next === form.category) return;
    const own = form.body.trim() && !body.used;
    if (!own) drafts.current[form.category] = form.body;
    set({ category: next, title: retitle(form.title, form.category, next), body: own ? form.body : drafts.current[next]?.trim() ? drafts.current[next] : templateOf(next) });
  };
  const clearForm = () => {
    if (form.body !== templateOf(form.category) && !window.confirm('본문에 적은 내용도 함께 지워집니다. 지울까요?')) return;
    set({ body: '' });
  };
  const addForm = () => set({ body: templateOf(form.category) + (form.body.trim() ? `\n${form.body}` : '') });

  const submit = async (e) => {
    e.preventDefault();
    if (body.missing.length) {
      setMessage(`본문에 비어 있는 항목이 있습니다: ${body.missing.join(', ')}. 채우거나, 필요 없으면 그 줄을 지워 주세요.`);
      return;
    }
    if (!body.text) {
      setMessage('본문에 내용을 적어 주세요.');
      return;
    }
    const secret = canBeSecret(form.category) ? form.secret : '';
    if (secret && !hadPassword && form.password.length < 4) {
      setMessage('비공개 글의 비밀번호를 4자 이상 적어 주세요.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const { password, ...rest } = form;
      const data = { ...rest, body: body.text, secret, ...(secret && password ? { password } : null) };
      const post = editId ? await api.updateBoardPost(editId, data) : await api.createBoardPost(data);
      setWriter(form);
      navigate(`/board/${post.id}`, { replace: true });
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
          <Link to="/board" className="btn btn--line btn--sm">목록으로</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>{editId ? '글 수정하기' : '글쓰기'}</h1>
        <p>{user
          ? '로그인한 계정으로 어느 기기에서나 수정하고 삭제할 수 있습니다. 계정 정보는 글에 보이지 않습니다.'
          : '로그인하지 않으면 수정과 삭제는 글을 쓴 브라우저에서만 할 수 있습니다.'}</p>
      </div>

      <form className="upload__form ai-form bd-form" onSubmit={submit}>
        <fieldset className="form-section">
          <legend>누구에게 쓰나요?</legend>
          <div className="seg bd-to" role="radiogroup" aria-label="누구에게">
            {Object.entries(GROUPS).map(([key, { label, note }]) => (
              <button key={key} type="button" role="radio" aria-checked={kind.group === key} disabled={source.taken && kind.group !== key}
                onClick={() => kind.group !== key && pick(categoriesOf(key)[0])}>{label}<small>{note}</small></button>
            ))}
          </div>
          {categoriesOf(kind.group).length > 1 && (
            <div className="seg" role="radiogroup" aria-label="카테고리">
              {categoriesOf(kind.group).map((key) => (
                <button key={key} type="button" role="radio" aria-checked={form.category === key} onClick={() => pick(key)}>{CATEGORIES[key].label}</button>
              ))}
            </div>
          )}
          <p className="field__hint">{source.taken ? '이미 수락한 선생님이 있어 카테고리는 바꿀 수 없습니다.' : kind.hint}</p>
        </fieldset>

        <fieldset className="form-section">
          <legend>내용</legend>
          <label className="field">
            <span className="field__label">제목</span>
            <input required minLength={2} maxLength={60} placeholder={kind.title} value={form.title} onChange={(e) => set({ title: e.target.value })} />
          </label>
          <div className="field">
            <div className="bd-form__body">
              <label className="field__label" htmlFor="board-body">본문</label>
              {body.used ? <button type="button" className="link-btn" onClick={clearForm}>틀 지우고 직접 쓰기</button>
                : <button type="button" className="link-btn" onClick={addForm}>기본 틀 넣기</button>}
            </div>
            <textarea id="board-body" required minLength={2} maxLength={5000} rows={body.used ? kind.form.length * 3 + 1 : 10} placeholder="자유롭게 적어 주세요."
              value={form.body} onChange={(e) => set({ body: e.target.value })} />
            {body.used && <p className="field__hint">■ 아래 빈 줄에 적어 주세요. 괄호 안 도움말은 올릴 때 자동으로 빠집니다.</p>}
          </div>
        </fieldset>

        {canBeSecret(form.category) && (
          <fieldset className="form-section">
            <legend>공개 설정</legend>
            <div className="seg bd-secret" role="radiogroup" aria-label="공개 설정">
              {SECRETS.map(([key, label]) => (
                <button key={key} type="button" role="radio" aria-checked={form.secret === key} onClick={() => set({ secret: key })}>{label}</button>
              ))}
            </div>
            <p className="field__hint">{SECRETS.find(([key]) => key === form.secret)[2]} 글쓴이는 비밀번호 없이 언제든 볼 수 있습니다.</p>
            {form.secret && (
              <label className="field bd-secret__password">
                <span className="field__label">비밀번호</span>
                <input type="password" autoComplete="new-password" minLength={hadPassword ? undefined : 4} maxLength={20} required={!hadPassword}
                  placeholder={hadPassword ? '비워 두면 원래 비밀번호를 그대로 씁니다' : '4~20자'}
                  value={form.password} onChange={(e) => set({ password: e.target.value })} />
                <span className="field__hint">이 글을 볼 때 입력하는 비밀번호입니다. 잊으면 찾을 수 없으니 기억해 두세요.</span>
              </label>
            )}
          </fieldset>
        )}

        <fieldset className="form-section">
          <legend>글쓴이 표시</legend>
          <WriterFields value={form} onChange={set} />
          <p className="field__hint">이름은 받지 않습니다. 글에는 ‘{form.school || '초등학교'} {form.subject.trim() || '영어'}’처럼 보입니다.</p>
        </fieldset>

        <div className="upload__actions">
          <button type="submit" className="btn btn--dark" disabled={busy}>{busy ? '올리는 중' : editId ? '수정 저장' : '올리기'}</button>
          <span className="status status--error" role="alert">{message}</span>
        </div>
      </form>
    </div>
  );
}
