import AppShot from './AppShot';

// 이용 방법 섹션 오른쪽의 휴대폰 목업. 단계(active)마다 화면과 튀어나온 카드가 바뀝니다.
// 꾸밈용 그림이라 화면 읽기 프로그램에서는 숨깁니다 (설명은 왼쪽 목록에 있음).


function AppBar({ title }) {
  return (
    <div className="ph-bar">
      <span className="ph-bar__back">‹</span>
      <strong>{title}</strong>
      <span />
    </div>
  );
}

function Check() {
  return <span className="ph-check">✓</span>;
}

// ---------------- 휴대폰 화면 ----------------

const screens = [
  // 01 올리기: 자료 올리기 폼
  <div className="ph-screen" key="upload">
    <AppBar title="자료 올리기" />
    <div className="ph-form">
      <label>제목</label>
      <div className="ph-field">분수 피자 나누기</div>
      <label>학교급</label>
      <div className="ph-seg">
        <span className="is-on">초등</span>
        <span>중학교</span>
        <span>고등학교</span>
      </div>
      <label>실행 파일</label>
      <div className="ph-file">
        <span className="ph-file__icon">HTML</span>
        <span>
          <strong>fraction-pizza.html</strong>
          <small>12.4KB · 올라감</small>
        </span>
      </div>
      <label>한 줄 설명</label>
      <div className="ph-lines">
        <i style={{ width: '92%' }} />
        <i style={{ width: '78%' }} />
        <i style={{ width: '64%' }} />
      </div>
    </div>
    <div className="ph-cta">올리기</div>
  </div>,

  // 02 점검: 공개 전 점검 결과
  <div className="ph-screen" key="review">
    <AppBar title="공개 전 점검" />
    <div className="ph-review">
      <div className="ph-review__head">
        <strong>분수 피자 나누기</strong>
        <span className="ph-badge">통과</span>
      </div>
      {[
        ['개인정보', '학생을 알아볼 수 있는 정보를 받지 않아요'],
        ['외부 전송', '입력 내용을 바깥으로 보내지 않아요'],
        ['출처 표기', '사용한 자료의 출처를 밝혔어요'],
      ].map(([title, desc]) => (
        <div className="ph-row" key={title}>
          <Check />
          <span>
            <strong>{title}</strong>
            <small>{desc}</small>
          </span>
        </div>
      ))}
      <div className="ph-note">모두 통과했어요. 올리면 바로 공개됩니다.</div>
    </div>
  </div>,

  // 03 공유하기
  <div className="ph-screen" key="share">
    <AppBar title="분수 피자 나누기" />
    <div className="ph-hero">
      <AppShot app="pizza" />
    </div>
    <p className="ph-label">초등 · 수학</p>
    <p>피자를 같은 크기로 나눠 두 분수의 크기를 비교해 보세요.</p>
    <div className="ph-cta">공유 링크 복사</div>
  </div>,
];

// ---------------- 튀어나온 카드 ----------------

const pops = [
  <div className="ph-pop ph-pop--card" key="upload">
    <div className="ph-pop__thumb">
      <AppShot app="pizza" />
    </div>
    <span>
      <small>초등 · 수학 · 예시 선생님</small>
      <strong>분수 피자 나누기</strong>
    </span>
  </div>,

  <div className="ph-pop" key="review">
    <span className="ph-pop__ok">✓</span>
    <span>
      <strong>공개됐어요</strong>
      <small>다른 선생님이 바로 실행할 수 있어요</small>
    </span>
  </div>,

  <div className="ph-pop" key="share">
    <span className="ph-pop__ok ph-pop__ok--dark">✓</span>
    <span>
      <small>공유 링크를 복사했습니다</small>
      <strong>분수 피자 나누기 · 예시 선생님</strong>
    </span>
  </div>,
];

export default function ProcessPhone({ active }) {
  return (
    <div className="phone-wrap" aria-hidden="true">
      <div className="phone">
        <div className="phone__screen">
          <div className="phone__status">
            <span>9:41</span>
            <span className="phone__island" />
            <span>●●●</span>
          </div>
          {screens.map((screen, i) => (
            <div key={i} className={`phone__layer${i === active ? ' is-active' : ''}`}>
              {screen}
            </div>
          ))}
        </div>
        {pops.map((pop, i) => (
          <div key={i} className={`phone__pop${i === active ? ' is-active' : ''}`}>
            {pop}
          </div>
        ))}
      </div>
    </div>
  );
}
