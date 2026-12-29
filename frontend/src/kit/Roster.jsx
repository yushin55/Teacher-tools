import { useEffect, useRef, useState } from 'react';
import Face from './Face';
import { MAX_CLASS, parseNames } from './logic';
import { useClass } from './store';
import { Stepper } from './ui';

// 우리 반 창. 인원수만 정하거나 이름을 넣습니다. 여기서 정한 반을 모든 수업 도구가 함께 씁니다.
export default function Roster({ onClose }) {
  const { all, students, out, byName, names, setCount, save, toggleOut } = useClass();
  const [tab, setTab] = useState(byName ? 'out' : 'count');
  const [size, setSize] = useState(all.length);
  const [text, setText] = useState(() => names.map((s) => s.name).join('\n'));
  const dialog = useRef(null);
  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); }, []);
  const close = () => dialog.current.close(), typed = parseNames(text).length;
  return (
    <dialog ref={dialog} className="roster" aria-labelledby="roster-title" onClose={onClose} onClick={(e) => e.target === dialog.current && close()}>
      <header>
        <h2 id="roster-title">우리 반</h2>
        <button type="button" aria-label="닫기" onClick={close}>닫기</button>
      </header>
      <div className="kt-segment" role="group" aria-label="우리 반 정하기">
        {[['count', '인원수만'], ['names', '이름 넣기'], ['out', '오늘 결석']].map(([key, label]) => (
          <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {tab === 'count' && <form onSubmit={(e) => { e.preventDefault(); setCount(size); close(); }}>
        <Stepper label="우리 반 인원" value={size} min={2} max={MAX_CLASS} unit="명" onChange={setSize} />
        <p>이름 없이 1번부터 {size}번까지 번호로 씁니다. 숫자를 눌러 직접 적어도 됩니다.{names.length > 0 && ' 넣어 둔 이름은 지워지지 않습니다.'}</p>
        <button className="kt-btn">{size}명으로 정하기</button>
      </form>}
      {tab === 'names' && <form onSubmit={(e) => { e.preventDefault(); save(text); if (typed) setTab('out'); else close(); }}>
        <label htmlFor="roster-names">한 줄에 한 명씩 적거나, 엑셀에서 이름 칸을 복사해 붙여 넣으세요.</label>
        <textarea id="roster-names" rows="11" value={text} onChange={(e) => setText(e.target.value)} placeholder={'김가온\n이나래\n박다온'} />
        <p>이름은 이 컴퓨터의 브라우저에만 저장됩니다.</p>
        <button className="kt-btn" disabled={!typed && !names.length}>{typed ? `${typed}명 이름으로 정하기` : names.length ? '이름 모두 지우기' : '이름을 적어 주세요'}</button>
      </form>}
      {tab === 'out' && <>
        <p>오늘 자리에 없는 친구를 누르면 모든 도구에서 빠집니다.</p>
        <div className="roster__kids">{all.map((s) => (
          <button type="button" key={s.id} aria-pressed={out.includes(s.id)} onClick={() => toggleOut(s.id)}><Face id={s.id} mood={out.includes(s.id) ? 'sleep' : 'smile'} />{s.name}</button>
        ))}</div>
        <button type="button" className="kt-btn" onClick={close}>{students.length}명으로 시작</button>
      </>}
    </dialog>
  );
}
