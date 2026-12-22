import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useScrollFrame } from '../hooks/useReveal';
import { GameArt } from './GameArt';
import '../styles/classPreview.css';

const steps = [
  ['게임 선택', '수업에 맞는 게임을 찾아요', '학교급과 교과로 게임을 찾고, 표지를 눌러 소개와 규칙 영상을 확인하세요.'],
  ['진행 설정', '우리 반에 맞게 준비해요', '게임 입장에서 모둠전이나 개인전을 고르고 제한 시간을 정하세요. 학생 기기가 없으면 교실 화면을 선택하세요.'],
  ['학생 참여', '대기실에 모두 모여요', '화면에 뜬 QR이나 참가 코드를 공유하세요. 모둠전은 대표 한 명씩, 개인전은 각자 별명으로 참가합니다.'],
  ['결과 공개', '풀이를 함께 돌아봐요', '라운드가 끝나면 정답과 점수를 공개하세요. 모둠마다 어떤 단서를 활용했는지 이야기해 보세요.'],
];

function Preview({ index }) {
  return <div className="class-demo" aria-hidden="true">
    <div className="class-demo__bar"><b>쌤메이드</b><span>수업 예시　/　0{index+1}</span></div>
    <div className="class-demo__screen" key={index}>
      {index === 0 && <>
        <small>교실 전략 게임</small>
        <div className="class-demo__games">
          {['vault','case','market'].map((game,i) => <div key={game}>
            <GameArt game={game} plain/><b>{['삼색 금고','종이 울린 뒤','마지막 종가'][i]}</b>
          </div>)}
        </div>
        <strong>게임 입장 →</strong>
      </>}
      {index === 1 && <>
        <small>삼색 금고 · 진행 설정</small>
        <div className="class-demo__options"><b>모둠전</b><span>개인전</span><span>교실 화면</span></div>
        <div className="class-demo__options"><span>1분</span><b>90초</b><span>3분</span><span>5분</span></div>
        <strong>대기실 열기 →</strong>
      </>}
      {index === 2 && <>
        <small>삼색 금고 · 참가 코드 예시</small>
        <b className="class-demo__code">482 731</b>
        <div className="class-demo__options"><span>별빛 ✓</span><span>파도 ✓</span><span>새싹 ✓</span></div>
        <strong>게임 시작 ▶</strong>
      </>}
      {index === 3 && <>
        <small>삼색 금고 · 1라운드 결과</small>
        <div className="class-demo__cards"><b>● 2</b><b>▲ 3</b><b>■ 5</b></div>
        <b>합 10　·　색 3가지　·　도형 3가지</b>
        <div className="class-demo__options"><span>별빛 10점</span><span>파도 10점</span><span>새싹 0점</span></div>
      </>}
    </div>
  </div>;
}

export default function FeaturedPin() {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const update = useCallback((el, rect, vh) => {
    if (rect.height <= vh || getComputedStyle(el.firstElementChild).position !== 'sticky') return;
    const step = Math.floor(-rect.top / (rect.height - vh) * steps.length);
    setIndex(Math.max(0, Math.min(steps.length - 1, step)));
  }, []);
  useScrollFrame(ref, update);

  function select(i) {
    const el = ref.current;
    const rect = el.getBoundingClientRect();
    if (getComputedStyle(el.firstElementChild).position === 'sticky') {
      window.scrollBy({top: rect.top + (rect.height - window.innerHeight) * (i + .5) / steps.length, behavior: 'instant'});
    }
    setIndex(i);
  }

  return <section ref={ref} className="class-tour" aria-labelledby="tour-title">
    <div className="class-tour__frame">
      <div className="container class-tour__grid">
        <div className="class-tour__copy">
          <span className="eyebrow">쌤메이드 수업 미리보기</span>
          <h2 id="tour-title">게임 선택부터<br/>결과 공개까지</h2>
          <div className="class-tour__tabs" role="group" aria-label="수업 단계">
            {steps.map(([label], i) => <button type="button" key={label} onClick={()=>select(i)} aria-pressed={index===i}>
              <small>0{i+1}</small>{label}
            </button>)}
          </div>
          <div className="class-tour__text">
            <h3>{steps[index][1]}</h3><p>{steps[index][2]}</p>
          </div>
          <Link className="btn btn--dark" to="/main">게임 둘러보기 →</Link>
        </div>
        <Preview index={index}/>
      </div>
    </div>
  </section>;
}
