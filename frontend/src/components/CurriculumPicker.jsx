import { useCallback, useState } from 'react';
import { useApiData } from '../hooks/useApiData';
import { request } from '../lib/api';

function keywords(text) {
  return new Set((text.match(/[가-힣]{2,}/g) || [])
    .map(word=>word.replace(/(에서|으로|하고|을|를|과|와|이|가|의|은|는)$/,''))
    .filter(word=>word.length>1));
}

export function Attribution() {
  return <small className="field__hint">교육부 고시 제2022-33호 · <a href="https://ncic.go.kr/" target="_blank" rel="noreferrer">NCIC</a> ·
    <a href="https://github.com/greatsong/k-curriculum-2022" target="_blank" rel="noreferrer"> 송석리 정리 자료</a> 가공 ·
    <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer"> CC BY 4.0</a></small>;
}

export function LearningGoal({tool}) {
  const row = tool.standard;
  if (!row && !tool.unit && !tool.objective) return null;
  return <section className="detail__tip">
    <h2>{tool.unit || '수업 목표'}</h2>
    {tool.objective && <p>{tool.objective}</p>}
    {row && <>
      <p><strong>2022 개정 · {row.grade} · {row.course} · {row.area}</strong></p>
      <p>{row.code} {row.text}</p>
      <Attribution/>
    </>}
  </section>;
}

function BookMatch({onRead}) {
  const [file,setFile] = useState(null);
  const [page,setPage] = useState('1');
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  async function read() {
    let pdf;
    setBusy(true);
    setMessage('');
    onRead('');
    try {
      const {openPdf,readPages} = await import('../lessons/pdf');
      pdf = await openPdf(file);
      const n = Number(page);
      if (n > pdf.document.numPages) return setMessage('이 PDF는 총 '+pdf.document.numPages+'쪽입니다.');
      const [sheet] = await readPages(pdf.document,n,n);
      onRead(sheet.text.trim());
      setMessage(sheet.text.trim() ? n+'쪽의 낱말로 성취기준을 정렬했습니다. 내용을 확인하고 선택하세요.' : '글자가 없는 쪽입니다. 다른 쪽을 선택하거나 직접 검색하세요.');
    } catch {
      setMessage('PDF를 읽지 못했습니다. 암호가 없는 PDF를 선택하세요.');
    } finally {
      pdf?.close();
      setBusy(false);
    }
  }
  function reset(){onRead('');setMessage('');}
  return <details className="cover-options">
    <summary>교과서 PDF에서 관련 성취기준 찾기</summary>
    <div className="cover-options__body">
      <small>선택한 쪽을 이 기기에서만 읽습니다. PDF와 본문은 저장하지 않습니다.</small>
      <input type="file" aria-label="교과서 PDF" accept=".pdf,application/pdf" disabled={busy}
        onChange={e=>{reset();setFile(e.target.files[0]);}}/>
      <label className="field">PDF 쪽수<input type="text" inputMode="numeric" value={page} disabled={busy}
        onChange={e=>{reset();setPage(e.target.value.replace(/\D/g,'').slice(0,5));}}/></label>
      <button type="button" className="btn btn--line" disabled={busy||!file||!Number(page)||file.size>150*1024*1024}
        onClick={read}>{busy?'읽는 중…':'관련 기준 찾기'}</button>
      <small role="status">{file?.size>150*1024*1024?'150MB 이하 파일을 선택하세요.':message}</small>
    </div>
  </details>;
}

export default function CurriculumPicker({form,set}) {
  const {levels,subjects,standardKey,standard: selected} = form;
  const params = new URLSearchParams();
  levels.forEach(level => params.append('level', level));
  subjects.forEach(subject => params.append('subject', subject));
  const queryString = params.toString();
  const fetchRows = useCallback(() => request('/api/tools/curriculum/standards?' + queryString), [queryString]);
  const {data,loading,error,reload} = useApiData(fetchRows);
  const [grade,setGrade] = useState('');
  const [query,setQuery] = useState('');
  const [book,setBook] = useState('');
  const [limit,setLimit] = useState(4);
  const rows = data.filter(row => levels.includes(row.level) && subjects.includes(row.subject));
  const grades = [...new Set(rows.map(row => row.grade))];
  const activeGrade = grades.includes(grade) ? grade : '';
  const words = keywords([book,form.unit,form.title,form.desc,form.objective].join(' '));
  const results = rows.filter(s=>(!activeGrade || s.grade===activeGrade) && [s.code,s.text,s.area,s.course,s.subject].join(' ').includes(query.trim()))
    .map(s=>({s,score:[...keywords(s.text+' '+s.area)].filter(w=>words.has(w)).length}))
    .sort((a,b)=>b.score-a.score);
  return <>
    {selected && <div className="standard-picked">
      <LearningGoal tool={{standard:selected}}/>
      <button type="button" className="link-btn" onClick={()=>set({standardKey:'', standard:null})}>선택 해제</button>
    </div>}
    {loading ? <small>성취기준을 불러오는 중…</small> : error ?
      <button type="button" className="btn btn--line" onClick={reload}>성취기준 다시 불러오기</button> :
      !rows.length ? <small>이 분류의 성취기준은 없습니다. 단원과 수업 목표를 직접 입력하세요.</small> :
      <details className="cover-options" open={!standardKey}>
        <summary>{selected?'성취기준 변경':'2022 개정 성취기준 연결 · 선택'}</summary>
        <div className="cover-options__body">
          <BookMatch onRead={text=>{setBook(text);setQuery('');setLimit(4);}}/>
          <label className="field">학년군
            <select value={activeGrade} onChange={e=>{setGrade(e.target.value);setLimit(4);}}>
              <option value="">전체</option>
              {grades.map(g=><option key={g}>{g}</option>)}
            </select>
          </label>
          <label className="field">성취기준 검색
            <input type="search" placeholder="과목, 핵심어, 성취기준 코드" value={query} onChange={e=>{setQuery(e.target.value);setLimit(4);}}/>
          </label>
          <small role="status">{results.length}건 · {results[0]?.score?'입력 내용과 겹치는 낱말이 많은 순서입니다.': '적합한 기준을 골라 주세요.'}</small>
          {results.slice(0,limit).map(({s})=><button key={s.key} type="button" className="standard-choice" aria-pressed={standardKey===s.key}
            onClick={()=>set({standardKey:s.key, standard:s})}>
            <strong>{s.grade} · {s.course} · {s.area}</strong>{s.code} {s.text}
          </button>)}
          {limit<results.length && <button type="button" className="link-btn" onClick={()=>setLimit(limit+8)}>기준 더 보기</button>}
          <Attribution/>
        </div>
      </details>}
  </>;
}
