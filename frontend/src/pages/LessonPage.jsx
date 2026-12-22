import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { games, extractRounds, validRound } from '../lessons/math';
import '../styles/lesson.css';

export default function LessonPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [game, setGame] = useState(() => games.find((g) => g.id === params.get('game')) || games[0]);
  const [book, setBook] = useState(null);
  const [start, setStart] = useState(1);
  const [end, setEnd] = useState(1);
  const [pages, setPages] = useState([]);
  const [rounds, setRounds] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [manual, setManual] = useState('');
  const fileRef = useRef(null);
  const input = useRef(null);

  useEffect(() => () => { fileRef.current?.close(); }, []);

  function analyze(source, selected = game, suggest = false) {
    const other = games.find((item) => item.id !== selected.id);
    const result = extractRounds(selected.id, source);
    const alternative = suggest && !result.length ? extractRounds(other.id, source) : [];
    setGame(alternative.length ? other : selected);
    setPages(source);
    setRounds(alternative.length ? alternative : result);
    setError('');
  }

  async function read(bookFile, first, last) {
    setBusy(true);
    setError('');
    setRounds([]);
    setPages([]);
    try {
      const { readPages } = await import('../lessons/pdf');
      analyze(await readPages(bookFile.document, first, last), game, !params.has('game'));
    } catch {
      setError('이 범위의 내용을 읽지 못했습니다. 다른 쪽을 선택하거나 수업 내용을 직접 입력해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function upload(file) {
    if (!file) return;
    fileRef.current?.close();
    fileRef.current = null;
    setBook(null);
    setRounds([]);
    setPages([]);
    setManual('');
    setError('');
    if (file.size > 150 * 1024 * 1024) {
      setError('150MB 이하의 PDF를 선택해 주세요. 필요한 단원만 분리해도 됩니다.');
      return;
    }
    setBusy(true);
    try {
      const { openPdf } = await import('../lessons/pdf');
      const opened = await openPdf(file);
      if (!input.current) {
        opened.close();
        return;
      }
      fileRef.current = opened;
      const total = opened.document.numPages;
      setBook({ name: file.name, total });
      setStart(1);
      setEnd(Math.min(10, total));
      await read(opened, 1, Math.min(10, total));
    } catch (err) {
      setError(err.name === 'PasswordException' ? '암호가 없는 PDF를 선택해 주세요.' : 'PDF를 열 수 없습니다. 파일을 확인해 주세요.');
      setBusy(false);
    }
  }

  const rangeOK = book && Number.isInteger(start) && Number.isInteger(end) &&
    start >= 1 && end >= start && end <= book.total && end - start < 20;
  const ready = rounds.length > 0 && rounds.every((r) => validRound(game.id, r));
  const pizza = game.id === 'fraction-pizza';

  function changeRange(setValue, value) {
    setValue(Number(value));
    setPages([]);
    setRounds([]);
    setError('');
  }

  return (
    <div className="container page lesson">
      <div className="page-head">
        <Link className="muted" to="/main">← 공유 자료실</Link>
        <h1>교과서로 수업 준비</h1>
        <p>수학 교과서에서 오늘 배운 내용을 찾아 게임에 적용합니다. PDF는 이 브라우저에서만 읽습니다.</p>
      </div>
      <div className="lesson-grid">
        <section>
          <h2>수업 범위</h2>
          <label className="file-drop">
            <input ref={input} type="file" accept=".pdf,application/pdf" disabled={busy}
              onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
            <strong>{book?.name || '교과서 PDF 선택'}</strong>
            <span>{book ? `총 ${book.total}쪽 · 파일 바꾸기` : '텍스트가 있는 PDF · 최대 150MB'}</span>
          </label>
          {book && <>
            <div className="lesson-range">
              <label className="field">시작 쪽<input type="number" min="1" max={book.total} disabled={busy}
                value={start || ''} onChange={(e) => changeRange(setStart, e.target.value)} /></label>
              <label className="field">마지막 쪽<input type="number" min="1" max={book.total} disabled={busy}
                value={end || ''} onChange={(e) => changeRange(setEnd, e.target.value)} /></label>
              <button className="btn btn--line" disabled={busy || !rangeOK}
                onClick={() => read(fileRef.current, start, end)}>범위 적용</button>
            </div>
            <p className="note">PDF 순서 기준으로 처음 10쪽을 자동 분석합니다. 한 번에 최대 20쪽까지 선택하세요.</p>
            {!rangeOK && <p role="alert">1~{book.total}쪽 사이에서 연속된 1~20쪽을 지정해 주세요.</p>}
          </>}
          {busy && <p role="status">교과서를 읽고 있습니다…</p>}
          {error && <p role="alert" className="status--error">{error}</p>}
          <details>
            <summary>스캔본이거나 직접 입력하려면</summary>
            <label className="field">
              <textarea rows={4} maxLength={5000} aria-label="수업 내용" value={manual} onChange={(e) => setManual(e.target.value)}
                placeholder="예) 2/3과 3/4의 크기를 비교해 봅시다." />
            </label>
            <button className="btn btn--line btn--sm" disabled={busy || !manual.trim()}
              onClick={() => analyze([{ page: 0, text: manual }], game, true)}>입력한 내용으로 만들기</button>
          </details>
          {!book && !busy && (
            <button className="btn btn--line" onClick={() => {
              setManual(game.example);
              analyze([{ page: 0, text: game.example }]);
            }}>PDF 없이 예시로 체험하기</button>
          )}
        </section>
        <section>
          <h2>게임 미리보기</h2>
          <div className="seg" aria-label="게임 선택" role="group">
            {games.map((g) => <button key={g.id} disabled={busy} aria-pressed={game.id === g.id}
              onClick={() => analyze(pages, g)}>{g.name}</button>)}
          </div>
          <p>{game.hint}</p>
          {!busy && !rounds.length && <div className="lesson-empty">
            {pages.length ? '맞는 내용을 찾지 못했습니다. 게임이나 쪽수를 바꾸거나 직접 입력해 주세요.' :
              '수업 범위를 읽으면 여기에 활동이 표시됩니다.'}
          </div>}
          {!!rounds.length && <>
            {pages[0]?.page === 0 && <p className="note">{pages[0].text}</p>}
            <p className="note">최대 12개 활동을 제안합니다. 수업 전에 숫자를 확인하고 수정하세요.</p>
            {rounds.map(({ page, values, generated }, i) => (
              <div className="lesson-round" key={i}>
                <span>{page ? `PDF ${page}쪽` : `활동 ${i + 1}`}</span>
                <div>
                  {values.map((value, j) => (
                    <label key={j}>
                      {pizza ? ['', '/', '와', '/'][j] : ['주사위', '개'][j]}
                      <input type="number" aria-label={`${i + 1}번 ${(pizza ? ['왼쪽 분자','왼쪽 분모','오른쪽 분자','오른쪽 분모'] : ['주사위 수','시행 횟수'])[j]}`}
                        value={value || ''} min="1" max={pizza ? 12 : j ? 10000 : 2}
                        onChange={(e) => {
                          const next = [...values];
                          next[j] = Number(e.target.value);
                          setRounds(rounds.map((r, k) => i === k ? { ...r, values: next } : r));
                        }} />
                    </label>
                  ))}
                  {!pizza && '회'}
                </div>
                <button className="link-btn" aria-label={`${i + 1}번 제외`} onClick={() => setRounds(rounds.filter((_, k) => k !== i))}>제외</button>
                {generated && <small>비교할 두 번째 분수는 자동으로 만들었습니다.</small>}
              </div>
            ))}
            {!ready && <p role="alert">{pizza ? '분모는 2~12, 분자는 1부터 분모까지의 정수로 입력하세요.' : '주사위는 1~2개, 시행 횟수는 1~10,000회로 입력하세요.'}</p>}
          </>}
          <button className="btn btn--dark" disabled={!ready || busy}
            onClick={() => navigate(`/tools/${game.id}/run`, { state: { rounds } })}>
            {ready ? `${rounds.length}개 활동으로 수업 시작` : '수업 시작'}
          </button>
        </section>
      </div>
    </div>
  );
}
