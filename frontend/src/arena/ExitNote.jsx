import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTool } from '../hooks/useTool';
import { Writing } from './Inquiry';
import { inquiryGames } from './inquiryGames';

// 정리 글: 게임을 마친 뒤 학생이 저마다 세 가지를 씁니다. 교실 화면 하나로 한 게임도 학생별 기록이 남습니다.
// 묻는 말과 모범 답안은 서버(exit_note.py)가 줍니다. 탐구 게임은 단계마다 이미 글을 쓰므로 뺍니다.
export const takesNotes = (game) => !inquiryGames.includes(game);
const SHORTEST = 10;
const pad = (n) => String(n).padStart(2, '0');
const tidy = (t) => t.trim().replace(/\s+/g, ' ');

export function ExitSetup({ game, busy, own, onOpen }) {
  const { data: tool } = useTool('studio-' + game);
  const [seconds, setSeconds] = useState(300);
  const asks = [
    own ? ['오늘 배운 것', '오늘 게임에서 쓴 개념 하나를 자기 말로 설명하기'] : ['정리 문제', tool?.lesson?.check?.q],
    ['내 생각', tool?.memo?.split(' 정리 질문 · ')[1]],
    ['돌아보기', '게임에서 헷갈렸던 것과 푼 방법'],
  ];
  return (
    <div className="ar-setup ex-setup">
      <div className="ar-hero">
        <small>{tool?.title}</small>
        <div className="ar-title"><h1 className="is-phrase">학생 글 받기</h1><p>나서서 답하지 않은 학생이 무엇을 이해했는지도 알 수 있습니다</p></div>
        <ol className="ex-asks">{asks.map(([title, ask]) => <li key={title}><b>{title}</b>{ask}</li>)}</ol>
      </div>
      <div className="ar-box">
        <small>쓰는 시간</small>
        <div className="ar-times" role="group" aria-label="쓰는 시간">
          {[180, 300, 420, 600].map((t) => <button type="button" key={t} aria-pressed={seconds === t} disabled={busy} onClick={() => setSeconds(t)}>{t / 60}분</button>)}
        </div>
        <p>학생마다 휴대폰으로 QR에 들어와 <b>출석 번호가 들어간 이름</b>으로 참가하게 하세요. 쓴 글은 이 브라우저의 평가표에 학생별로 저장됩니다.</p>
        <button type="button" className="ar-go" disabled={busy} onClick={() => onOpen(seconds)}>{busy ? '여는 중' : '참가 코드 만들기'}</button>
        <Link to={'/arena/' + game}>게임 설정으로 돌아가기</Link>
      </div>
    </div>
  );
}

function Student({ state, code, time, busy, send }) {
  const { me, players, problem } = state;
  const sent = !!players.find((p) => p.name === me)?.submitted;
  const slot = `exit:${code}:${me}`;
  const [texts, setTexts] = useState(() => JSON.parse(sessionStorage.getItem(slot) || 'null') ?? ['', '', '']);
  useEffect(() => { sessionStorage.setItem(slot, JSON.stringify(texts)); }, [slot, texts]);
  const ready = texts.every((t) => tidy(t).length >= SHORTEST);
  const submit = () => send('note', { texts: texts.map(tidy) });
  // 시간이 다 되면 다 쓴 글은 저절로 냅니다
  const tried = useRef(false);
  useEffect(() => {
    if (time <= 1 && ready && !sent && !busy && !tried.current) { tried.current = true; submit(); }
    if (time > 5) tried.current = false;
  });
  if (sent) return <div className="iq-sent"><h3>제출했습니다</h3><p>모두 낼 때까지 기다려 주세요.</p></div>;
  return (
    <div className="iq-desk">
      {problem.prompts.map(([label, help], n) => (
        <Writing key={label} {...{ label, help }} shortest={SHORTEST} value={texts[n]} locked={busy || !time}
          onChange={(v) => setTexts((old) => old.map((t, i) => (i === n ? v : t)))} />
      ))}
      <button type="button" className="ar-go iq-send" disabled={busy || !time || !ready} onClick={submit}>
        {!time ? '시간이 끝났습니다' : busy ? '제출 중' : ready ? '제출하기' : '세 칸을 모두 써 주세요'}
      </button>
    </div>
  );
}

export default function ExitNote({ state, code, time, busy, send, control, onAssess }) {
  const { host, players, phase, seconds, problem } = state;
  const live = phase === 'play';
  const sent = players.filter((p) => p.submitted).length;
  return (
    <div className={`ar-match iq ex ${host ? 'is-host' : 'is-student'}`}>
      <div className="ar-stage" key={phase}>
        <div className="ar-row ar-top">
          <strong className="ar-round">{live ? '정리 글 쓰기' : '함께 확인하기'}</strong>
          {live && <><div className="ar-timer"><i style={{ width: `${Math.min(100, (time / seconds) * 100)}%` }} /></div>
            <b className={`ar-clock ${time < 11 ? 'urgent' : ''}`}>{pad(Math.floor(time / 60))}:{pad(time % 60)}</b></>}
        </div>
        {live && !host ? <Student {...{ state, code, time, busy, send }} /> : (
          <>
            {host && live && <h2 className="ar-ask">휴대폰에 세 가지를 쓰세요</h2>}
            {!live && problem.answer ? (
              <div className="iq-note"><h3>{problem.prompts[0][1].replace(' 답과 까닭을 함께 쓰세요.', '')}</h3><p>{problem.answer}</p></div>
            ) : null}
            {(host && live) || !problem.answer
              ? <ol className="ex-asks">{problem.prompts.map(([title, ask]) => <li key={title}><b>{title}</b>{ask}</li>)}</ol>
              : <p className="ex-talk"><b>함께 이야기해요</b> {problem.prompts[1][1]}</p>}
          </>
        )}
        {host ? (
          <div className="ar-controls">
            <p className="ar-tip">{live ? `${sent} / ${players.length}명이 냈습니다. 쓴 글은 이 화면에 나오지 않습니다.` : `${sent}명의 글을 평가표에 저장했습니다. 화면 공유를 끄고 여세요.`}</p>
            {live ? <><button type="button" disabled={busy} onClick={() => control('extend')}>+1분</button>
              <button type="button" className="ar-go" disabled={busy} onClick={() => {
                if (!time || sent === players.length || confirm('아직 쓰고 있는 학생이 있습니다. 지금 마감할까요?')) control('reveal');
              }}>마감하고 답 보기</button></>
              : <button type="button" className="ar-go" onClick={onAssess}>평가표 열기</button>}
          </div>
        ) : !live && <p className="ar-tip">{players.find((p) => p.name === state.me)?.submitted ? '쓴 글을 선생님께 보냈습니다.' : '글을 내지 못했습니다. 선생님께 말씀드리세요.'}</p>}
      </div>
      {host && (
        <aside className="ar-ranks">
          <div className="ar-row"><strong>제출 현황</strong><small>{sent} / {players.length}명</small></div>
          <div className="ar-list">{players.map((p) => (
            <div key={p.name} className={p.submitted ? 'sent' : ''}><small /><strong>{p.name}</strong><span>{p.submitted ? '제출함' : live ? '쓰는 중' : '미제출'}</span><b /></div>
          ))}</div>
        </aside>
      )}
    </div>
  );
}
