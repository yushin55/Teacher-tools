import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, ChevronLeftIcon, SearchIcon } from '../components/Icons';
import { usePageTitle } from '../hooks/usePageTitle';
import { CHANNELS, cleanEntry, dateOffset, entryStatus, JOURNAL_KEY, journalText, journalView, localDate, MAX_ENTRIES, mergeJournal, newEntry, readJournal, studentHistory, TOPICS } from './counseling';
import './helpers.css';

const STATUS = { none: '일정 없음', overdue: '기한 지남', due: '오늘 확인', upcoming: '예정', done: '완료' };
const NOTE_FIELDS = [
  ['observation', '상담 계기와 관찰', '예: 이번 주 모둠 활동 두 번에서 의견을 발표하지 않음.'],
  ['perspective', '학생이 말한 내용', '예: 바로 발표하라는 말을 들으면 무슨 말부터 해야 할지 모르겠다고 이야기함.'],
];
const ACTION_FIELDS = [
  ['plan', '교사가 지원할 일', '예: 활동 전 발표할 순서와 준비 시간을 알려 준다.'],
  ['studentAction', '학생과 합의한 실천', '예: 기록지에 쓴 의견 중 한 가지를 모둠 친구에게 먼저 설명한다.'],
];
const FILTERS = [['all', '전체'], ['attention', '확인 필요'], ['upcoming', '예정'], ['done', '완료']];

function noteLabel(entry, key, label) {
  return key === 'plan' && !entry.channel && !entry.studentAction ? '함께 정한 다음 행동' : label;
}

function initialJournal() {
  try {
    const stored = localStorage.getItem(JOURNAL_KEY);
    if (stored !== null) return { entries: readJournal(stored), keep: true, error: '' };
    return { entries: [], keep: false, error: '' };
  } catch {
    return { entries: [], keep: false, error: '브라우저에 보관한 기록을 불러오지 못했습니다. 이전에 받은 백업이 있다면 불러올 수 있습니다.' };
  }
}

function PrintEntries({ entries }) {
  if (!entries.length) return null;
  return <div className="journal-print">{entries.map((entry) => <article key={entry.id}>
    <h1>학생 상담일지</h1><p>{entry.student} · {entry.date} · {entry.topic}{entry.channel && ` · ${entry.channel}`}</p>
    {[...NOTE_FIELDS, ...ACTION_FIELDS].map(([key, title]) => entry[key] && <section key={key}><h2>{noteLabel(entry, key, title)}</h2><p>{entry[key]}</p></section>)}
    {entry.followUp && <section><h2>후속 확인</h2><p>예정일 {entry.followUp} · {STATUS[entryStatus(entry)]}</p>
      {entry.reviewedOn && <p>확인일 {entry.reviewedOn}</p>}{entry.outcome && <p>{entry.outcome}</p>}
    </section>}
  </article>)}</div>;
}

function Status({ entry, today }) {
  const status = entryStatus(entry, today);
  return <span className={`journal-state journal-state--${status}`}>{STATUS[status]}</span>;
}

function History({ entries, current, onSelect }) {
  return <ol className="journal-history">{entries.map((entry) => <li key={entry.id}>
    <button type="button" className="journal-history__entry" aria-current={entry.id === current ? 'true' : undefined} onClick={() => onSelect?.(entry)} disabled={!onSelect}>
      <time dateTime={entry.date}>{entry.date}</time><strong>{entry.topic}</strong><span>{entry.observation}</span>
    </button>
  </li>)}</ol>;
}

function FollowUpDialog({ entry, today, onSave, onClose }) {
  const dialog = useRef(null);
  const [date, setDate] = useState(() => entry.reviewedOn || today);
  const [outcome, setOutcome] = useState(() => entry.outcome || '');
  const [saveError, setSaveError] = useState(false);
  useEffect(() => { dialog.current.showModal(); }, []);
  return <dialog ref={dialog} className="helper-dialog" onClose={onClose} aria-labelledby="followup-title">
    <form className="helper-stack" onSubmit={(event) => {
      event.preventDefault();
      if (outcome.trim() && onSave(date, outcome.trim())) dialog.current.close();
      else setSaveError(true);
    }}>
      <div><h2 id="followup-title">후속 확인 결과</h2><p>{entry.student} · {entry.topic} · 예정 {entry.followUp}</p></div>
      {(entry.plan || entry.studentAction) && <div className="journal-context">
        {entry.plan && <p><b>교사</b> {entry.plan}</p>}{entry.studentAction && <p><b>학생</b> {entry.studentAction}</p>}
      </div>}
      <label className="field">확인한 날짜<input type="date" required min={entry.date} max={today} value={date} onChange={(event) => setDate(event.target.value)} /></label>
      <label className="field">확인한 변화와 남은 과제<textarea rows={5} required maxLength={2000} value={outcome} onChange={(event) => setOutcome(event.target.value)} placeholder="예: 의견을 한 번 설명했고, 다음에는 발표 순서를 직접 정해 보기로 함." /></label>
      {saveError && <p role="alert" className="status--error">결과를 저장하지 못했습니다. 내용을 복사한 뒤 상담 기록을 다시 열어 주세요.</p>}
      <div className="helper-actions helper-actions--end"><button type="button" className="btn btn--line" onClick={() => dialog.current.close()}>취소</button><button type="submit" className="btn btn--dark" disabled={!outcome.trim()}>결과 저장</button></div>
    </form>
  </dialog>;
}

export default function CounselingJournal() {
  usePageTitle('학생 상담일지');
  const [journal, setJournal] = useState(initialJournal);
  const [draft, setDraft] = useState(null);
  const [selected, setSelected] = useState('');
  const [showExample, setShowExample] = useState(false);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [followUpRecord, setFollowUpRecord] = useState(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [topic, setTopic] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [printed, setPrinted] = useState([]);
  const heading = useRef(null);
  const draftStart = useRef('');
  const fileInput = useRef(null);
  const restoreLatest = useRef(null);
  const { entries, keep } = journal;
  const today = localDate();
  const dirty = draft !== null && JSON.stringify(draft) !== draftStart.current;
  const { counts, matches } = journalView(entries, today, filter, query, topic);
  const active = matches.find(({ entry }) => entry.id === selected)?.entry ?? matches[0]?.entry;
  const example = {
    ...newEntry(), id: 'example', student: 'S-07', date: dateOffset(today, -4), followUp: today, topic: '학교 적응',
    observation: '두 차례 모둠 활동에서 기록은 했지만 발표에 참여하지 않았다.',
    perspective: '발표할 말을 생각할 시간이 더 필요하다고 이야기했다.',
    plan: '활동 전에 발표 순서를 알리고 2분 동안 메모할 시간을 준다.',
    studentAction: '기록한 의견 중 하나를 모둠원에게 먼저 설명한다.',
  };
  const current = showExample ? example : active;
  const history = current && !showExample ? studentHistory(entries, current.student) : [];

  useEffect(() => {
    function sync(event) {
      if (event.key !== JOURNAL_KEY) return;
      try {
        if (event.newValue === null) setJournal((current) => ({ ...current, keep: false }));
        else setJournal({ entries: readJournal(event.newValue), keep: true, error: '' });
      } catch {
        setError('다른 탭에서 바뀐 기록을 불러오지 못했습니다.');
      }
    }
    if (!keep) return undefined;
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [keep]);

  useEffect(() => {
    if (!printed.length) return undefined;
    const reset = () => setPrinted([]);
    window.addEventListener('afterprint', reset);
    return () => window.removeEventListener('afterprint', reset);
  }, [printed]);

  useEffect(() => {
    if (!dirty && (keep || !entries.length)) return undefined;
    function warn(event) { event.preventDefault(); event.returnValue = ''; }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, entries.length, keep]);

  function savedEntries() {
    if (!keep) return entries;
    const stored = localStorage.getItem(JOURNAL_KEY);
    if (stored === null) throw new Error('다른 탭에서 브라우저 보관을 껐습니다. 기록을 백업한 뒤 다시 열어 주세요.');
    return readJournal(stored);
  }

  function commit(next, message) {
    if (next.length > MAX_ENTRIES) throw new Error(`상담일지는 ${MAX_ENTRIES}건까지 보관할 수 있습니다. 백업하고 사용하지 않는 기록을 정리해 주세요.`);
    if (keep) localStorage.setItem(JOURNAL_KEY, journalText(next));
    setJournal({ entries: next, keep, error: '' });
    setError('');
    setNotice(message);
  }

  function change(mutator, message) {
    try {
      commit(mutator(savedEntries()), message);
      return true;
    } catch (err) {
      setError(err.name === 'QuotaExceededError' ? '브라우저 저장 공간이 부족합니다. 먼저 백업해 주세요.' : err.message);
      return false;
    }
  }

  function toggleStorage() {
    try {
      if (keep) {
        if (!window.confirm('이 브라우저의 보관본을 지울까요? 현재 화면의 기록은 백업할 수 있습니다.')) return;
        const latest = savedEntries();
        localStorage.removeItem(JOURNAL_KEY);
        setJournal({ entries: latest, keep: false, error: '' });
        setNotice('브라우저 보관을 껐습니다. 화면을 닫기 전에 필요한 기록을 백업하세요.');
      } else {
        const stored = localStorage.getItem(JOURNAL_KEY);
        const next = stored === null ? entries : mergeJournal(readJournal(stored), entries);
        if (next.length > MAX_ENTRIES) throw new Error('보관할 기록이 너무 많습니다. 먼저 백업하고 기록을 정리해 주세요.');
        localStorage.setItem(JOURNAL_KEY, journalText(next));
        setJournal({ entries: next, keep: true, error: '' });
        setNotice('이 브라우저에 보관합니다. 이후에 저장하는 기록도 여기에 남습니다.');
      }
      setError('');
    } catch (err) {
      setError(`브라우저 보관을 변경하지 못했습니다. ${err.message}`);
    }
  }

  function showDetail() {
    setMobileDetail(true);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function canLeaveDraft() {
    return !dirty || window.confirm('저장하지 않은 수정 내용이 있습니다. 다른 기록을 열까요?');
  }

  function openEditor(entry, isEdit = false) {
    if (!canLeaveDraft()) return;
    const next = isEdit ? { ...newEntry(entry), ...entry } : newEntry(entry);
    draftStart.current = JSON.stringify(next);
    setDraft(next);
    setShowExample(false);
    setError('');
    showDetail();
  }

  function select(entry) {
    if (!canLeaveDraft()) return;
    if (!matches.some((item) => item.entry.id === entry.id)) { setFilter('all'); setQuery(''); setTopic(''); }
    setDraft(null);
    setShowExample(false);
    setSelected(entry.id);
    showDetail();
  }

  function save(event) {
    event.preventDefault();
    const id = draft.id || globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const didSave = change((current) => {
      const entry = cleanEntry({ ...draft, student: draft.student.trim() });
      if (draft.id && current.find((item) => item.id === draft.id)?.updated !== draft.updated) {
        throw new Error('기록이 다른 탭에서 바뀌었습니다. 내용을 복사한 뒤 목록에서 다시 열어 주세요.');
      }
      const next = { ...entry, id, updated: Date.now() };
      return [next, ...current.filter((item) => item.id !== next.id)];
    }, '상담 기록을 저장했습니다.');
    if (didSave) { setDraft(null); setSelected(id); setQuery(''); setFilter('all'); setTopic(''); showDetail(); }
  }

  function updateFollowUp(entry, values, message) {
    return change((saved) => {
      const latest = saved.find((item) => item.id === entry.id);
      if (latest?.updated !== entry.updated) throw new Error('기록이 바뀌었습니다. 다시 연 뒤 수정해 주세요.');
      return saved.map((item) => item.id === entry.id ? { ...cleanEntry({ ...item, ...values }), id: item.id, updated: Date.now() } : item);
    }, message);
  }

  function print(notes) {
    flushSync(() => setPrinted(notes));
    window.print();
  }

  function backup() {
    try {
      const url = URL.createObjectURL(new Blob([journalText(savedEntries())], { type: 'application/json' }));
      const link = Object.assign(document.createElement('a'), { href: url, download: `상담일지-${today}.json` });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setError('');
      setNotice('백업을 내려받았습니다. 파일에 상담 내용이 들어 있습니다.');
    } catch (err) {
      setError(err.message);
    }
  }

  restoreLatest.current = (imported) => {
    const current = savedEntries();
    const next = mergeJournal(current, imported);
    commit(next, `${next.length - current.length}건을 추가했습니다. 같은 기록 ${current.length + imported.length - next.length}건을 건너뛰었습니다.`);
  };

  async function restore(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 8_000_000) throw new Error('8MB 이하의 백업 파일을 선택해 주세요.');
      restoreLatest.current(readJournal(await file.text()));
    } catch (err) {
      setError(err instanceof SyntaxError ? '상담일지 JSON 백업 파일을 읽을 수 없습니다.' : err.message);
    }
  }

  const field = (key) => ({ value: draft[key], onChange: (event) => setDraft({ ...draft, [key]: event.target.value }) });
  const recent = draft?.student ? studentHistory(entries, draft.student).find((entry) => entry.id !== draft.id) : null;

  return (
    <div className="helper-workspace journal-workspace journal-theme">
      <div className="container helper-workspace__body">
        <Link className="helper-back" to="/kit#shared-helpers" onClick={(event) => {
          if (!canLeaveDraft() || (!keep && entries.length > 0 && !window.confirm('현재 화면에만 있는 상담 기록이 있습니다. 백업 없이 화면을 나갈까요?'))) event.preventDefault();
        }}><ChevronLeftIcon /> 수업 도우미</Link>
        <header className="helper-workspace__head">
          <div><h1>학생 상담일지</h1><p>학생별 상담 이력을 모으고, 약속한 변화가 있었는지 다음 상담에서 확인하세요.</p></div>
          <div className="helper-actions">
            <details className="helper-utilities"><summary>{keep ? '브라우저에 보관 중' : '임시 작업 · 보관'}</summary><div>
              <p>학생 이름 대신 코드를 사용하세요. {keep ? '같은 브라우저의 이용자도 기록을 열 수 있습니다.' : '화면을 닫기 전에 필요한 기록을 백업하세요.'}</p>
              <input ref={fileInput} type="file" accept=".json,application/json" onChange={restore} hidden />
              <button type="button" onClick={toggleStorage}>{keep ? '브라우저 보관 끄기' : '이 브라우저에 보관'}</button>
              <button type="button" onClick={() => fileInput.current.click()}>백업 불러오기</button>
              <button type="button" disabled={!entries.length} onClick={backup}>백업 다운로드</button>
            </div></details>
            <button type="button" className="btn btn--dark" onClick={() => openEditor()}>＋ 새 상담 기록</button>
          </div>
        </header>
        <div className="journal-summary" aria-label="후속 확인 현황">{[
          ['all', entries.length, '전체 상담', `${new Set(entries.map(({ student }) => student)).size}명의 학생`],
          ['attention', counts.due + counts.overdue, '확인 필요', `오늘 ${counts.due}건 · 기한 지남 ${counts.overdue}건`],
          ['upcoming', counts.upcoming, '후속 예정', '앞으로 확인할 약속'],
          ['done', counts.done, '후속 완료', '확인을 마친 약속'],
        ].map(([key, count, label, hint]) => <button type="button" key={key} aria-pressed={filter === key} onClick={() => {
          setFilter(key); setTopic(''); setQuery(''); setMobileDetail(false);
        }}><span>{label}</span><strong>{count}<small>건</small></strong><span>{hint}</span></button>)}</div>
        {(error || journal.error) && <p className="helper-message status--error" role="alert">{error || journal.error}</p>}
        {!error && notice && <p className="helper-message" role="status">{notice}</p>}
        <div className={`journal-layout${mobileDetail ? ' journal-layout--detail' : ''}${!entries.length && !draft && !showExample ? ' journal-layout--empty' : ''}`}>
          <section className="helper-panel journal-list" aria-labelledby="journal-list-title">
            <div className="helper-panel__head"><h2 id="journal-list-title">상담 기록</h2><small>{matches.length}건</small></div>
            {draft && <button type="button" className="btn btn--line btn--sm journal-mobile-resume" onClick={showDetail}>작성 중인 기록 열기</button>}
            <label className="helper-search"><SearchIcon size={17} /><span className="sr-only">상담 기록 검색</span><input type="search" placeholder="학생 코드나 상담 내용 검색" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <div className="journal-list__filters">
              <label className="field"><span className="sr-only">후속 상태</span><select value={filter} onChange={(event) => setFilter(event.target.value)}>{FILTERS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
              <label className="field"><span className="sr-only">상담 주제 필터</span><select value={topic} onChange={(event) => setTopic(event.target.value)}><option value="">모든 주제</option>{TOPICS.map((item) => <option key={item}>{item}</option>)}</select></label>
            </div>
            {matches.length ? <ul className="journal-entries">{matches.map(({ entry }) => <li key={entry.id}>
              <button type="button" aria-current={!showExample && active?.id === entry.id ? 'true' : undefined} onClick={() => select(entry)}>
                <span className="journal-entries__top"><strong>{entry.student}</strong><Status entry={entry} today={today} /></span>
                <span>{entry.topic} · <time dateTime={entry.date}>{entry.date}</time></span>
                <small>{entry.observation}</small>
                {entry.followUp && !entry.done && <small>후속 {entry.followUp}</small>}
              </button>
            </li>)}</ul> : <p className="helper-empty">{entries.length ? '조건에 맞는 상담 기록이 없습니다.' : '저장한 상담이 여기에 표시됩니다.'}</p>}
          </section>
          <section className="helper-panel journal-detail" aria-label="상담 내용">
            {mobileDetail && <button type="button" className="journal-mobile-back link-btn" onClick={() => setMobileDetail(false)}>← 기록 목록</button>}
            {draft ? <>
              <div className="helper-panel__head"><h2 ref={heading} tabIndex={-1}>{draft.id ? '상담 기록 수정' : '새 상담 기록'}</h2><small>학생 이름 대신 코드 사용</small></div>
              <form className="helper-stack journal-form" onSubmit={save}>
                <div className="journal-form__meta">
                  <label className="field">학생 코드<input required maxLength={24} pattern={'[A-Za-z0-9_\\-]+'} list="journal-students" placeholder="S-07" autoComplete="off" {...field('student')} /></label>
                  <datalist id="journal-students">{[...new Set(entries.map(({ student }) => student))].sort().map((code) => <option key={code} value={code} />)}</datalist>
                  <label className="field">상담일<input type="date" required {...field('date')} /></label>
                  <label className="field">주제<select {...field('topic')}>{TOPICS.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="field">방식<select value={draft.channel || ''} onChange={field('channel').onChange}><option value="">미기록</option>{CHANNELS.map((item) => <option key={item}>{item}</option>)}</select></label>
                </div>
                {recent && <div className="journal-context"><b>지난 상담 · {recent.date}</b><p>{recent.outcome || recent.plan || recent.observation}</p></div>}
                <fieldset className="journal-form__section"><legend>상담 내용</legend><div className="helper-pair">{NOTE_FIELDS.map(([key, label, placeholder]) => (
                  <label className="field" key={key}>{label}<textarea required={key === 'observation'} rows={4} maxLength={2000} placeholder={placeholder} {...field(key)} /></label>
                ))}</div></fieldset>
                <fieldset className="journal-form__section"><legend>실천 약속</legend><div className="helper-pair">{ACTION_FIELDS.map(([key, label, placeholder]) => (
                  <label className="field" key={key}>{label}<textarea rows={3} maxLength={2000} placeholder={placeholder} value={draft[key] || ''} onChange={field(key).onChange} /></label>
                ))}</div>
                  <div className="journal-date"><label className="field">후속 확인일<input type="date" min={draft.date} {...field('followUp')} /></label>
                    <div className="helper-actions">{[3, 7, 14].map((days) => <button key={days} className="btn btn--line btn--sm" type="button" onClick={() => setDraft({ ...draft, followUp: dateOffset(draft.date, days) })}>+{days}일</button>)}</div></div>
                </fieldset>
                <footer className="helper-actions helper-actions--end"><button type="button" className="btn btn--line" onClick={() => { if (canLeaveDraft()) setDraft(null); }}>취소</button><button type="submit" className="btn btn--dark">상담 기록 저장</button></footer>
              </form>
            </> : current ? <>
              <header className="journal-detail__heading"><div><p>{showExample ? '예시 상담 기록' : `${current.date}${current.channel ? ` · ${current.channel}` : ''}`}</p><h2 ref={heading} tabIndex={-1}>{current.student} <span>{current.topic}</span></h2></div>
                <div className="helper-actions">{showExample ? <button type="button" className="link-btn" onClick={() => setShowExample(false)}>예시 닫기</button> : <><button type="button" className="btn btn--line btn--sm" onClick={() => print([current])}>인쇄</button><button type="button" className="btn btn--line btn--sm" onClick={() => openEditor(current, true)}>수정</button></>}</div></header>
              <div className="journal-follow"><div><small>후속 확인</small><strong>{current.followUp || '일정이 잡히지 않았습니다.'}</strong><Status entry={current} today={today} /></div>
                {!showExample && (current.followUp ? <button type="button" className="btn btn--line btn--sm" onClick={() => setFollowUpRecord(current)}>{current.done ? '결과 수정' : '확인 결과 기록'}</button> : <button type="button" className="btn btn--line btn--sm" onClick={() => openEditor(current, true)}>일정 잡기</button>)}
              </div>
              {current.done && <div className="journal-context"><b>확인 결과 {current.reviewedOn || ''}</b><p>{current.outcome || '완료로 표시된 기록입니다.'}</p>
                {!showExample && <button type="button" className="link-btn" onClick={() => {
                  if (window.confirm('완료를 취소하고 기록한 확인 결과를 지울까요?')) updateFollowUp(current, { done: false, outcome: '', reviewedOn: '' }, '후속 확인을 다시 열었습니다.');
                }}>완료 취소</button>}</div>}
              <dl className="journal-note">{[...NOTE_FIELDS, ...ACTION_FIELDS].map(([key, label]) => current[key] && <div key={key}><dt>{noteLabel(current, key, label)}</dt><dd>{current[key]}</dd></div>)}</dl>
              {history.length > 0 && <div className="journal-timeline"><div className="helper-panel__head"><h3>이 학생의 상담 이력 <small>{history.length}건</small></h3><button type="button" className="link-btn" onClick={() => print(history)}>이력 인쇄</button></div><History entries={history} current={current.id} onSelect={select} /></div>}
              {!showExample && <footer className="helper-actions journal-detail__footer">
                <button type="button" className="btn btn--dark btn--sm" onClick={() => openEditor(current)}>이 학생의 다음 기록 작성 <ArrowRightIcon size={16} /></button>
                <button type="button" className="link-btn" onClick={() => {
                  if (window.confirm(`${current.student}의 ${current.date} 상담 기록을 삭제할까요?`)) change((saved) => saved.filter((entry) => entry.id !== current.id), '상담 기록을 삭제했습니다.');
                }}>기록 삭제</button>
              </footer>}
            </> : <div className="journal-empty"><span className="journal-empty__mark" aria-hidden="true">▤</span><h2 ref={heading} tabIndex={-1}>{entries.length ? '선택할 기록이 없습니다' : '첫 상담을 기록해 보세요'}</h2>
              <p>{entries.length ? '상담 주제나 상태를 바꾸면 다른 상담을 볼 수 있습니다.' : '상담 계기, 학생의 말, 실천 약속을 구분해서 적으면 다음에 확인할 일이 분명해집니다.'}</p>
              <div className="helper-actions"><button type="button" className="btn btn--dark" onClick={() => openEditor()}>새 상담 기록</button><button type="button" className="btn btn--line" onClick={() => { setShowExample(true); showDetail(); }}>작성 예시 보기</button></div>
            </div>}
          </section>
        </div>
      </div>
      <PrintEntries entries={printed} />
      {followUpRecord && <FollowUpDialog entry={followUpRecord} today={today} onClose={() => setFollowUpRecord(null)} onSave={(reviewedOn, outcome) => updateFollowUp(followUpRecord, { done: true, reviewedOn, outcome }, '후속 확인 결과를 저장했습니다.')} />}
    </div>
  );
}
