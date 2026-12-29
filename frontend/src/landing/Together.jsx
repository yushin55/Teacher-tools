import { Link } from 'react-router-dom';

// 학생 기기로 하는 실시간 대전. 그림은 시험 서버에서 여섯 모둠으로 진행한 '좌표 섬 탐사대'의 실제 화면입니다.
export default function Together() {
  return (
    <section className="lp-live" data-game="atoll" aria-labelledby="live-title">
      <div className="lp-wrap">
        <div className="lp-live__copy">
          <h2 id="live-title">학생 기기가 있으면<br />모두가 답을 냅니다</h2>
          <p>화면의 QR을 찍고 별명만 적으면 들어옵니다. 모둠전은 열두 팀, 개인전은 마흔 명까지 함께합니다.</p>
          <p>앱을 설치하거나 가입하지 않습니다. 기기가 없으면 교실 화면 하나로도 할 수 있습니다.</p>
        </div>
        <div className="lp-live__screens">
          <img src="/landing/live.webp" width="1280" height="800" loading="lazy" alt="교실 화면. 좌표평면 위 등대 단서와 모둠별 제출 상황이 보인다" />
          <img src="/landing/phone.webp" width="390" height="800" loading="lazy" alt="학생 휴대폰 화면. 같은 문제의 답을 고르고 있다" />
        </div>
      </div>
    </section>
  );
}

// 교과서 PDF로 문제 바꾸기. 지면(textbook.webp)은 직접 만든 예시이고, 게임 화면(textbook-game.webp)은 그 지면을 읽힌 뒤 시작한 실제 화면입니다.
// 숫자는 지면 안에서 식이 놓인 자리 (왼쪽, 위, 폭 %)
const FOUND = [[6, 74.1, 10.4], [58.2, 19.8, 11.5], [58.2, 29.2, 11.6], [58.2, 38.9, 11.5], [58.2, 48.4, 10.3]];

export function Textbook() {
  return (
    <section className="lp-wrap lp-book" aria-labelledby="book-title">
      <div className="lp-book__copy">
        <h2 id="book-title">우리 반 교과서로<br />문제를 바꿉니다</h2>
        <div>
          <p>교과서 PDF를 올리고 쪽 범위를 고르면 그 안의 내용이 게임 문제가 됩니다. 적용하기 전에 선생님이 직접 확인하고 고칠 수 있습니다.</p>
          <p>PDF 파일은 선생님 브라우저에서만 읽고 올리지 않습니다. 교과서 연동을 지원하는 게임에서 쓸 수 있습니다.</p>
        </div>
      </div>
      <figure>
        <div className="lp-book__page">
          <img src="/landing/textbook.webp" loading="lazy" alt="직접 만든 수학 교과서 예시 42쪽과 43쪽. 계산식 다섯 개에 표시가 되어 있다" />
          {FOUND.map(([x, y, w]) => <mark key={`${x}-${y}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%` }} />)}
        </div>
        <figcaption>42쪽과 43쪽에서 계산식 다섯 개를 찾아</figcaption>
      </figure>
      <figure>
        <img src="/landing/textbook-game.webp" width="1280" height="800" loading="lazy" alt="찾은 식으로 만든 셈 대장간의 첫 문제 화면" />
        <figcaption>셈 대장간의 다섯 라운드로 만들었습니다</figcaption>
      </figure>
    </section>
  );
}

// 혼자 쓰기 시작해 학교로 넓히는 길
export function Adopt() {
  return (
    <section id="adopt" className="lp-wrap lp-adopt" aria-labelledby="adopt-title">
      <h2 id="adopt-title">결재 올리기 전에<br />확인할 것은 세 가지</h2>
      <div>
        <dl>
          <div><dt>준비물</dt><dd>교실 TV와 선생님 컴퓨터 한 대. 학생 기기는 있을 때만 씁니다.</dd></div>
          <div><dt>학생 정보</dt><dd>가입 없이 별명으로 참가합니다. 이름과 연락처를 묻지 않습니다.</dd></div>
          <div><dt>비용</dt><dd>베타 기간에는 모든 기능이 무료입니다.</dd></div>
        </dl>
        <p className="lp-adopt__go">
          <Link to="/plans" className="btn btn--dark">도입 안내 보기</Link>
          <Link to="/upload">직접 만든 게임 올리기</Link>
          <Link to="/kit">자리 바꾸기, 타이머 같은 수업 도구</Link>
        </p>
      </div>
    </section>
  );
}
