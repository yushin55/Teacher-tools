import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AssessMarks, canAssess, CriteriaTable } from '../components/Assessment';
import { usePageTitle } from '../hooks/usePageTitle';
import { useTool } from '../hooks/useTool';
import { api } from '../lib/api';
import {
  adviceBatches, byteLength, csvOf, draftOf, evidenceOf, LEVEL_KEYS, newRow, newSheet, openAdvice, readSheets, RECORD_LIMIT,
  removeSheet, saveSheet, scoreOf, traceOf, withAdvice, writingOf,
} from '../lib/assess';
import { copyText } from '../utils/clipboard';

const LEVEL_NAMES = Object.fromEntries(LEVEL_KEYS);

// 학생 평가표: 게임이 끝난 뒤 학생마다 수준과 관찰 메모를 적어 수행평가 점수와 생활기록부 초안을 만듭니다.
export default function AssessPage() {
  const { id } = useParams();
  const { data: tool, loading, error } = useTool(id);
  if (loading) return <div className="container page"><div className="empty">불러오는 중입니다</div></div>;
  if (error || !tool) return <div className="container page"><div className="empty">{error?.message || '자료를 찾을 수 없습니다.'}</div></div>;
  if (!canAssess(tool)) {
    return (
      <div className="container page"><div className="empty">
        <strong>평가요소가 없는 자료입니다</strong>
        <Link to={`/tools/${id}`} className="btn btn--line btn--sm">소개로 돌아가기</Link>
      </div></div>
    );
  }
  return <Sheets key={id} tool={tool} />;
}

function Sheets({ tool }) {
  const [params, setParams] = useSearchParams();
  const [sheets, setSheets] = useState(() => {
    const mine = readSheets().filter((s) => s.toolId === tool.id);
    return mine.length ? mine : [newSheet(tool.id)];
  });
  const [status, setStatus] = useState('');
  const [names, setNames] = useState('');
  const [team, setTeam] = useState('');
  const sheet = sheets.find((s) => s.id === params.get('sheet')) || sheets[0];
  const { assessment } = tool;
  // 글을 쓰는 게임은 학생의 글을 AI 로 보내지 않으므로 추천도 받지 않습니다. 선생님이 글을 직접 읽고 정합니다.
  const written = sheet.rows.some((r) => writingOf(sheet, r).length) || sheet.results.some((r) => r.rounds?.some((x) => x?.writing));
  const noted = sheet.results.some((r) => r.exit); // 게임 뒤에 쓴 정리 글. 이 글은 추천에 쓰지 않습니다
  const batches = written ? [] : adviceBatches(tool, sheet);
  const canAdvise = batches.length > 0;
  const [aiReady, setAiReady] = useState(null); // null: 확인 중이거나 확인하지 못함
  const [advising, setAdvising] = useState(false);
  const [adviceNote, setAdviceNote] = useState('');
  // AI 를 기다리는 동안 선생님이 고친 내용을 덮어쓰지 않도록 늘 최신 표에 추천을 더합니다.
  const latest = useRef(sheets);
  useEffect(() => { latest.current = sheets; }, [sheets]);
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => { here.current = false; };
  }, []);
  useEffect(() => {
    if (canAdvise) api.aiReady().then(setAiReady, () => {});
  }, [canAdvise]);

  usePageTitle(`${tool.title} 평가표`);

  const open = (sheetId) => {
    setAdviceNote('');
    setParams({ sheet: sheetId }, { replace: true });
  };
  const save = (next) => {
    try {
      saveSheet(next);
      setStatus('');
    } catch {
      setStatus('이 브라우저에 저장하지 못했습니다. 엑셀로 내려받아 두세요.');
    }
    setSheets((prev) => prev.map((s) => (s.id === next.id ? next : s)));
  };
  const update = (patch) => save({ ...sheet, ...patch });
  const setRow = (rowId, patch) => update({ rows: sheet.rows.map((r) => (r.id === rowId ? { ...r, ...patch } : r)) });
  const advise = async () => {
    const total = batches.reduce((n, b) => n + b.names.length, 0);
    const unit = sheet.mode === 'team' ? '모둠' : '명';
    let done = 0;
    setAdvising(true);
    try {
      for (const { names: who, body } of batches) {
        setAdviceNote(`AI가 기록을 읽고 있습니다 (${done}/${total}${unit})`);
        const records = await api.adviseLevels(body);
        const now = latest.current.find((s) => s.id === sheet.id);
        if (!here.current || !now) {
          setAdviceNote('');
          return;
        }
        save({ ...now, rows: withAdvice(now.rows, who, records) });
        done += who.length;
      }
      setAdviceNote('AI 추천을 받았습니다. 근거를 읽고 학생마다 확정해 주세요.');
    } catch (err) {
      setAdviceNote(`${done ? `${done}${unit}까지 추천을 받았습니다. ` : ''}${err.status ? err.message : '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.'}`);
    } finally {
      setAdvising(false);
    }
  };
  const add = () => {
    const rows = names.split(/[\n,]/).map((n) => n.trim()).filter(Boolean).map((n) => newRow(n, team));
    if (!rows.length) return;
    update({ rows: [...sheet.rows, ...rows] });
    setNames('');
  };
  const create = () => {
    const next = newSheet(tool.id);
    saveSheet(next);
    setSheets((prev) => [next, ...prev]);
    open(next.id);
  };
  const remove = () => {
    if (!window.confirm(`'${sheet.label}' 평가표를 지울까요? 적어 둔 평가도 함께 지워지며 되돌릴 수 없습니다.`)) return;
    removeSheet(sheet.id);
    const rest = sheets.filter((s) => s.id !== sheet.id);
    setSheets(rest.length ? rest : [newSheet(tool.id)]);
    setParams({}, { replace: true });
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([csvOf(assessment, tool.title, sheet)], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${tool.title} ${sheet.label}.csv`.replace(/[\\/:*?"<>|]/g, '-') });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const copy = async (text, done) => setStatus((await copyText(text)) ? done : '복사하지 못했습니다. 글을 직접 선택해 복사해 주세요.');
  const drafts = sheet.rows.map((r) => [r.name, draftOf(assessment, tool.title, r)]).filter(([, d]) => d);

  return (
    <div className="container page assess">
      <nav className="breadcrumb" aria-label="위치"><Link to={`/tools/${tool.id}`}>{tool.title}</Link></nav>
      <div className="page-head">
        <h1>학생 평가표</h1>
        <p>{assessment.method}</p>
        <AssessMarks tool={tool} />
      </div>

      <details className="cover-options">
        <summary>평가 기준 보기 <small>{assessment.criteria.map((c) => c.name).join(', ')}</small></summary>
        <div className="cover-options__body"><CriteriaTable criteria={assessment.criteria} /></div>
      </details>

      <div className="assess__bar">
        <label className="field">평가표
          <select value={sheet.id} onChange={(e) => open(e.target.value)}>
            {sheets.map((s) => <option key={s.id} value={s.id}>{s.label}, {s.rows.length}명</option>)}
          </select>
        </label>
        <label className="field">이름 (학급·날짜)
          <input maxLength={40} value={sheet.label} onChange={(e) => update({ label: e.target.value })} />
        </label>
        <button type="button" className="btn btn--line btn--sm" onClick={create}>새 평가표</button>
        <button type="button" className="link-btn" onClick={remove}>이 평가표 지우기</button>
      </div>

      {sheet.mode === 'team' && (
        <p className="note">모둠전 결과입니다. 모둠을 고르고 모둠원 이름을 추가해, 모둠 점수가 아니라 학생 한 명씩 평가하세요.</p>
      )}
      <div className="assess__add">
        <label className="field">학생 추가
          <textarea rows={2} placeholder="이름이나 번호를 쉼표나 줄바꿈으로 나눠 적으세요. 예: 1번, 2번, 3번"
            value={names} onChange={(e) => setNames(e.target.value)} />
        </label>
        {sheet.mode === 'team' && (
          <label className="field">모둠
            <select value={team} onChange={(e) => setTeam(e.target.value)}>
              <option value="">선택 안 함</option>
              {sheet.results.map((r) => <option key={r.name}>{r.name}</option>)}
            </select>
          </label>
        )}
        <button type="button" className="btn btn--dark btn--sm" onClick={add} disabled={!names.trim()}>추가</button>
      </div>
      <p className="note">학생 이름과 평가는 서버로 보내지 않고 이 브라우저에만 저장합니다.{canAdvise && ' AI 추천을 받을 때는 이름과 관찰 메모를 빼고 게임 기록만 외부 AI(구글)로 보냅니다.'} 함께 쓰는 컴퓨터라면 내려받은 뒤 지워 주세요.</p>

      {assessment.performance && (
        <fieldset className="assess__points">
          <legend>요소별 배점</legend>
          {LEVEL_KEYS.map(([key, name]) => (
            <label key={key}>{name}
              <input type="number" min={0} max={100} value={sheet.points[key]}
                onChange={(e) => update({ points: { ...sheet.points, [key]: e.target.value } })} />점
            </label>
          ))}
        </fieldset>
      )}

      {canAdvise ? (
        <section className="assess-ai" aria-label="AI 수준 추천">
          <div>
            <strong>AI 수준 추천</strong>
            <p>라운드별 기록을 평가 기준과 견주어 상·중·하와 근거를 제안합니다. 선생님이 확정한 수준만 점수와 초안에 들어갑니다.</p>
            {aiReady === false && <p className="assess-ai__off">AI 키가 아직 설정되지 않아 지금은 쓸 수 없습니다. 수준을 직접 골라 주세요.</p>}
            {sheet.mode === 'team' && <p>모둠이 함께 낸 기록이라 같은 모둠 학생에게 같은 추천이 나옵니다. 학생마다 관찰한 모습으로 고쳐 확정하세요.</p>}
          </div>
          <button type="button" className="btn btn--dark btn--sm" onClick={advise} disabled={advising || aiReady === false}>
            {sheet.rows.some((r) => r.ai) ? 'AI 추천 다시 받기' : 'AI 추천 받기'}
          </button>
          <span role="status" className="assess-ai__state">{adviceNote}</span>
        </section>
      ) : noted ? null : written ? (
        <p className="note">학생이 수업 시간에 직접 쓴 글이 단계별로 들어 있습니다. 이 글은 외부 AI로 보내지 않습니다. 글을 읽고 수준을 정한 뒤, 수업에서 본 모습을 적어 주세요.</p>
      ) : tool.id.startsWith('studio-') && (
        <p className="note">
          {sheet.results.length ? '모둠을 골라 학생을 추가하면 모둠의 게임 기록으로 AI 수준 추천을 받을 수 있습니다.'
            : 'AI 수준 추천은 실시간 대전이 끝난 화면의 ‘이 결과로 학생 평가하기’로 만든 평가표에서 받을 수 있습니다.'}
        </p>
      )}

      {noted && (
        <div className="assess-key">
          <p>학생이 게임을 마치고 직접 쓴 글입니다. 외부 AI로 보내지 않습니다.</p>
          {tool.lesson?.check && <p><b>정리 문제</b> {tool.lesson.check.q}<br /><b>모범 답안</b> {tool.lesson.check.a}</p>}
        </div>
      )}

      {!sheet.rows.length && <div className="empty">평가할 학생을 추가해 주세요.</div>}
      <ol className="assess__rows">
        {sheet.rows.map((row) => {
          const evidence = evidenceOf(sheet, row);
          const writing = writingOf(sheet, row);
          const trace = traceOf(sheet, row);
          const draft = draftOf(assessment, tool.title, row);
          const bytes = byteLength(draft);
          const score = scoreOf(assessment, sheet, row);
          const waiting = openAdvice(row);
          const top = Number(sheet.points.high || 0) * assessment.criteria.length;
          return (
            <li key={row.id} className="assess-row">
              <div className="assess-row__head">
                <input aria-label="학생 이름" maxLength={30} value={row.name} onChange={(e) => setRow(row.id, { name: e.target.value })} />
                {assessment.performance && <strong>{score === null ? '채점 전' : `${score} / ${top}점`}</strong>}
                <button type="button" className="link-btn" onClick={() => update({ rows: sheet.rows.filter((r) => r.id !== row.id) })}>빼기</button>
              </div>
              {evidence && <p className="assess-row__log">게임 기록: {evidence}</p>}
              {writing.length > 0 && (
                <ol className="assess-writing">
                  {writing.map((w) => (
                    <li key={w.step}>
                      <strong>{w.step}</strong> <span>{w.choice}</span>
                      {w.cards.length > 0 && <small>근거로 고른 자료: {w.cards.join(', ')}</small>}
                      {w.given && <small>받은 주장: {w.given}</small>}
                      {w.texts.map((t, n) => <p key={n}>{t}</p>)}
                    </li>
                  ))}
                </ol>
              )}
              <div className="assess-row__levels">
                {assessment.criteria.map((c) => { const tip = row.ai?.[c.name]; return (
                  <div key={c.name}>
                    <span>{c.name}</span>
                    <div className="seg" role="radiogroup" aria-label={`${row.name} ${c.name}`}>
                      {LEVEL_KEYS.map(([key, name]) => (
                        <button key={key} type="button" role="radio" aria-checked={row.levels[c.name] === key} title={c[key]}
                          className={waiting[c.name] === key ? 'is-advised' : undefined}
                          onClick={() => setRow(row.id, { levels: { ...row.levels, [c.name]: row.levels[c.name] === key ? undefined : key } })}>
                          {name}
                        </button>
                      ))}
                    </div>
                    {tip && (
                      <div className="assess-tip">
                        <p><b>{tip.level === 'unknown' ? 'AI 판단 어려움' : `AI 추천 ${LEVEL_NAMES[tip.level]}`}</b> {tip.reason}</p>
                        {waiting[c.name] && (
                          <button type="button" className="link-btn" aria-label={`${row.name} ${c.name} ${LEVEL_NAMES[tip.level]} 확정`}
                            onClick={() => setRow(row.id, { levels: { ...row.levels, [c.name]: tip.level } })}>
                            {LEVEL_NAMES[tip.level]}{tip.level === 'low' ? '로' : '으로'} 확정
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ); })}
              </div>
              {Object.keys(waiting).length > 1 && (
                <button type="button" className="btn btn--line btn--sm assess-row__confirm"
                  onClick={() => setRow(row.id, { levels: { ...row.levels, ...waiting } })}>
                  {row.name} 추천 {Object.keys(waiting).length}개 모두 확정
                </button>
              )}
              <label className="field">직접 관찰한 모습
                <textarea rows={2} maxLength={300} value={row.memo} onChange={(e) => setRow(row.id, { memo: e.target.value })}
                  placeholder="예: 3라운드에서 친구가 놓친 비용을 찾아 식을 고쳐 줌" />
              </label>
              {trace && !row.memo.includes(trace) && (
                <button type="button" className="link-btn assess-trace" onClick={() => setRow(row.id, { memo: `${row.memo.trim()} ${trace}`.trim().slice(0, 300) })}>
                  기록에서 가져오기: {trace}
                </button>
              )}
              {assessment.record && (draft ? (
                <div className="assess-row__draft">
                  <strong>생활기록부 초안</strong>
                  <p>{draft}</p>
                  <small className={bytes > RECORD_LIMIT ? 'status--error' : ''}>
                    {draft.length}자, {bytes.toLocaleString('ko-KR')}바이트{bytes > RECORD_LIMIT && ', 과목별 세특 한도(1,500바이트)를 넘었습니다'}
                  </small>
                  <button type="button" className="link-btn" onClick={() => copy(draft, `${row.name} 초안을 복사했습니다.`)}>복사</button>
                </div>
              ) : <small className="note">수준을 고르고 직접 관찰한 모습을 적으면 생활기록부 초안이 나옵니다.</small>)}
            </li>
          );
        })}
      </ol>

      {sheet.rows.length > 0 && (
        <div className="assess__foot">
          <button type="button" className="btn btn--dark" onClick={download}>엑셀용 파일(CSV) 내려받기</button>
          {assessment.record && (
            <button type="button" className="btn btn--line" disabled={!drafts.length}
              onClick={() => copy(drafts.map(([n, d]) => `${n}\n${d}`).join('\n\n'), `${drafts.length}명의 초안을 복사했습니다.`)}>
              초안 모두 복사 ({drafts.length}명)
            </button>
          )}
        </div>
      )}
      <span role="status" className="status">{status}</span>
      <div className="notice-box">
        {canAdvise && <p>AI 추천은 게임 기록만 보고 낸 참고 의견이라 틀릴 수 있습니다. 토론 태도나 협력처럼 기록에 없는 모습은 판단하지 않으니 직접 본 대로 정해 주세요.</p>}
        {assessment.record && <p>초안은 미리 써 둔 기준 문장을 이은 것입니다. 생활기록부에는 그대로 붙이지 말고, 선생님이 직접 관찰한 사실에 맞게 고쳐 쓰세요.</p>}
        {assessment.performance && <p>수행평가로 쓰려면 학교 평가 계획에 넣고 학생에게 기준을 미리 알려야 합니다. 게임 점수는 참고 자료일 뿐 자동으로 성적에 넣지 않습니다.</p>}
      </div>
    </div>
  );
}
