// 기본 게임의 진행 방법·점수·배우는 내용. 글은 backend/app/game_details.py 에 있습니다.
// 어떤 게임인지 소개하는 글(about.story)은 화면마다 놓이는 자리가 달라 여기서 그리지 않습니다.
export default function GameAbout({ tool, scoring = true }) {
  const { about } = tool;
  if (!about) return null;
  return (
    <section className="game-about">
      <h3>이렇게 진행해요</h3>
      <ol>{about.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      {scoring && <dl>
        <div><dt>점수</dt><dd>{about.score}</dd></div>
        <div><dt>배우는 내용</dt><dd>{about.learn}</dd></div>
      </dl>}
    </section>
  );
}
