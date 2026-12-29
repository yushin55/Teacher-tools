import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { request } from '../lib/api';
import { books, fromPage } from './strategy';
import { quizFromPages, quizInfo } from './bookQuiz';
import '../styles/lesson.css';

const MAX_SIZE = 150 * 1024 * 1024;
const MAX_PAGES = 10;

// 교과서 PDF 나 직접 적은 내용으로 게임 문제를 바꾸는 창.
//   PDF 는 브라우저에서 읽고, 선생님이 글을 확인한 뒤 적용합니다. 적용하면 onApply({ text, rounds, total }).
export default function StrategyBook({ id, book, onApply, className = 'btn btn--line btn--sm' }) {
  const game = id.slice(7);
  const native = Object.hasOwn(books, game);
  const [quiz, setQuiz] = useState(() => book?.quiz ?? !native);
  const info = quiz ? quizInfo : books[game];
  const dialog = useRef(null);
  const [ai, setAi] = useState(false);
  const [file, setFile] = useState(null);
  const [from, setFrom] = useState('1');
  const [to, setTo] = useState('');
  const [sheets, setSheets] = useState([]);
  const [text, setText] = useState(book?.text || '');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState({ text: '', error: false });
  const say = (message, error = false) => setNote({ text: message, error });
  const tooBig = file?.size > MAX_SIZE;
  const page = sheets.map((sheet) => sheet.text).join('\n').trim();

  function readDraft(source, asQuiz) {
    const found = asQuiz ? quizFromPages(source) : fromPage(id, source.map((sheet) => sheet.text).join('\n'));
    setText(found);
    if (found) say('선택한 쪽에서 문제를 만들었습니다. 내용과 정답을 확인한 뒤 적용하세요.');
    else say(asQuiz ? '확인 문제를 만들 글자가 부족합니다. 다른 쪽을 읽거나 아래에 직접 적어 주세요.'
      : '본편에 쓸 내용을 바로 찾지 못했습니다. 확인 문제로 바꾸거나 아래에 직접 적어 주세요.');
    return found;
  }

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
    const start = Number(from), end = to === '' ? start : Number(to);
    if (start < 1 || end < start || end - start >= MAX_PAGES) throw new Error(`시작 쪽부터 최대 ${MAX_PAGES}쪽까지 읽을 수 있습니다.`);
    const { openPdf, readPages } = await import('./pdf');
    const pdf = await openPdf(file).catch(() => { throw new Error('PDF를 열지 못했습니다. 암호가 없는 파일을 선택해 주세요.'); });
    try {
      if (end > pdf.document.numPages) throw new Error(`이 파일은 총 ${pdf.document.numPages}쪽입니다.`);
      const source = await readPages(pdf.document, start, end);
      setSheets(source);
      if (!source.some((sheet) => sheet.text.trim())) {
        setText('');
        throw new Error('글자를 읽을 수 없는 쪽입니다. 사진으로 스캔한 PDF라면 아래에 직접 적어 주세요.');
      }
      const found = readDraft(source, quiz);
      if (!found && !quiz && !ai) {
        const fallback = quizFromPages(source);
        if (fallback) {
          setQuiz(true);
          setText(fallback);
          say('선택한 쪽으로 확인 문제를 만들었습니다. 내용과 정답을 확인한 뒤 적용하세요.');
        }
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
    const data = await request(`/api/textbook/${game}`, { method: 'POST', body: { text, quiz } });
    onApply({ text, ...data });
    dialog.current.close();
  });

  function reset() {
    onApply(null);
    setText('');
    dialog.current.close();
  }

  function clearDraft() {
    setSheets([]);
    setText('');
    say('');
  }

  function changeFormat(asQuiz) {
    setQuiz(asQuiz);
    if (page) readDraft(sheets, asQuiz);
    else {
      setText('');
      say('');
    }
  }

  const digits = (set) => (e) => {
    set(e.target.value.replace(/\D/g, '').slice(0, 5));
    if (file) clearDraft();
  };
  return <>
    <button type="button" className={className} onClick={open}>{book ? '교과서 문제 수정' : '교과서 연동'}</button>
    {createPortal(<dialog className="strategy-book" ref={dialog} aria-label="교과서 연동">
      <div className="stack-book">
        <h2>{info.title}</h2>
        {native && <label className="field">게임에 연결하는 방식
          <select value={quiz ? 'quiz' : 'native'} disabled={Boolean(busy)} onChange={(e) => changeFormat(e.target.value === 'quiz')}>
            <option value="native">본편 문제 바꾸기</option>
            <option value="quiz">본편 뒤에 확인 문제 추가</option>
          </select>
        </label>}
        <section className="book-step">
          <strong>1. 교과서 읽기 <small>선택</small></strong>
          <input type="file" accept=".pdf,application/pdf" aria-label="교과서 PDF" disabled={Boolean(busy)}
            onChange={(e) => { setFile(e.target.files?.[0] || null); clearDraft(); }} />
          <div className="book-row">
            <label className="field">시작 쪽<input inputMode="numeric" value={from} disabled={Boolean(busy)} onChange={digits(setFrom)} /></label>
            <label className="field">끝 쪽<input inputMode="numeric" value={to} placeholder={from} disabled={Boolean(busy)} onChange={digits(setTo)} /></label>
            <button type="button" className="btn btn--line" disabled={Boolean(busy) || !file || tooBig || !Number(from)} onClick={read}>{busy === 'read' ? '읽는 중' : 'PDF에서 문제 만들기'}</button>
          </div>
          {page && <details><summary>읽은 본문 보기</summary><pre>{sheets.map((sheet) => `PDF ${sheet.page}쪽\n${sheet.text.trim() || '(읽을 수 있는 글자 없음)'}`).join('\n\n')}</pre></details>}
          {!quiz && ai && page && <button type="button" className="btn btn--line" disabled={Boolean(busy)} onClick={write}>{busy === 'ai' ? 'AI가 쓰는 중' : 'AI로 초안 쓰기'}</button>}
          <p>표지를 1쪽으로 세는 PDF 뷰어의 쪽 번호를 입력하세요. 최대 {MAX_PAGES}쪽을 읽습니다.</p>
          <p>PDF 파일은 이 기기에서 읽습니다.{!quiz && ai && ' ‘AI로 초안 쓰기’를 누르면 읽은 본문을 AI(Gemini)로 보냅니다.'}</p>
        </section>
        <section className="book-step">
          <strong>2. 문제 내용 확인</strong>
          <label className="field">{info.help}
            <textarea rows={quiz || ['case', 'riddle', 'choice'].includes(game) ? 11 : 7} value={text} disabled={Boolean(busy)} maxLength={6000}
              placeholder={info.example} onChange={(e) => setText(e.target.value)} />
          </label>
          {!text && <button type="button" className="link-btn" onClick={() => setText(info.example)}>예시 넣기</button>}
        </section>
        {(tooBig || note.text) && <span role="status" className={tooBig || note.error ? 'status--error' : ''}>{tooBig ? '150MB 이하의 파일을 선택해 주세요.' : note.text}</span>}
        <div className="book-row book-row--end">
          <button type="button" className="link-btn" onClick={() => dialog.current.close()}>닫기</button>
          {book && <button type="button" className="btn btn--line" disabled={Boolean(busy)} onClick={reset}>기본 문제로</button>}
          <button type="button" className="btn btn--dark" disabled={Boolean(busy) || !text.trim()} onClick={apply}>{busy === 'apply' ? '확인 중' : '게임에 적용'}</button>
        </div>
      </div>
    </dialog>, document.body)}
  </>;
}
