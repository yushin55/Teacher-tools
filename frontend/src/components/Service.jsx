const SERVICES = [
  {
    title: '바로 실행',
    desc: '설치 없이 브라우저에서 열립니다. 수업 화면에 띄우거나 링크로 학생에게 나눠 주세요.',
  },
  {
    title: '프롬프트 공유',
    desc: '만들 때 쓴 프롬프트를 결과물과 함께 올립니다. 어떻게 만들었는지 그대로 볼 수 있습니다.',
  },
  {
    title: '리믹스',
    desc: '프롬프트를 우리 학년과 교과에 맞게 고쳐 새 버전으로 올립니다. 원작자 이름은 함께 남습니다.',
  },
  {
    title: '공개 전 점검',
    desc: '학생 개인정보를 받는지, 외부로 보내는지, 출처를 밝혔는지 확인한 뒤 공개합니다.',
  },
];

export default function Service() {
  return (
    <section id="service" className="section container">
      <div className="section__head">
        <div>
          <span className="eyebrow">SERVICE</span>
          <h2>
            선생님의 수업 도구가
            <br />
            다른 교실로 이어지는 방법
          </h2>
        </div>
        <p className="section__desc">
          혼자 만들고 혼자 쓰던 수업 도구를 다른 선생님과 실행하고, 공유하고, 고쳐 쓸 수 있게 합니다.
        </p>
      </div>
      <div className="svc-grid">
        {SERVICES.map((svc, i) => (
          <div key={svc.title} className="svc">
            <span className="svc__num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{svc.title}</h3>
            <span className="svc__line" />
            <p>{svc.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
