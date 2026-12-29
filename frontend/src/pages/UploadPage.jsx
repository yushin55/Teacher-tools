import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AssessmentFields, { assessmentPayload, EMPTY_ASSESSMENT } from '../components/AssessmentFields';
import { AssessMarks } from '../components/Assessment';
import Cover from '../components/Cover';
import CategoryChoices from '../components/CategoryChoices';
import ReviewBox from '../components/ReviewBox';
import Poster from '../components/Poster';
import {
  LEVELS,
  MAX_HTML_LENGTH,
  STATUS_LABEL,
  SUBJECTS,
  THUMB_COLORS,
  THUMB_KINDS,
} from '../constants/filters';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';
import { getAuthorName, getToken, saveMine, setAuthorName } from '../lib/storage';
import { toolLevels, toolSubjects } from '../utils/tools';

const SUBJECT_OPTIONS = [
  ...SUBJECTS.slice(1), '도덕', '통합교과', '실과', '음악', '미술', '체육', '기술·가정',
  '정보', '교양', '제2외국어', '한문', '과학계열전문', '체육계열전문', '예술계열전문',
];

const EMPTY_FORM = {
  isGame: true,
  isHelper: false,
  private: false,
  unit: '',
  objective: '',
  standardKey: '',
  title: '',
  levels: ['초등'],
  subjects: ['국어'],
  standard: null,
  playersMin: '',
  playersMax: '',
  minutes: '',
  assessment: EMPTY_ASSESSMENT,
  desc: '',
  mode: 'html', // 'html' | 'url'
  html: '',
  htmlName: '',
  url: '',
  image: '', // 대표 이미지 주소 (링크 미리보기에서 가져오거나 직접 입력)
  memo: '',
  thumb: { kind: 'quiz', color: THUMB_COLORS[0] },
  author: '',
  sourceConfirmed: false,
};

// 서버로 보낼 값
function toPayload(form) {
  const subjects = form.isHelper ? ['학교생활'] : form.subjects;
  return {
    isGame: form.isGame,
    isHelper: form.isHelper,
    private: form.private,
    unit: form.isHelper ? '' : form.unit,
    objective: form.isHelper ? '' : form.objective,
    standardKey: form.isHelper ? '' : form.standardKey,
    title: form.title,
    level: form.levels[0],
    subject: subjects[0],
    levels: form.levels,
    subjects,
    players: !form.isHelper && form.playersMin && form.playersMax ? { min: Number(form.playersMin), max: Number(form.playersMax) } : null,
    minutes: form.isHelper ? null : Number(form.minutes) || null,
    assessment: form.isHelper ? null : assessmentPayload(form.assessment),
    desc: form.desc,
    memo: form.memo,
    url: form.mode === 'url' ? form.url.trim() : '',
    html: form.mode === 'html' ? form.html : '',
    image: form.image.trim(),
    author: form.author,
    thumb: form.thumb,
    sourceConfirmed: form.sourceConfirmed,
  };
}

// 수정할 때만 기존 자료를 불러옵니다.
export default function UploadPage() {
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const helper = params.get('type') === 'helper';
  return <UploadForm key={editId || (helper ? 'helper' : 'new')} editId={editId} helper={helper} initialMode={params.get('mode') === 'url' ? 'url' : 'html'} />;
}

function UploadForm({ editId, helper, initialMode }) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, isGame: !helper, isHelper: helper, mode: initialMode, author: getAuthorName() }));
  const [source, setSource] = useState({ loading: Boolean(editId), error: '', original: null });
  const [review, setReview] = useState(null);
  const [reviewedPayload, setReviewedPayload] = useState('');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState({ loading: false, error: '', data: null, url: '' });

  const editToken = editId ? getToken(editId) : null;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (editId) {
          const tool = await api.getTool(editId, { token: editToken });
          if (!tool.mine) throw new Error('직접 올린 자료만 수정할 수 있습니다. 올릴 때 쓴 계정으로 로그인했는지 확인해 주세요.');
          const html = tool.hasHtml ? (await api.getToolHtml(editId, { token: editToken })).html : '';
          if (cancelled) return;
          setForm({
            ...EMPTY_FORM,
            ...pick(tool, ['title', 'desc', 'memo', 'author', 'thumb', 'image', 'isGame', 'isHelper', 'private', 'unit', 'objective', 'standardKey', 'standard']),
            playersMin: tool.players?.min ?? '',
            playersMax: tool.players?.max ?? '',
            minutes: tool.minutes ?? '',
            assessment: tool.assessment?.criteria.length ? tool.assessment : EMPTY_ASSESSMENT,
            levels: toolLevels(tool),
            subjects: toolSubjects(tool),
            mode: tool.hasHtml ? 'html' : 'url',
            html,
            htmlName: tool.hasHtml ? '지금 올라가 있는 HTML' : '',
            url: tool.url || '',
            sourceConfirmed: true,
          });
          setSource({ loading: false, error: '', original: tool.original });
        }
      } catch (err) {
        if (!cancelled) setSource({ loading: false, error: err.message, original: null });
      }
    }
    if (editId) load();
    return () => {
      cancelled = true;
    };
  }, [editId, editToken, user?.uid]);

  const payload = useMemo(() => toPayload(form), [form]);
  const reviewStale = review && reviewedPayload !== JSON.stringify(payload);

  const set = (patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setMessage('');
  };
  const field = (name) => ({ value: form[name], onChange: (e) => set({ [name]: e.target.value }) });
  function setCategories(levels, subjects) {
    const { standard } = form;
    const keepStandard = standard && levels.includes(standard.level) && subjects.includes(standard.subject);
    set({ levels, subjects, standard: keepStandard ? standard : null, standardKey: keepStandard ? standard.key : '' });
  }

  // 링크의 대표 이미지·제목·설명을 가져와 비어 있는 칸만 채웁니다. (선생님이 쓴 내용은 덮어쓰지 않음)
  const loadPreview = async () => {
    const url = form.url.trim();
    if (!/^https?:\/\/[^\s]+\.[^\s]+/.test(url)) {
      setPreview({ loading: false, error: 'http:// 또는 https:// 로 시작하는 주소를 넣어 주세요.', data: null, url });
      return;
    }
    setPreview({ loading: true, error: '', data: null, url });
    try {
      const data = await api.linkPreview(url);
      setPreview({ loading: false, error: '', data, url });
      setForm((prev) => prev.mode !== 'url' || prev.url.trim() !== url ? prev : ({
        ...prev,
        title: prev.title || data.title.slice(0, 60),
        desc: prev.desc || data.description.slice(0, 200),
        image: prev.image || data.image,
      }));
    } catch (err) {
      setPreview({ loading: false, error: err.message, data: null, url });
    }
  };

  const previewHint = preview.error || (preview.data ? '비어 있는 항목을 채웠습니다. 내용을 확인해 주세요.' : '');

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
        if (editToken) saveMine(res.tool.id, editToken, res.tool.title);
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

  const kind = form.isHelper ? '수업 도우미' : form.isGame ? '게임' : '자료';
  const heading = kind + (editId ? ' 수정하기' : ' 올리기');

  if (result) return <UploadResult result={result} edited={Boolean(editId)} />;

  if (source.loading) {
    return (
      <div className="container page">
        <div className="empty">불러오는 중입니다</div>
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
        <h1>{heading}</h1>
        <p>{user
          ? '로그인한 계정으로 어느 기기에서나 수정하고 삭제할 수 있습니다.'
          : '로그인하지 않으면 수정과 삭제는 자료를 올린 브라우저에서만 가능합니다.'}</p>
      </div>

      {source.original && (
        <div className="notice-box">
          <strong>원작</strong>{' '}
          <Link to={`/tools/${source.original.id}`}>{source.original.title}</Link> ({source.original.author}). 원작자 이름이
          새 자료에 함께 표시됩니다.
        </div>
      )}

      <div className="upload">
        <form className="upload__form" onSubmit={submit}>
          <fieldset className="form-section">
            <legend>파일 또는 링크</legend>
            <label className="field">
              <span className="field__label">공개 위치</span>
              <select value={form.isHelper ? 'helper' : form.isGame ? 'game' : 'general'}
                onChange={(e) => set({ isGame: e.target.value === 'game', isHelper: e.target.value === 'helper' })}>
                <option value="game">게임 교실</option>
                <option value="helper">수업 도우미</option>
                <option value="general">일반 자료</option>
              </select>
            </label>
            <small className="field__hint">{form.isHelper ? '교실이나 학교생활에 쓰는 프로그램을 공유하세요. 학생 기록을 파일이나 소개 글에 넣지 마세요.' : '공개된 자료는 링크로 누구나 볼 수 있습니다.'}</small>
            <div className="seg" role="radiogroup" aria-label="실행 방법">
              <button type="button" role="radio" aria-checked={form.mode === 'html'} onClick={() => set({ mode: 'html' })}>
                HTML 파일
              </button>
              <button type="button" role="radio" aria-checked={form.mode === 'url'} onClick={() => set({ mode: 'url' })}>
                공개 링크
              </button>
            </div>

            {form.mode === 'html' ? (
              <>
                <label className="file-drop">
                  <input type="file" accept=".html,.htm,text/html" onChange={(e) => readHtmlFile(e.target.files?.[0])} />
                  <strong>{form.htmlName || 'HTML 파일 선택'}</strong>
                  <span>
                    {form.html
                      ? `${(form.html.length / 1000).toFixed(1)}KB, 다른 파일을 고르면 바뀝니다`
                      : '브라우저에서 실행할 .html 또는 .htm 파일 1개'}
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
                <span className="field__hint">다른 선생님도 열 수 있는 공개 주소를 입력해 주세요.</span>
              </label>
            )}
            {form.mode === 'url' && (
              <div className="link-fetch">
                <div className="link-fetch__row">
                  <button
                    type="button"
                    className="btn btn--line btn--sm"
                    onClick={loadPreview}
                    disabled={preview.loading}
                  >
                    {preview.loading ? '불러오는 중' : '링크 정보 불러오기'}
                  </button>
                  <span className={`field__hint${preview.error ? ' status--error' : ''}`} role="status">
                    {preview.url === form.url.trim() && previewHint}
                  </span>
                </div>
              </div>
            )}
          </fieldset>

          <fieldset className="form-section">
            <legend>{kind} 소개</legend>
            <label className="field">
              <span className="field__label">제목</span>
              <input required minLength={2} maxLength={60} placeholder={form.isHelper ? '예: 학급 준비물 체크리스트' : '예: 분수 카드 대결'} {...field('title')} />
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
                placeholder={form.isHelper ? '학교에서 어떤 업무에 쓰고, 어떻게 실행하는지 적어 주세요.' : '어떤 수업에서, 어떻게 쓰는 도구인지 적어 주세요.'}
                {...field('desc')}
              />
            </label>
            {!form.isHelper && <div className="field-row">
              <label className="field">
                <span className="field__label">최소 인원 {!form.isGame && <small>선택</small>}</span>
                <input type="number" min={1} max={200} required={form.isGame || Boolean(form.playersMax)} placeholder="예: 2" {...field('playersMin')} />
              </label>
              <label className="field">
                <span className="field__label">최대 인원 {!form.isGame && <small>선택</small>}</span>
                <input type="number" min={form.playersMin || 1} max={200} required={form.isGame || Boolean(form.playersMin)} placeholder="예: 30" {...field('playersMax')} />
              </label>
              <label className="field">
                <span className="field__label">걸리는 시간(분) <small>선택</small></span>
                <input type="number" min={1} max={300} placeholder="예: 15" {...field('minutes')} />
              </label>
            </div>}
          </fieldset>
          <fieldset className="form-section">
            <legend>{form.isHelper ? '사용 대상' : '교육과정 연동'}</legend>
            <small className="field__hint">{form.isHelper ? '사용할 수 있는 학교급을 하나 이상 선택해 주세요.' : '학교급과 교과를 각각 하나 이상 선택해 주세요.'}</small>
            <div className="field">
              <span className="field__label">학교급 <small>복수 선택</small></span>
              <CategoryChoices label="학교급" options={LEVELS.slice(1)} selected={form.levels}
                onChange={levels => setCategories(levels, form.subjects)} required />
            </div>
            {!form.isHelper && <>
              <details className="cover-options">
                <summary>교과 <small>{form.subjects.join(', ')}</small></summary>
                <div className="cover-options__body">
                  <CategoryChoices label="교과" options={[...new Set([...SUBJECT_OPTIONS, ...form.subjects])]}
                    selected={form.subjects} onChange={subjects => setCategories(form.levels, subjects)} required />
                </div>
              </details>
              <label className="field">교과서 단원
                <input maxLength={70} placeholder="예: 3단원 분수의 덧셈과 뺄셈" {...field('unit')}/>
              </label>
              <label className="field">수업 목표
                <textarea rows={2} maxLength={180} placeholder="예: 분모가 같은 두 분수의 합을 카드로 설명할 수 있다." {...field('objective')}/>
              </label>
            </>}
            <label className="field">
              <span className="field__label">활용 팁 <small>선택</small></span>
              <input maxLength={300} placeholder={form.isHelper ? '예: 교직원 PC에서 열어 주세요.' : '예: 모둠별로 3분씩 시간을 정해 발표해 보세요.'} {...field('memo')} />
            </label>
          </fieldset>

          {!form.isHelper && <fieldset className="form-section">
            <legend>평가요소</legend>
            <AssessmentFields value={form.assessment} onChange={(assessment) => set({ assessment })} />
          </fieldset>}

          <details className="cover-options">
            <summary>표지 설정 <small>선택</small></summary>
            <div className="cover-options__body">
              <label className="field">
                <span className="field__label">
                  대표 이미지 주소 <small>선택</small>
                </span>
                <input type="url" maxLength={1000} placeholder="https://… (.png, .jpg)" {...field('image')} />
                <span className="field__hint">
                  이미지 주소를 비우면 아래에서 선택한 표지가 보입니다.
                </span>
              </label>
              <div className="thumb-picker" role="radiogroup" aria-label="모양">
                {THUMB_KINDS.map((k) => (
                  <button
                    key={k.key}
                    type="button"
                    role="radio"
                    aria-checked={form.thumb.kind === k.key}
                    onClick={() => set({ thumb: { ...form.thumb, kind: k.key } })}
                  >
                    <Poster thumb={{ kind: k.key, color: form.thumb.color }} />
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
            </div>
          </details>

          <fieldset className="form-section">
            <legend>작성자 및 출처</legend>
            <label className="field">
              <span className="field__label">이름 또는 별명</span>
              <input required maxLength={20} placeholder="예: 햇살반 쌤" {...field('author')} />
              <span className="field__hint">
                {user
                  ? '이 이름을 누르면 내 프로필이 열리고, 내가 공개한 자료가 모두 보입니다. 구글 계정의 이름과 이메일은 공개되지 않습니다.'
                  : '오른쪽 위에서 로그인하고 올리면 이름을 눌러 내가 올린 자료를 모아 볼 수 있는 프로필이 생깁니다.'}
              </span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.private} onChange={(e) => set({ private: e.target.checked })} />
              <span>비공개로 올리기 <small className="muted">나만 볼 수 있고, 목록·프로필·링크로는 보이지 않습니다. 언제든 바꿀 수 있습니다.</small></span>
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
              {busy === 'check' ? '점검하는 중' : '공개 전 점검하기'}
            </button>
            <button type="submit" className="btn btn--dark" disabled={Boolean(busy)}>
              {busy === 'submit' ? '올리는 중' : editId ? '수정 저장' : '올리기'}
            </button>
            <span className="status status--error" role="alert">
              {message}
            </span>
          </div>
          <p className="note">개인정보·외부 전송·출처 점검을 통과하면 바로 공개됩니다. 그 외에는 운영자가 확인합니다.</p>
        </form>

        <aside className="upload__preview" aria-label="미리보기">
          <strong>자료실 미리보기</strong>
          <div className="card">
            <div className="card__thumb">
              <span className="card__level">{form.levels.join(', ')}</span>
              <Cover tool={{...form, level: form.levels[0], subject: form.subjects[0]}} />
              {!form.isHelper && <AssessMarks tool={form} />}
            </div>
            <div className="card__body">
              <span className="card__subject">
                {form.isHelper ? '학교생활' : form.subjects.join(', ')}, {form.author || '작성자'}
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
  const passed = tool.status === 'published';
  const published = passed && !tool.private;
  return (
    <div className="container page">
      <div className="page-head">
        <h1>{tool.private ? '비공개로 저장했습니다' : passed ? (edited ? '수정했습니다' : '공개되었습니다') : '운영자 확인 후 공개됩니다'}</h1>
        <p>
          <strong>{tool.title}</strong> {STATUS_LABEL[tool.status]}
          <br />
          {tool.private && '나만 볼 수 있습니다. '}<Link to="/my">내 보관함</Link>에서 언제든 수정하거나 공개 여부를 바꿀 수 있습니다.
        </p>
      </div>
      {!passed && <ReviewBox review={review} />}
      <div className="upload__actions">
        <Link to={`/tools/${tool.id}`} className="btn btn--dark">
          자세히 보기
        </Link>
        {passed && tool.hasHtml && (
          <Link to={`/tools/${tool.id}/run`} className="btn btn--line">
            실행해 보기
          </Link>
        )}
        {!passed && (
          <Link to={`/upload?edit=${tool.id}`} className="btn btn--line">
            고쳐서 다시 올리기
          </Link>
        )}
        <Link to={tool.isHelper ? '/kit#shared-helpers' : published && tool.isGame ? '/main?group=shared#archive' : '/main'} className="btn btn--line">
          {tool.isHelper ? '수업 도우미 자료실로' : published && tool.isGame ? '공유 게임 보기' : '공유 자료실로'}
        </Link>
        <Link to={tool.isHelper ? '/upload?type=helper' : '/upload'} className="link-btn" reloadDocument>
          하나 더 올리기
        </Link>
      </div>
    </div>
  );
}

function pick(obj, keys) {
  return Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
}
