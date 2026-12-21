import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import ReviewBox from '../components/ReviewBox';
import Thumb from '../components/Thumb';
import {
  AI_TOOLS,
  LEVELS,
  MAX_HTML_LENGTH,
  STATUS_LABEL,
  SUBJECTS,
  THUMB_COLORS,
  THUMB_KINDS,
} from '../constants/filters';
import { api } from '../lib/api';
import { getAuthorName, getToken, saveMine, setAuthorName } from '../lib/storage';

const EMPTY_FORM = {
  title: '',
  level: '초등',
  subject: '국어',
  desc: '',
  mode: 'html', // 'html' | 'url'
  html: '',
  htmlName: '',
  url: '',
  tool: 'Claude',
  prompt: '',
  memo: '',
  thumb: { kind: 'quiz', color: THUMB_COLORS[0] },
  author: '',
  sourceConfirmed: false,
};

// 서버로 보낼 값
function toPayload(form, remixOf) {
  return {
    title: form.title,
    level: form.level,
    subject: form.subject,
    desc: form.desc,
    tool: form.tool,
    prompt: form.prompt,
    memo: form.memo,
    url: form.mode === 'url' ? form.url.trim() : '',
    html: form.mode === 'html' ? form.html : '',
    author: form.author,
    thumb: form.thumb,
    remixOf: remixOf || null,
    sourceConfirmed: form.sourceConfirmed,
  };
}

// 자료 올리기 / 리믹스해서 올리기(?remix=id) / 수정(?edit=id)
export default function UploadPage() {
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const remixId = params.get('remix');
  // key: 주소가 바뀌면(새로 올리기 ↔ 수정) 폼을 처음부터
  return <UploadForm key={`${editId}-${remixId}`} editId={editId} remixId={remixId} />;
}

function UploadForm({ editId, remixId }) {
  const location = useLocation();
  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, author: getAuthorName() }));
  const [source, setSource] = useState({ loading: Boolean(editId || remixId), error: '', original: null });
  const [review, setReview] = useState(null);
  const [reviewedPayload, setReviewedPayload] = useState('');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);

  const editToken = editId ? getToken(editId) : null;
  const remixOf = editId ? null : remixId;

  // 수정 / 리믹스: 원래 자료 불러와서 채우기
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (editId) {
          if (!editToken) throw new Error('이 브라우저에서 올린 자료만 수정할 수 있습니다.');
          const tool = await api.getTool(editId, { token: editToken });
          const html = tool.hasHtml ? (await api.getToolHtml(editId, { token: editToken })).html : '';
          if (cancelled) return;
          setForm({
            ...EMPTY_FORM,
            ...pick(tool, ['title', 'level', 'subject', 'desc', 'tool', 'prompt', 'memo', 'author', 'thumb']),
            mode: tool.hasHtml ? 'html' : 'url',
            html,
            htmlName: tool.hasHtml ? '지금 올라가 있는 HTML' : '',
            url: tool.url || '',
            sourceConfirmed: true,
          });
          setSource({ loading: false, error: '', original: tool.original });
        } else if (remixId) {
          const original = await api.getTool(remixId);
          if (cancelled) return;
          setForm((prev) => ({
            ...prev,
            level: original.level,
            subject: original.subject,
            tool: original.tool,
            thumb: original.thumb,
            // AI 로 고친 프롬프트를 가져왔으면 그걸, 아니면 원작 프롬프트
            prompt: location.state?.prompt || original.prompt,
          }));
          setSource({ loading: false, error: '', original });
        }
      } catch (err) {
        if (!cancelled) setSource({ loading: false, error: err.message, original: null });
      }
    }
    if (editId || remixId) load();
    return () => {
      cancelled = true;
    };
    // location.state 는 처음 한 번만 씁니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, remixId, editToken]);

  const payload = useMemo(() => toPayload(form, remixOf), [form, remixOf]);
  const reviewStale = review && reviewedPayload !== JSON.stringify(payload);

  const set = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setMessage('');
  };
  const field = (name) => ({ value: form[name], onChange: (e) => set({ [name]: e.target.value }) });

  const readHtmlFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result);
      if (text.length > MAX_HTML_LENGTH) {
        setMessage(`파일이 너무 큽니다. ${Math.round(MAX_HTML_LENGTH / 1000)}KB 이하로 올려 주세요.`);
        return;
      }
      set({ html: text, htmlName: file.name });
    };
    reader.readAsText(file, 'utf-8');
  };

  const runCheck = async () => {
    setBusy('check');
    setMessage('');
    try {
      const res = await api.checkTool(payload);
      setReview(res);
      setReviewedPayload(JSON.stringify(payload));
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy('');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy('submit');
    setMessage('');
    try {
      if (editId) {
        const res = await api.updateTool(editId, payload, editToken);
        saveMine(res.tool.id, editToken, res.tool.title);
        setResult(res);
      } else {
        const res = await api.createTool(payload);
        saveMine(res.tool.id, res.editToken, res.tool.title);
        setResult(res);
      }
      setAuthorName(form.author);
      window.scrollTo(0, 0);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy('');
    }
  };

  const heading = editId ? '자료 수정하기' : remixId ? '리믹스해서 올리기' : '자료 올리기';

  if (result) return <UploadResult result={result} edited={Boolean(editId)} />;

  if (source.loading) {
    return (
      <div className="container page">
        <div className="empty">불러오는 중입니다…</div>
      </div>
    );
  }

  if (source.error) {
    return (
      <div className="container page">
        <div className="empty">
          <strong>{heading}를 시작할 수 없습니다</strong>
          <span>{source.error}</span>
          <Link to="/my" className="btn btn--line btn--sm">
            내 보관함으로
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">UPLOAD</span>
        <h1>{heading}</h1>
        <p>
          로그인 없이 올릴 수 있습니다. 수정·삭제 권한은 <strong>지금 쓰는 브라우저</strong>에 저장되니, 같은 브라우저에서
          관리해 주세요.
        </p>
      </div>

      {source.original && (
        <div className="notice-box">
          <strong>원작</strong>{' '}
          <Link to={`/tools/${source.original.id}`}>{source.original.title}</Link> ({source.original.author}) · 원작자 이름이
          새 자료에 함께 표시됩니다.
        </div>
      )}

      <div className="upload">
        <form className="upload__form" onSubmit={submit}>
          {/* 1. 기본 정보 */}
          <fieldset className="form-section">
            <legend>기본 정보</legend>
            <label className="field">
              <span className="field__label">제목</span>
              <input required minLength={2} maxLength={60} placeholder="예: 모둠 발표 타이머" {...field('title')} />
            </label>
            <div className="field">
              <span className="field__label">학교급</span>
              <div className="seg" role="radiogroup" aria-label="학교급">
                {LEVELS.slice(1).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    role="radio"
                    aria-checked={form.level === lv}
                    onClick={() => set({ level: lv })}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>
            <label className="field">
              <span className="field__label">교과</span>
              <select {...field('subject')}>
                {SUBJECTS.slice(1).map((sb) => (
                  <option key={sb}>{sb}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">
                한 줄 설명 <small>{form.desc.length}/200</small>
              </span>
              <textarea
                required
                minLength={5}
                maxLength={200}
                rows={2}
                placeholder="어떤 수업에서, 어떻게 쓰는 도구인지 적어 주세요."
                {...field('desc')}
              />
            </label>
          </fieldset>

          {/* 2. 실행 방법 */}
          <fieldset className="form-section">
            <legend>실행 방법</legend>
            <div className="seg" role="radiogroup" aria-label="실행 방법">
              <button type="button" role="radio" aria-checked={form.mode === 'html'} onClick={() => set({ mode: 'html' })}>
                HTML 파일 올리기
              </button>
              <button type="button" role="radio" aria-checked={form.mode === 'url'} onClick={() => set({ mode: 'url' })}>
                링크로 올리기
              </button>
            </div>

            {form.mode === 'html' ? (
              <>
                <label className="file-drop">
                  <input type="file" accept=".html,.htm,text/html" onChange={(e) => readHtmlFile(e.target.files?.[0])} />
                  <strong>{form.htmlName || 'HTML 파일 선택'}</strong>
                  <span>
                    {form.html
                      ? `${(form.html.length / 1000).toFixed(1)}KB · 다른 파일을 고르면 바뀝니다`
                      : 'AI가 만들어 준 .html 파일 하나. 올리면 다른 선생님이 설치 없이 바로 실행할 수 있습니다.'}
                  </span>
                </label>
                <details className="paste">
                  <summary>코드를 직접 붙여넣기</summary>
                  <textarea
                    rows={8}
                    spellCheck={false}
                    placeholder="<!doctype html> ..."
                    value={form.html}
                    onChange={(e) => set({ html: e.target.value, htmlName: '붙여넣은 코드' })}
                  />
                </details>
              </>
            ) : (
              <label className="field">
                <span className="field__label">실행 링크</span>
                <input type="url" placeholder="https://" required {...field('url')} />
                <span className="field__hint">Claude 아티팩트, Canva, 패들렛처럼 이미 공개된 주소를 넣어 주세요.</span>
              </label>
            )}
          </fieldset>

          {/* 3. 만든 방법 */}
          <fieldset className="form-section">
            <legend>만든 방법</legend>
            <label className="field">
              <span className="field__label">제작에 쓴 AI 도구</span>
              <input required maxLength={30} list="ai-tools" {...field('tool')} />
              <datalist id="ai-tools">
                {AI_TOOLS.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </label>
            <label className="field">
              <span className="field__label">만들 때 쓴 프롬프트</span>
              <textarea
                required
                minLength={10}
                maxLength={5000}
                rows={7}
                placeholder={'예: 초등 3학년 분수 수업용 웹앱을 만들어 줘.\n- 조각을 누르면 색이 칠해지고\n- 두 분수의 크기를 비교'}
                {...field('prompt')}
              />
            </label>
            <label className="field">
              <span className="field__label">
                제작자 메모 <small>선택</small>
              </span>
              <input maxLength={300} placeholder="수업에서 써 보니 어땠는지, 고쳐 쓸 때 팁" {...field('memo')} />
            </label>
          </fieldset>

          {/* 4. 미리보기 모양 */}
          <fieldset className="form-section">
            <legend>목록에 보일 모양</legend>
            <div className="thumb-picker" role="radiogroup" aria-label="모양">
              {THUMB_KINDS.map((k) => (
                <button
                  key={k.key}
                  type="button"
                  role="radio"
                  aria-checked={form.thumb.kind === k.key}
                  onClick={() => set({ thumb: { ...form.thumb, kind: k.key } })}
                >
                  <Thumb thumb={{ kind: k.key, color: form.thumb.color }} />
                  <span>{k.label}</span>
                </button>
              ))}
            </div>
            <div className="swatches" role="radiogroup" aria-label="색">
              {THUMB_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={form.thumb.color === c}
                  aria-label={c}
                  style={{ background: c }}
                  onClick={() => set({ thumb: { ...form.thumb, color: c } })}
                />
              ))}
            </div>
          </fieldset>

          {/* 5. 작성자 · 출처 */}
          <fieldset className="form-section">
            <legend>작성자</legend>
            <label className="field">
              <span className="field__label">이름 또는 별명</span>
              <input required maxLength={20} placeholder="예: 햇살반 쌤" {...field('author')} />
              <span className="field__hint">목록과 리믹스에 원작자로 표시됩니다. 실명이 아니어도 됩니다.</span>
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={form.sourceConfirmed}
                onChange={(e) => set({ sourceConfirmed: e.target.checked })}
              />
              <span>다른 사람의 글·그림·자료를 썼다면 출처를 밝혔습니다.</span>
            </label>
          </fieldset>

          {review && (
            <>
              {reviewStale && <p className="note">내용이 바뀌었습니다. 다시 점검해 보세요.</p>}
              <ReviewBox review={review} />
            </>
          )}

          <div className="upload__actions">
            <button type="button" className="btn btn--line" onClick={runCheck} disabled={Boolean(busy)}>
              {busy === 'check' ? '점검하는 중…' : '공개 전 점검하기'}
            </button>
            <button type="submit" className="btn btn--dark" disabled={Boolean(busy)}>
              {busy === 'submit' ? '올리는 중…' : editId ? '수정 저장' : '올리기'}
            </button>
            <span className="status status--error" role="alert">
              {message}
            </span>
          </div>
          <p className="note">
            올리면 자동으로 공개 전 점검(개인정보·외부 전송·출처)을 합니다. 모두 통과하면 바로 공개되고, 확인이 필요하면 운영자가
            본 뒤 공개됩니다.
          </p>
        </form>

        <aside className="upload__preview" aria-label="미리보기">
          <span className="eyebrow">PREVIEW</span>
          <div className="card">
            <div className="card__thumb">
              <span className="card__level">{form.level}</span>
              <Thumb thumb={form.thumb} />
            </div>
            <div className="card__body">
              <span className="card__subject">
                {form.subject} · {form.author || '작성자'}
              </span>
              <h3>{form.title || '제목을 입력해 주세요'}</h3>
              <p>{form.desc || '한 줄 설명이 여기에 보입니다.'}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function UploadResult({ result, edited }) {
  const { tool, review } = result;
  const published = tool.status === 'published';
  return (
    <div className="container page">
      <div className="page-head">
        <span className="eyebrow">{edited ? 'UPDATED' : 'UPLOADED'}</span>
        <h1>{published ? (edited ? '수정했습니다' : '공개되었습니다') : '운영자 확인 후 공개됩니다'}</h1>
        <p>
          <strong>{tool.title}</strong> · {STATUS_LABEL[tool.status]}
          <br />
          수정·삭제 권한이 이 브라우저에 저장됐습니다. <Link to="/my">내 보관함</Link>에서 언제든 관리할 수 있습니다.
        </p>
      </div>
      <ReviewBox review={review} />
      <div className="upload__actions">
        <Link to={`/tools/${tool.id}`} className="btn btn--dark">
          자세히 보기
        </Link>
        {published && tool.hasHtml && (
          <Link to={`/tools/${tool.id}/run`} className="btn btn--line">
            실행해 보기
          </Link>
        )}
        {!published && (
          <Link to={`/upload?edit=${tool.id}`} className="btn btn--line">
            고쳐서 다시 올리기
          </Link>
        )}
        <Link to="/upload" className="link-btn" reloadDocument>
          하나 더 올리기
        </Link>
      </div>
    </div>
  );
}

function pick(obj, keys) {
  return Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
}
