import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, ChevronLeftIcon } from '../components/Icons';
import { usePageTitle } from '../hooks/usePageTitle';
import { copyText } from '../utils/clipboard';
import { applyTextFix, assembleEvidence, compareSentences, RECORD_SAMPLE, RECORD_SECTIONS, REVIEW_GROUPS, REVIEW_RULES, reviewText } from './recordReviewRules';
import './helpers.css';

const MAX_TEXT = 12000;
const FINDING_LIMIT = 30;
const EMPTY_EVIDENCE = { context: '', action: '', result: '' };
const MODES = [['source', '원문'], ['draft', '수정안'], ['compare', '문장 비교']];
const SIDE_TABS = [['findings', '점검 항목'], ['evidence', '관찰 근거'], ['check', '최종 확인']];

function ByteMeter({ stats, limit }) {
  return <div className="record-meter">
    <div><span><b>{stats.bytes.toLocaleString()}</b> {limit ? `/ ${limit.toLocaleString()} ` : ''}바이트</span><span>{stats.sentences}문장 · {stats.chars.toLocaleString()}자</span></div>
    {limit > 0 && <><progress value={Math.min(stats.bytes, limit)} max={limit} className={stats.bytes > limit ? 'is-over' : ''} aria-label="목표 바이트 사용량" />
      <small className={stats.bytes > limit ? 'status--error' : ''}>{Math.abs(stats.bytes - limit).toLocaleString()}바이트 {stats.bytes > limit ? '초과' : '남음'}</small></>}
  </div>;
}

function Comparison({ before, after }) {
  const diff = useMemo(() => compareSentences(before, after), [before, after]);
  return <div className="record-compare">
    {[['before', '원문', '바뀌거나 빠진 문장'], ['after', '수정안', '새로 쓰거나 바꾼 문장']].map(([key, title, summary]) => (
      <section key={key}><header><h3>{title}</h3><small>{summary} {diff[key].filter(({ changed }) => changed).length}개</small></header>
        {diff[key].length > 0 ? <ol>{diff[key].map(({ value, index, changed }) => (
          <li key={index}>{changed ? <mark className={`record-change record-change--${key}`}>{value}</mark> : value}</li>
        ))}</ol> : <p className="helper-empty">아직 작성한 문장이 없습니다.</p>}
      </section>
    ))}
  </div>;
}

function Findings({ flags, hasText, group, setGroup, active, draftMode, onJump, onFix, onEvidence }) {
  const visible = flags.filter(({ kind }) => group === 'all' || REVIEW_RULES[kind].group === group);
  return <div className="review-side__body">
    <div className="review-filters" role="group" aria-label="점검 종류">{[['all', '전체'], ...Object.entries(REVIEW_GROUPS)].map(([key, label]) => (
      <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)}>{label}<b>{key === 'all' ? flags.length : flags.filter(({ kind }) => REVIEW_RULES[kind].group === key).length}</b></button>
    ))}</div>
    {visible.length ? <ol className="review-findings">{visible.slice(0, FINDING_LIMIT).map((item) => {
      const { kind, excerpt, start, line } = item;
      const isActive = active?.kind === kind && active.start === start;
      return <li key={`${kind}-${start}`} className={isActive ? 'is-selected' : undefined}>
        <button type="button" className="review-finding" onClick={() => onJump(item)} aria-pressed={isActive}>
          <span><b className={`review-tag review-tag--${REVIEW_RULES[kind].group}`}>{REVIEW_RULES[kind].label}</b><small>{line}번째 줄</small></span>
          <strong>{kind === 'spacing' ? `연속 공백 ${excerpt.length}칸` : `“${excerpt.length > 65 ? `${excerpt.slice(0, 65)}…` : excerpt}”`}</strong>
          <span>{REVIEW_RULES[kind].advice}</span>
        </button>
        {draftMode && (kind === 'spacing' || kind === 'repeat') && <button type="button" className="link-btn review-item-action" onClick={() => onFix(item)}>{kind === 'spacing' ? '공백 한 칸으로' : '반복 문장 삭제'}</button>}
        {REVIEW_RULES[kind].group === 'evidence' && <button type="button" className="link-btn review-item-action" onClick={onEvidence}>관찰 근거 정리 <ArrowRightIcon size={14} /></button>}
      </li>;
    })}</ol> : <p className="helper-empty">{!hasText ? '문장을 입력하면 점검할 표현이 여기에 나타납니다.' : flags.length ? '이 유형에서 점검할 표현이 없습니다.' : '자동 점검에 걸린 표현이 없습니다. 최종 확인에서 실제 관찰 내용과 맞는지 살펴보세요.'}</p>}
    {visible.length > FINDING_LIMIT && <p className="helper-empty">{FINDING_LIMIT}건을 먼저 표시합니다. 표시된 표현을 다듬으면 다음 항목을 볼 수 있습니다.</p>}
  </div>;
}

export default function RecordReview() {
  usePageTitle('생활기록부 검토');
  const [section, setSection] = useState('subject');
  const [original, setOriginal] = useState('');
  const [draft, setDraft] = useState('');
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState('source');
  const [compareSource, setCompareSource] = useState(false);
  const [side, setSide] = useState('findings');
  const [group, setGroup] = useState('all');
  const [capacity, setCapacity] = useState('');
  const [evidence, setEvidence] = useState(EMPTY_EVIDENCE);
  const [checked, setChecked] = useState([]);
  const [notice, setNotice] = useState('');
  const [undo, setUndo] = useState(null);
  const [active, setActive] = useState(null);
  const [selection, setSelection] = useState(null);
  const editor = useRef(null);
  const evidenceInput = useRef(null);
  const sourceStats = useMemo(() => reviewText(original), [original]);
  const draftStats = useMemo(() => reviewText(draft), [draft]);
  const guide = RECORD_SECTIONS[section];
  const limit = Number(capacity) > 0 ? Math.floor(Number(capacity)) : 0;
  const editingSource = mode === 'source';
  const checkingSource = editingSource || (mode === 'compare' && compareSource);
  const working = editingSource ? original : draft;
  const stats = editingSource ? sourceStats : draftStats;
  const checkedText = checkingSource ? original : draft;
  const checkedStats = checkingSource ? sourceStats : draftStats;
  const composed = assembleEvidence(evidence);

  useLayoutEffect(() => {
    if (!selection || !editor.current) return;
    editor.current.focus();
    if (selection.start !== undefined) editor.current.setSelectionRange(selection.start, selection.end);
  }, [selection, mode]);

  function editDraft(text, reversible = false) {
    setUndo(reversible ? draft : null);
    setDraft(text);
    setChecked([]);
    setActive(null);
    setSelection(null);
    setNotice('');
  }

  function showMode(next) {
    setMode(next);
    setActive(null);
    setSelection(null);
  }

  function begin() {
    if (!original.trim()) return;
    if (!started) editDraft(original);
    setStarted(true);
    showMode('draft');
    setSide('findings');
    setGroup('all');
    setSelection({});
  }

  function useSample() {
    if ((original || draft) && !window.confirm('지금 쓴 내용 대신 예시를 불러올까요?')) return;
    setSection('subject');
    setOriginal(RECORD_SAMPLE.original);
    editDraft(RECORD_SAMPLE.revised);
    setEvidence(RECORD_SAMPLE.evidence);
    setStarted(true);
    showMode('compare');
    setCompareSource(true);
    setSide('findings');
    setGroup('all');
  }

  function newReview() {
    if (!window.confirm('현재 원문과 수정안을 비우고 새 검토를 시작할까요?')) return;
    setOriginal('');
    editDraft('');
    setEvidence(EMPTY_EVIDENCE);
    setStarted(false);
    showMode('source');
    setSide('findings');
    setGroup('all');
    setSelection({});
  }

  function jump(item) {
    if (mode === 'compare') setMode(checkingSource ? 'source' : 'draft');
    setActive(item);
    setSelection({ start: item.start, end: item.end });
  }

  function fix(item) {
    const next = applyTextFix(draft, item);
    if (next === draft) return;
    editDraft(next, true);
    setMode('draft');
    setNotice(item.kind === 'repeat' ? '반복 문장을 수정안에서 지웠습니다.' : '연속 공백을 한 칸으로 정리했습니다.');
  }

  function addEvidence() {
    const next = [draft.trimEnd(), composed].filter(Boolean).join('\n');
    if (!composed || next.length > MAX_TEXT) return;
    editDraft(next, true);
    setStarted(true);
    setMode('draft');
    setSelection({ start: next.length - composed.length, end: next.length });
    setNotice('작성한 관찰 근거를 수정안 끝에 붙였습니다.');
  }

  async function copyDraft() {
    const copied = await copyText(draft);
    setNotice(copied ? '수정안을 복사했습니다.' : '선택된 수정안을 직접 복사해 주세요.');
    if (!copied) { setMode('draft'); setSelection({ start: 0, end: draft.length }); }
  }

  return <div className="helper-workspace record-theme">
    <div className="container helper-workspace__body">
      <Link className="helper-back" to="/kit#shared-helpers"><ChevronLeftIcon /> 수업 도우미</Link>
      <header className="helper-workspace__head">
        <div><h1>생활기록부 검토</h1><p>문장에서 확인할 표현을 찾고, 직접 관찰한 근거를 보태 수정안을 완성하세요.</p></div>
        <div className="helper-actions"><button type="button" className="btn btn--line" onClick={useSample}>예시로 체험</button>
          {(original || started || Object.values(evidence).some(Boolean)) && <button type="button" className="btn btn--line" onClick={newReview}>새 검토</button>}
          <button type="button" className="btn btn--dark" disabled={!draft.trim()} onClick={copyDraft}>수정안 복사</button></div>
      </header>

      <div className="record-controls">
        <label className="field">기록 영역<select value={section} onChange={(event) => { setSection(event.target.value); setChecked([]); }}>
          {Object.entries(RECORD_SECTIONS).map(([key, item]) => <option key={key} value={key}>{item.title}</option>)}
        </select></label>
        <label className="field">목표 분량 <span className="field__hint">UTF-8 바이트 · 선택</span><input type="number" min={1} max={36000} step={1} inputMode="numeric" value={capacity}
          placeholder="예: 1500" onChange={(event) => setCapacity(event.target.value)} /></label>
        <div className="record-controls__summary"><span>원문 → 수정안</span><strong>{sourceStats.flags.length} → {started ? draftStats.flags.length : '–'} <small>점검 항목</small></strong></div>
        <div className="record-controls__summary"><span>수정안 분량</span><strong>{started ? draftStats.bytes.toLocaleString() : '–'} <small>바이트</small></strong>
          {started && limit > 0 && <span className={draftStats.bytes > limit ? 'status--error' : undefined}>{Math.abs(limit - draftStats.bytes).toLocaleString()}바이트 {draftStats.bytes > limit ? '초과' : '남음'}</span>}
        </div>
      </div>
      {notice && <p className="helper-message" role="status">{notice}</p>}

      <div className="record-workbench">
        <section className="helper-panel record-workbench__editor" aria-label="문장 편집기">
          <header className="record-editor__top"><div className="helper-segment" role="group" aria-label="편집 화면">{MODES.map(([key, label]) => (
            <button type="button" key={key} aria-pressed={mode === key} disabled={key !== 'source' && !started} onClick={() => showMode(key)}>{label}</button>
          ))}</div>
            {undo !== null && <button type="button" className="link-btn" onClick={() => { editDraft(undo); setNotice('마지막 수정을 되돌렸습니다.'); }}>마지막 수정 되돌리기</button>}
          </header>
          {mode === 'compare' ? <Comparison before={original} after={draft} /> : <>
            <label className="sr-only" htmlFor={`review-${mode}`}>{editingSource ? '원문' : '수정안'}</label>
            <textarea id={`review-${mode}`} ref={editor} value={working} maxLength={MAX_TEXT} spellCheck={false}
              placeholder={editingSource ? '학생을 알아볼 수 있는 정보를 지운 뒤 검토할 문장을 붙여넣으세요.' : '점검 항목을 참고해 실제 관찰한 내용으로 문장을 고치세요.'}
              onChange={(event) => {
                if (editingSource) { setOriginal(event.target.value); setActive(null); setSelection(null); }
                else editDraft(event.target.value);
              }} />
            <ByteMeter stats={stats} limit={limit} />
          </>}
          <footer className="record-editor__bottom">
            <span>{mode === 'compare' ? '바뀐 문장을 두 칸에 표시합니다.' : '입력 내용은 이 화면에서만 처리됩니다.'}</span>
            {editingSource ? <button type="button" className="btn btn--dark" disabled={!original.trim()} onClick={begin}>{started ? '수정안으로 돌아가기' : '수정 시작'} <ArrowRightIcon size={17} /></button>
              : <button type="button" className="btn btn--line btn--sm" onClick={() => {
                if (mode === 'compare') { showMode('draft'); return; }
                if (original.trim() && window.confirm('현재 수정안을 원문으로 바꿀까요?')) editDraft(original, true);
              }} disabled={mode !== 'compare' && (!original.trim() || draft === original)}>{mode === 'compare' ? '수정안 편집' : '원문으로 다시 시작'}</button>}
          </footer>
        </section>

        <aside className="helper-panel record-workbench__side" aria-label="검토 도구">
          <div className="helper-segment review-side__tabs" role="group" aria-label="검토 도구 선택">{SIDE_TABS.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={side === key} onClick={() => setSide(key)}>{label}{key === 'findings' && ` ${checkedStats.flags.length}`}</button>
          ))}</div>
          {side === 'findings' && <>
            {mode === 'compare' && <label className="field review-target">점검할 문장<select value={compareSource ? 'source' : 'draft'} onChange={(event) => {
              setCompareSource(event.target.value === 'source'); setGroup('all'); setActive(null); setSelection(null);
            }}><option value="source">원문</option><option value="draft">수정안</option></select></label>}
            <Findings flags={checkedStats.flags} hasText={checkedText.trim()} group={group} setGroup={setGroup} active={active}
              draftMode={!checkingSource} onJump={jump} onFix={fix} onEvidence={() => { setSide('evidence'); requestAnimationFrame(() => evidenceInput.current?.focus()); }} />
          </>}
          {side === 'evidence' && <div className="review-side__body helper-stack">
            <p className="helper-empty">실제로 확인한 내용만 적으세요. 적은 내용을 연결해 수정안에 붙일 수 있습니다.</p>
            <label className="field">활동이나 상황<input ref={evidenceInput} value={evidence.context} maxLength={300} placeholder={guide.context} onChange={(event) => setEvidence({ ...evidence, context: event.target.value })} /></label>
            <label className="field">관찰한 학생 행동<textarea value={evidence.action} maxLength={600} rows={3} placeholder="예: 측정값을 표로 정리하고 값이 달라진 회차를 표시함" onChange={(event) => setEvidence({ ...evidence, action: event.target.value })} /></label>
            <label className="field">확인한 결과나 변화 <small>선택</small><textarea value={evidence.result} maxLength={600} rows={3} placeholder="예: 모둠과 조건을 비교하고 다음 실험의 개선점을 제안함" onChange={(event) => setEvidence({ ...evidence, result: event.target.value })} /></label>
            {composed && <p className="review-evidence-preview">{composed}</p>}
            <button type="button" className="btn btn--dark btn--sm" disabled={!composed || draft.length + composed.length + 1 > MAX_TEXT} onClick={addEvidence}>관찰 근거를 수정안에 붙이기</button>
          </div>}
          {side === 'check' && <section className="review-side__body helper-stack record-checklist" aria-labelledby="record-check-title">
            <div className="helper-panel__head"><h2 id="record-check-title">{guide.title}</h2><small>{checked.length}/{guide.checklist.length}</small></div>
            {guide.checklist.map((item) => <label className="check" key={item}>
              <input type="checkbox" disabled={!draft.trim()} checked={checked.includes(item)} onChange={(event) => setChecked(event.target.checked ? [...checked, item] : checked.filter((value) => value !== item))} />{item}
            </label>)}
            <p className="helper-empty">규칙 점검 뒤 실제 관찰 내용과 기재 가능 여부를 직접 확인하세요. 수정안을 다시 쓰면 확인 목록이 초기화됩니다.</p>
          </section>}
        </aside>
      </div>
    </div>
  </div>;
}
