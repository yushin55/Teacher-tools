import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTool } from '../hooks/useTool';
import { usePageTitle } from '../hooks/usePageTitle';
import '../styles/plan.css';

const lines = (n) => Array.from({ length: n }, (_, i) => <i key={i} className="sheet__line" />);

// 팀마다 다르게 나눠 주는 카드 (A4 한 장). 빈칸은 상대에게 물어 채웁니다.
function TeamCards({ team, cards, title }) {
  return (
    <article className="sheet sheet--cards">
      <div className="sheet__top">
        <h1>{team} 카드</h1>
        <p>{title}. 빈칸은 상대 팀에게 영어로 물어 채우세요. 카드를 서로 보여 주지 않습니다.</p>
      </div>
      {cards.map((card) => (
        <section key={card.title}>
          <h2>{card.title}</h2>
          <p>{card.mission}</p>
          <table>
            <thead><tr>{card.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {card.rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={card.columns[i]}>{cell}</td>)}</tr>)}
              {card.facts.map(([name, value]) => <tr key={name}><td colSpan={card.columns.length - 1}>{name}</td><td>{value}</td></tr>)}
            </tbody>
          </table>
          <p className="sheet__note">{card.note}</p>
        </section>
      ))}
      <footer>쌤메이드</footer>
    </article>
  );
}

// 탐구 게임의 마무리 글 (A4 한 장). 따로 걷을 수 있게 이름 칸을 다시 둡니다.
function Report({ report, title }) {
  return (
    <article className="sheet">
      <div className="sheet__top">
        <h1>마무리 글</h1>
        <p className="sheet__name"><span>학년 반</span><span>이름</span></p>
      </div>
      <p className="sheet__q">{title}. 앞에서 본 자료를 근거로 들어 자기 생각을 쓰세요.</p>
      {report.map(({ title: name, help }) => (
        <section key={name}><h2>{name}</h2><p className="sheet__q">{help}</p>{lines(6)}</section>
      ))}
      <footer>쌤메이드</footer>
    </article>
  );
}

function WorksheetHeading({ tool, label }) {
  return (
    <div className="sheet__top">
      <div>
        <h1>{tool.title}</h1>
        <p>{[label, `${tool.level} ${tool.subject}`, tool.standard && `${tool.standard.code} ${tool.standard.area}`].filter(Boolean).join(' · ')}</p>
      </div>
      <p className="sheet__name"><span>학년 반</span><span>모둠</span><span>이름</span></p>
    </div>
  );
}

function PaperWorksheet({ tool, answers }) {
  const { instructions, questions } = tool.worksheet;
  return (
    <article className="sheet sheet--paper">
      <WorksheetHeading tool={tool} label={answers ? '교사용 학습지' : '종이 학습지'} />
      <p className="sheet__instructions">{instructions}</p>
      <ol className="sheet__problems">
        {questions.map(({ prompt, answer }) => (
          <li key={prompt}>
            <p className="sheet__q">{prompt}</p>
            {answers ? <p className="sheet__a">{answer}</p> : lines(4)}
          </li>
        ))}
      </ol>
      <footer>쌤메이드</footer>
    </article>
  );
}

function GameRecord({ tool, answers }) {
  const { lesson } = tool;
  const question = tool.memo?.split(' 정리 질문 · ')[1];
  return (
    <>
      <article className="sheet sheet--record">
        <WorksheetHeading tool={tool} label={answers ? '교사용 게임 기록지' : '게임 기록지'} />

        <section>
          <h2>시작하기 전에</h2>
          <p className="sheet__q">{lesson.warmup}</p>
          {lines(2)}
        </section>

        <section>
          <h2>이번 게임에서 쓸 개념</h2>
          <dl className="sheet__concepts">
            {lesson.concepts.map(({ term, text }) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}
          </dl>
        </section>

        <section className="sheet__grow">
          <h2>게임하며 적기</h2>
          <table>
            <thead><tr><th>{lesson.report ? '단계' : '라운드'}</th>{lesson.sheet.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {Array.from({ length: lesson.sheet.rows }, (_, i) => (
                <tr key={i}><th>{i + 1}</th>{lesson.sheet.columns.map((c) => <td key={c} />)}</tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h2>정리 문제</h2>
          <p className="sheet__q">{lesson.check.q}</p>
          {answers ? <p className="sheet__a">{lesson.check.a}</p> : lines(2)}
        </section>

        {question && (
          <section>
            <h2>함께 이야기해요</h2>
            <p className="sheet__q">{question}</p>
            {lines(2)}
          </section>
        )}
        <footer>쌤메이드</footer>
      </article>
      {lesson.report && <Report report={lesson.report} title={tool.title} />}
    </>
  );
}

export default function SheetPage() {
  const { id } = useParams();
  return <WorksheetPreview key={id} id={id} />;
}

function WorksheetPreview({ id }) {
  const { data: tool, loading, error, reload } = useTool(id, { worksheet: true });
  const [params, setParams] = useSearchParams();
  const [answers, setAnswers] = useState(false);
  usePageTitle(tool && `${tool.title} 학습지`);

  if (loading || error || !tool) {
    return (
      <div className="container page">
        <div className="empty">
          <strong>{loading ? '학습지를 불러오고 있습니다' : error?.message || '이 게임에는 학습지가 없습니다'}</strong>
          {!loading && error?.status !== 404 && <button type="button" className="btn btn--line btn--sm" onClick={reload}>다시 시도</button>}
          {!loading && <Link to={`/tools/${id}`} className="btn btn--line btn--sm">게임 소개로</Link>}
        </div>
      </div>
    );
  }

  const cards = Object.entries(tool.lesson?.cards || {});
  const choices = [
    ...(tool.worksheet ? [['paper', '종이 학습지']] : []),
    ...(tool.lesson ? [['record', '게임 기록지']] : []),
    ...cards.map(([team]) => [`card-${team}`, `${team} 카드`]),
  ];
  const requested = params.get('type');
  const type = choices.some(([value]) => value === requested) ? requested : choices[0][0];
  const isCard = type.startsWith('card-');
  const printCards = isCard ? cards.filter(([team]) => type === `card-${team}`) : cards;

  return (
    <div className="sheet-page">
      <header className="sheet-bar">
        <Link to={`/tools/${id}`}>게임 소개</Link>
        {choices.length > 1 && <label>인쇄할 자료
          <select value={type} onChange={(e) => {
            setParams({ type: e.target.value }, { replace: true });
            setAnswers(false);
          }}>
            {choices.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>}
        {!isCard && <label><input type="checkbox" checked={answers} onChange={(e) => setAnswers(e.target.checked)} /> 풀이 포함 (교사용)</label>}
        <button type="button" className="btn btn--dark btn--sm" onClick={() => window.print()}>학습지 인쇄</button>
      </header>
      {type === 'paper' && <PaperWorksheet tool={tool} answers={answers} />}
      {type === 'record' && <GameRecord tool={tool} answers={answers} />}
      {printCards.map(([team, teamCards]) => <TeamCards key={team} team={team} cards={teamCards} title={tool.title} />)}
    </div>
  );
}
