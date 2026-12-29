import { Link } from 'react-router-dom';

// 게임 앞뒤가 수업으로 이어지는 모습. 그림은 '안개섬 연구소'의 실제 첫 화면, 진행 화면, 정리 화면, 활동지입니다 (public/landing/hour-*.webp).
const PARTS = [
  ['도입', '5분', '질문으로 엽니다', '게임을 켜면 오늘 쓸 개념을 묻는 질문이 먼저 나옵니다. 읽고 이야기한 뒤 1라운드를 시작합니다.',
    'hour-intro', '안개섬 연구소의 첫 화면. 무거운 통나무는 뜨는데 쇠못은 왜 가라앉을까요라는 질문과 밀도의 뜻이 보인다'],
  ['게임', '15분', '개념을 써야 점수가 납니다', '밀도를 계산해야 어떤 시료가 뜰지 알 수 있습니다. 시료를 적게 쓰고 맞힐수록 점수가 높습니다.',
    'hour-play', '안개섬 연구소의 진행 화면. 시료 둘이 수조에 들어가 하나는 뜨고 하나는 가라앉았다'],
  ['정리', '10분', '틀린 라운드로 닫습니다', '놓친 라운드의 정답과 정리 문제가 마지막 화면에 모입니다. 답은 선생님이 누를 때 열립니다.',
    'hour-recap', '안개섬 연구소의 정리 화면. 다시 볼 라운드와 정리 문제가 보인다'],
];

export default function ClassHour() {
  return (
    <section id="service" className="lp-wrap lp-hour" aria-labelledby="hour-title">
      <h2 id="hour-title">게임을 켜면 한 차시가 이어집니다</h2>
      {PARTS.map(([part, time, title, text, img, alt]) => (
        <div className="lp-hour__row" key={part}>
          <div>
            <p className="lp-hour__time"><strong>{part}</strong> {time}</p>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
          <img src={`/landing/${img}.webp`} width="1280" height="720" loading="lazy" alt={alt} />
        </div>
      ))}
      <div className="lp-hour__row lp-hour__row--paper">
        <div>
          <p className="lp-hour__time"><strong>활동지</strong> A4 한 장</p>
          <h3>종이로도 남습니다</h3>
          <p>라운드마다 계산한 값과 근거를 적는 활동지가 게임마다 한 장씩 있습니다.</p>
          <p><Link to="/tools/studio-lab/sheet">안개섬 연구소 활동지 열어 보기</Link></p>
        </div>
        <span><img src="/landing/hour-sheet.webp" loading="lazy" alt="안개섬 연구소 활동지. 라운드마다 넣은 시료의 밀도와 결과를 적는 표가 있다" /></span>
      </div>
    </section>
  );
}
