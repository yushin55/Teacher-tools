import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons';
import Classroom from './Classroom';
import Textbook from './Textbook';
import { useScene } from './useScene';
import { useStepSnap } from './useStepSnap';

// 화면은 모두 실제 실행 화면을 캡처한 것입니다 (frontend/public/landing).
const shot = (name) => `/landing/${name}.webp`;

const STEPS = [
  {
    name: '찾기', image: 'find', alt: '교실 게임 자료실에서 수학 게임을 고르는 화면',
    title: ['오늘 진도에 맞는', '게임을 찾고'],
    desc: '학교급과 교과, 2022 개정 교육과정 성취기준으로 찾습니다. 규칙은 짧은 영상으로 먼저 확인하세요.',
  },
  {
    name: '맞추기', Visual: Textbook,
    title: ['우리 반 교과서로', '문제를 바꾸고'],
    desc: '교과서 PDF를 올리고 쪽 범위를 고르면, 그 범위의 내용이 게임 문제로 바뀝니다. 적용하기 전에 선생님이 직접 확인하고 고칠 수 있습니다.',
    note: '교과서 연동을 지원하는 게임에서 쓸 수 있습니다. PDF 파일은 선생님 기기에서만 읽습니다.',
  },
  {
    name: '모이기', image: 'lobby', alt: 'QR 코드와 여섯 자리 참가 코드가 뜬 대기실 화면', phone: true,
    title: ['QR 하나로', '모두 모여서'],
    desc: '학생은 참가 코드와 별명만 입력합니다. 모둠전은 열두 팀, 개인전은 마흔 명까지 함께합니다.',
  },
  {
    name: '돌아보기', image: 'reveal', alt: '정답과 모둠별 점수가 공개된 화면',
    title: ['결과를 보며', '함께 돌아봅니다'],
    desc: '정답과 점수가 한 화면에 열립니다. 어떤 단서로 풀었는지 이야기하며 수업을 마무리하세요.',
  },
];

export default function Solution() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const onChange = useCallback((t) => setActive(Math.round(t * (STEPS.length - 1))), []);
  useScene(ref, onChange);
  useStepSnap(ref, '.lp-steps__list > li', '.lp-steps__device');

  return (
    <section id="service" className="lp-solution">
      <Classroom />
      <div className="lp-dark lp-dark-zone">
        <div ref={ref} className="lp-steps">
          <div className="lp-steps__device" aria-hidden="true">
            <div className="lp-board">
              {STEPS.map(({ name, image, Visual }, i) => (Visual
                ? <Visual key={name} on={i === active} />
                : <img key={name} src={shot(image)} alt="" className={i === active ? 'is-on' : ''} />
              ))}
            </div>
            <div className={`lp-phone${STEPS[active].phone ? ' is-on' : ''}`}>
              <img src={shot('phone')} alt="" decoding="async" />
            </div>
          </div>
          <ol className="lp-steps__list">
            {STEPS.map((step, i) => (
              <li key={step.name} className={i === active ? 'is-on' : ''}>
                <span className="lp-steps__name">{step.name}</span>
                <h3>{step.title[0]}<br />{step.title[1]}</h3>
                <p>{step.desc}</p>
                {step.note && <small>{step.note}</small>}
                {step.Visual ? <step.Visual className="lp-steps__shot" />
                  : <img className="lp-steps__shot" src={shot(step.image)} alt={step.alt} loading="lazy" decoding="async" />}
                {i === STEPS.length - 1 && (
                  <Link to="/main" className="lp-btn lp-btn--gold">게임 둘러보기 <ArrowRightIcon size={18} /></Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
