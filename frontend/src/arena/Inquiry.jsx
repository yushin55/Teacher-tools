import { useEffect, useRef, useState } from 'react';
import './inquiry.css';

// 기록이 남는 탐구 게임의 진행 화면. 사건과 채점은 서버(inquiry.py, inquiry_cases.py)가 맡습니다.
const SHORTEST = 15;
const LONGEST = 500;
const pad = (n) => String(n).padStart(2, '0');
const tidy = (t) => t.trim().replace(/\s+/g, ' ');

// 꺾은선·막대그래프. 세로축이 0 에서 시작하지 않으면(base) 축에 그 값을 그대로 적습니다
function Chart({ of }) {
  const { kind, labels, values, unit, base } = of;
  const W = 320, H = 170, left = 40, floor = 140, top = 24;
  const high = Math.max(...values), span = (high - base) || 1;
  const x = (i) => left + (i + 0.5) * ((W - left) / values.length);
  const y = (v) => floor - ((v - base) / span) * (floor - top);
  return (
    <svg className="iq-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={labels.map((l, i) => `${l} ${values[i]}${unit}`).join(', ')}>
      <path className="iq-axis" d={`M${left} ${top - 8}V${floor}H${W}`} />
      <text x={left - 6} y={floor + 4} textAnchor="end">{base}</text>
      {kind === 'line' && <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />}
      {values.map((v, i) => (
        <g key={labels[i]}>
          {kind === 'line' ? <circle cx={x(i)} cy={y(v)} r="4.5" /> : <rect x={x(i) - 20} y={y(v)} width="40" height={floor - y(v)} />}
          <text x={x(i)} y={y(v) - 9} textAnchor="middle" className="iq-value">{v}</text>
          <text x={x(i)} y={floor + 20} textAnchor="middle">{labels[i]}</text>
        </g>
      ))}
      <text x={left - 6} y={top - 4} textAnchor="end">{unit}</text>
    </svg>
  );
}

function Body({ of }) {
  if (of.kind === 'text') return <blockquote>{of.body}</blockquote>;
  if (of.kind !== 'table') return <Chart of={of} />;
  return (
    <table>
      <thead><tr>{of.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{of.rows.map((row) => <tr key={row[0]}>{row.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
    </table>
  );
}

function Evidence({ list, fresh, cards, onPick, locked }) {
  return (
    <ol className={`iq-evidence is-${list.length}`}>
      {list.map((e, i) => (
        <li key={e.title} className={`iq-card is-${e.kind}${fresh.includes(i) ? ' is-fresh' : ''}${cards?.includes(i) ? ' is-on' : ''}`}>
          <header><b>자료 {i + 1}</b><strong>{e.title}</strong>{fresh.includes(i) && <em>새 자료</em>}</header>
          <Body of={e} />
          <footer>{e.source}</footer>
          {onPick && (
            <button type="button" aria-pressed={cards.includes(i)} disabled={locked || (!cards.includes(i) && cards.length === 3)} onClick={() => onPick(i)}>
              {cards.includes(i) ? '근거로 쓰는 중' : '근거로 쓰기'}
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}

export function Writing({ label, help, value, onChange, locked, shortest = SHORTEST }) {
  const size = tidy(value).length;
  return (
    <label className="iq-write">
      <b>{label}</b>{help && <span>{help}</span>}
      <textarea rows={4} maxLength={LONGEST} value={value} disabled={locked} onChange={(e) => onChange(e.target.value)} />
      <small>{size < shortest ? `${shortest - size}자 더 써 주세요` : `${size} / ${LONGEST}자`}</small>
    </label>
  );
}

// 학생이 앞에서 쓴 글. 마무리 글을 쓸 때 다시 봅니다
function Mine({ mine, options }) {
  const rows = [[1, '첫 판단'], [2, '새 자료를 본 뒤'], [3, '반론에 한 답']].filter(([n]) => mine[n]);
  if (!rows.length) return null;
  return (
    <details className="iq-mine"><summary>내가 앞에서 쓴 글 보기</summary>
      {rows.map(([n, name]) => <p key={n}><b>{name}{n < 3 && ` · ${options[mine[n].pick]}`}</b> {mine[n].text}</p>)}
    </details>
  );
}

const EMPTY = { pick: null, cards: [], texts: ['', '', ''] };

function Student({ state, code, time, busy, send }) {
  const { index, problem, me, players, mine = {}, given } = state;
  const { options, evidence, fresh, report } = problem;
  const sent = !!players.find((p) => p.name === me)?.submitted;
  const slot = `inquiry:${code}:${me}:${index}`;
  const [draft, setDraft] = useState(() => {
    const kept = JSON.parse(sessionStorage.getItem(slot) || 'null');
    return kept ?? { ...EMPTY, pick: index === 2 ? mine[1]?.pick ?? null : null };
  });
  useEffect(() => { sessionStorage.setItem(slot, JSON.stringify(draft)); }, [slot, draft]);
  const change = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const need = index === 4 ? 3 : 1;
  const texts = draft.texts.slice(0, need).map(tidy);
  const ready = texts.every((t) => t.length >= SHORTEST) && (index === 4 || draft.pick !== null) && (index > 2 || draft.cards.length > 0);
  const locked = sent || busy || !time;
  const submit = () => send('note', { pick: index === 4 ? null : draft.pick, cards: index < 3 ? draft.cards : [], texts });
  // 시간이 다 되면 쓰던 글을 저절로 냅니다. 서버는 마감 뒤 3초까지 받습니다
  const tried = useRef(false);
  useEffect(() => {
    if (time <= 1 && ready && !sent && !busy && !tried.current) { tried.current = true; submit(); }
    if (time > 5) tried.current = false;
  });
  const write = (n) => (v) => change({ texts: draft.texts.map((t, i) => (i === n ? v : t)) });
  const kept = index === 2 && mine[1] ? draft.pick === mine[1].pick : null;
  if (sent) return <div className="iq-sent"><h3>제출했습니다</h3><p>모두 낼 때까지 자료를 다시 살펴보세요.</p><Evidence list={evidence} fresh={fresh} /></div>;

  return (
    <div className="iq-desk">
      {index === 3 ? (
        <>
          <figure className="iq-letter"><figcaption>다른 의견이 도착했습니다 · {options[given.pick]}</figcaption><blockquote>{given.text}</blockquote></figure>
          <div className="iq-choice" role="group" aria-label="답하는 방법">
            {['일부 받아들인다', '반박한다'].map((o, i) => <button type="button" key={o} aria-pressed={draft.pick === i} disabled={locked} onClick={() => change({ pick: i })}>{o}</button>)}
          </div>
          <Writing label="답하는 글" help="상대의 말에서 맞는 부분과 어긋나는 부분을 자료로 짚어 주세요." value={draft.texts[0]} onChange={write(0)} locked={locked} />
          <details className="iq-mine"><summary>자료 다시 보기</summary><Evidence list={evidence} fresh={[]} /></details>
        </>
      ) : index === 4 ? (
        <>
          {report.map(([label, help], n) => <Writing key={label} {...{ label, help }} value={draft.texts[n]} onChange={write(n)} locked={locked} />)}
          <Mine mine={mine} options={options} />
          <details className="iq-mine"><summary>자료 다시 보기</summary><Evidence list={evidence} fresh={[]} /></details>
        </>
      ) : (
        <>
          <Evidence list={evidence} fresh={fresh} cards={draft.cards} locked={locked}
            onPick={(i) => change({ cards: draft.cards.includes(i) ? draft.cards.filter((c) => c !== i) : [...draft.cards, i] })} />
          <h3>{index === 1 ? '내 판단' : '판단을 그대로 둘까요, 고칠까요?'}</h3>
          <div className="iq-choice" role="group" aria-label="내 판단">
            {options.map((o, i) => <button type="button" key={o} aria-pressed={draft.pick === i} disabled={locked} onClick={() => change({ pick: i })}>{o}{index === 2 && mine[1]?.pick === i && <small>첫 판단</small>}</button>)}
          </div>
          <Writing label={kept === null ? '그렇게 판단한 까닭' : kept ? '그대로 둔 까닭' : '생각을 바꾼 까닭'}
            help="고른 자료의 어느 부분이 근거인지 써 주세요." value={draft.texts[0]} onChange={write(0)} locked={locked} />
        </>
      )}
      <button type="button" className="ar-go iq-send" disabled={locked || !ready} onClick={submit}>
        {!time ? '시간이 끝났습니다' : busy ? '제출 중' : ready ? '제출하기' : index < 3 && !draft.cards.length ? '근거로 쓸 자료를 골라 주세요' : index < 4 && draft.pick === null ? '하나를 골라 주세요' : '글을 더 써 주세요'}
      </button>
    </div>
  );
}

function Tally({ options, counts, total }) {
  return (
    <ul className="iq-tally">{options.map((o, i) => (
      <li key={o}><span>{o}</span><i style={{ '--part': total ? counts[i] / total : 0 }} /><b>{counts[i]}</b></li>
    ))}</ul>
  );
}

export default function Inquiry({ state, code, time, busy, send, control, ranks }) {
  const { problem, host, index, total, players, phase, seconds, feedback } = state;
  const { stage, role, question, options, evidence, fresh, counts, moved } = problem;
  const live = phase === 'play';
  const sent = players.filter((p) => p.submitted).length;
  return (
    <div className={`ar-match iq ${host ? 'is-host' : 'is-student'}`}>
      <div className="ar-stage" key={`${phase}${index}`}>
        <div className="ar-row ar-top">
          <strong className="ar-round"><b>{index}</b> / 4 {stage}</strong>
          {live && <><div className="ar-timer"><i style={{ width: `${Math.min(100, (time / seconds) * 100)}%` }} /></div>
            <b className={`ar-clock ${time < 11 ? 'urgent' : ''}`}>{pad(Math.floor(time / 60))}:{pad(time % 60)}</b></>}
        </div>
        <div className="iq-ask"><span>{role}</span><h2>{question}</h2></div>
        {live ? (host ? <Evidence list={evidence} fresh={fresh} /> : <Student key={index} {...{ state, code, time, busy, send }} />) : (
          <div className="iq-result">
            {counts && <Tally options={options} counts={counts} total={counts.reduce((a, b) => a + b, 0)} />}
            {index === 2 && <p className="iq-moved">{moved ? `새 자료를 보고 ${moved}${state.mode === 'team' ? '모둠' : '명'}이 생각을 바꿨습니다` : '생각을 바꾼 사람이 없습니다'}</p>}
            <div className="iq-note"><h3>함께 살펴보기</h3><p>{feedback}</p></div>
          </div>
        )}
        {host ? (
          <div className="ar-controls">
            <p className="ar-tip">{live ? `${sent} / ${players.length} 제출했습니다. 의견에는 점수가 없고, 의견에 맞는 자료를 고르면 점수를 얻습니다.` : '학생이 쓴 글은 평가표에 저장했습니다. 이 화면에는 나오지 않습니다.'}</p>
            {live ? <><button type="button" disabled={busy} onClick={() => control('extend')}>+30초</button>
              <button type="button" className="ar-go" disabled={busy} onClick={() => {
                if (!time || sent === players.length || confirm('아직 쓰고 있는 학생이 있습니다. 지금 마감할까요?')) control('reveal');
              }}>마감하고 함께 보기</button></>
              : <button type="button" className="ar-go" disabled={busy} onClick={() => control('next')}>{index === total ? '마치기' : index === 4 ? '교과서 확인 문제로' : '다음 단계'}</button>}
          </div>
        ) : !live && <p className="ar-tip">선생님이 다음 단계로 넘어갈 때까지 기다려 주세요.</p>}
      </div>
      {host && ranks}
    </div>
  );
}
