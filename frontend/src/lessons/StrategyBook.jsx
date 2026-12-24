import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { request } from '../lib/api';
import { books, fromPage } from './strategy';
import '../styles/lesson.css';

const MAX_SIZE = 150 * 1024 * 1024;
const MAX_PAGES = 10;

// 교과서 PDF 나 직접 적은 내용으로 게임 문제를 바꾸는 창.
//   PDF 는 브라우저에서 읽고, 선생님이 글을 확인한 뒤 적용합니다. 적용하면 onApply({ text, rounds, total }).
export default function StrategyBook({ id, book, onApply, className = 'btn btn--line btn--sm' }) {
  const game = id.slice(7);
  const info = books[game];
  const dialog = useRef(null);
  const [ai, setAi] = useState(false);
  const [file, setFile] = useState(null);
  const [from, setFrom] = useState('1');
  const [to, setTo] = useState('');
  const [page, setPage] = useState('');
  const [text, setText] = useState(book?.text || '');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState({ text: '', error: false });
  const say = (message, error = false) => setNote({ text: message, error });
  const tooBig = file?.size > MAX_SIZE;

  function open() {
    dialog.current.showModal();
    request('/api/textbook').then((data) => setAi(data.ai)).catch(() => {});
  }

  async function run(name, work) {
    setBusy(name);
    say('');
    try { await work(); } catch (error) { say(error.message, true); } finally { setBusy(''); }
  }

  const read = () => run('read', async () => {
    const start = Number(from), end = Number(to) || start;
    if (start < 1 || end < start || end - start >= MAX_PAGES) throw new Error(`시작 쪽부터 최대 ${MAX_PAGES}쪽까지 읽을 수 있습니다.`);
    const { openPdf, readPages } = await import('./pdf');
    const pdf = await openPdf(file).catch(() => { throw new Error('PDF를 열지 못했습니다. 암호가 없는 파일을 선택해 주세요.'); });
    try {
      if (end > pdf.document.numPages) throw new Error(`이 파일은 총 ${pdf.document.numPages}쪽입니다.`);
      const content = (await readPages(pdf.document, start, end)).map((sheet) => sheet.text.trim()).filter(Boolean).join('\n');
      setPage(content);
      if (!content) throw new Error('글자를 읽을 수 없는 쪽입니다. 사진으로 스캔한 PDF라면 아래에 직접 적어 주세요.');
      const found = fromPage(id, content);
      if (found) {
        setText(found);
        say('본문에서 찾은 내용을 넣었습니다. 섞여 든 제목이나 잘못 띄어진 낱말을 고친 뒤 적용하세요.');
      } else {
        say(ai ? '본문을 읽었습니다. ‘AI로 초안 쓰기’를 누르거나 직접 적어 주세요.' : '바로 쓸 수 있는 내용을 찾지 못했습니다. 읽은 본문을 보며 아래 형식으로 적어 주세요.');
      }
    } finally {
      pdf.close();
    }
  });

  const write = () => run('ai', async () => {
    const data = await request(`/api/textbook/${game}/draft`, { method: 'POST', body: { text: page.slice(0, 12000) } });
    setText(data.text);
    say('AI가 초안을 썼습니다. 교과서와 맞는지 꼭 확인한 뒤 적용하세요.');
  });

  const apply = () => run('apply', async () => {
    const data = await request(`/api/textbook/${game}`, { method: 'POST', body: { text } });
    onApply({ text, ...data });
    dialog.current.close();
  });

  function reset() {
    onApply(null);
    dialog.current.close();
  }

  const digits = (set) => (e) => set(e.target.value.replace(/\D/g, '').slice(0, 4));
  return <>
    <button type="button" className={className} onClick={open}>{book ? '교과서 문제 수정' : '교과서 연동'}</button>
    {createPortal(<dialog className="strategy-book" ref={dialog} aria-label="교과서 연동">
      <div className="stack-book">
        <h2>{info.title}</h2>
        <section className="book-step">
          <strong>1. 교과서 읽기 <small>선택</small></strong>
          <input type="file" accept=".pdf,application/pdf" aria-label="교과서 PDF" disabled={Boolean(busy)}
            onChange={(e) => { setFile(e.target.files?.[0] || null); setPage(''); say(''); }} />
          <div className="book-row">
            <label className="field">시작 쪽<input inputMode="numeric" value={from} disabled={Boolean(busy)} onChange={digits(setFrom)} /></label>
            <label className="field">끝 쪽<input inputMode="numeric" value={to} placeholder={from} disabled={Boolean(busy)} onChange={digits(setTo)} /></label>
            <button type="button" className="btn btn--line" disabled={Boolean(busy) || !file || tooBig || !Number(from)} onClick={read}>{busy === 'read' ? '읽는 중…' : '본문 읽기'}</button>
          </div>
          {page && <details><summary>읽은 본문 보기</summary><pre>{page}</pre></details>}
          {ai && page && <button type="button" className="btn btn--line" disabled={Boolean(busy)} onClick={write}>{busy === 'ai' ? 'AI가 쓰는 중…' : 'AI로 초안 쓰기'}</button>}
          <p>PDF 파일은 이 기기에서만 읽고 저장하지 않습니다.{ai && ' ‘AI로 초안 쓰기’를 누르면 읽은 본문만 AI(Gemini)로 보냅니다.'}</p>
        </section>
        <section className="book-step">
          <strong>2. 문제 내용 확인</strong>
          <label className="field">{info.help}
            <textarea rows={['case', 'riddle', 'choice'].includes(game) ? 11 : 7} value={text} disabled={Boolean(busy)} maxLength={6000}
              placeholder={info.example} onChange={(e) => setText(e.target.value)} />
          </label>
          {!text && <button type="button" className="link-btn" onClick={() => setText(info.example)}>예시 넣기</button>}
        </section>
        {(tooBig || note.text) && <span role="status" className={tooBig || note.error ? 'status--error' : ''}>{tooBig ? '150MB 이하의 파일을 선택해 주세요.' : note.text}</span>}
        <div className="book-row book-row--end">
          <button type="button" className="link-btn" onClick={() => dialog.current.close()}>닫기</button>
          {book && <button type="button" className="btn btn--line" disabled={Boolean(busy)} onClick={reset}>기본 문제로</button>}
          <button type="button" className="btn btn--dark" disabled={Boolean(busy) || !text.trim()} onClick={apply}>{busy === 'apply' ? '확인 중…' : '게임에 적용'}</button>
        </div>
      </div>
    </dialog>, document.body)}
  </>;
}
