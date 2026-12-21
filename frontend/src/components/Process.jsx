const STEPS = [
  { title: '만들기', desc: 'Claude, ChatGPT, Cursor처럼 익숙한 AI 도구로 수업 도구를 만듭니다.' },
  { title: '올리기', desc: '링크나 HTML 파일, 사용한 프롬프트를 올리고 학교급과 교과를 고릅니다.' },
  { title: '점검', desc: '개인정보, 외부 전송, 출처 표기를 확인한 뒤 공개됩니다.' },
  { title: '함께 고쳐 쓰기', desc: '다른 선생님이 실행하고 고쳐 올립니다. 원작자 이름은 계속 남습니다.' },
];

export default function Process() {
  return (
    <section id="process" className="process">
      <div className="container section">
        <div className="section__head section__head--center">
          <span className="eyebrow">PROCESS</span>
          <h2>올리는 과정은 네 단계입니다</h2>
        </div>
        <div className="steps">
          <div className="steps__line" aria-hidden="true" />
          <ol>
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span className={`step-num${i === 0 ? ' step-num--on' : ''}`}>{String(i + 1).padStart(2, '0')}</span>
                <strong>{step.title}</strong>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
