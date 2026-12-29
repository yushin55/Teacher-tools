import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons';
import Classroom from './Classroom';
import StepShot from './StepShot';
import { useScene } from './useScene';
import { useStepSnap } from './useStepSnap';

// 한 교실에서 '셈 대장간' 수업 한 판이 이어지는 3D 장면입니다 (tools/covers/scenesLanding.js).
// 그림 속 화면은 모두 예시 지면(textbook.webp)의 식으로 문제를 바꿔 실제로 진행한 화면입니다.

const STEPS = [
  {
    name: '찾기', image: 'find', alt: '교과별 게임 카드가 빼곡한 분류장 앞에서 혼합 계산 진도에 맞는 셈 대장간 카드가 떠오른 모습',
    title: ['오늘 진도에 맞는', '게임을 찾고'],
    desc: '학교급과 교과, 2022 개정 교육과정 성취기준으로 찾습니다. 규칙은 짧은 영상으로 먼저 확인하세요.',
  },
  {
    name: '맞추기', image: 'match', alt: '펼친 수학 교과서에서 식 6 + 3 × 7이 숫자 블록으로 솟아올라, 그 식으로 문제가 바뀐 교실 앞 게임 화면으로 이어지는 모습',
    title: ['우리 반 교과서로', '문제를 바꾸고'],
    desc: '교과서 PDF를 올리고 쪽 범위를 고르면, 그 범위의 내용이 게임 문제로 바뀝니다. 적용하기 전에 선생님이 직접 확인하고 고칠 수 있습니다.',
    note: '교과서 연동을 지원하는 게임에서 쓸 수 있습니다. PDF 파일은 선생님 기기에서만 읽습니다.',
  },
  {
    name: '모이기', image: 'join', alt: 'QR 코드와 여섯 자리 참가 코드가 뜬 교실 화면을 향해 학생 여섯 명이 참가를 마친 휴대폰을 들어 올린 모습',
    title: ['QR 하나로', '모두 모여서'],
    desc: '학생은 참가 코드와 별명만 입력합니다. 모둠전은 열두 팀, 개인전은 마흔 명까지 함께합니다.',
  },
  {
    name: '돌아보기', image: 'result', alt: '정답과 점수가 공개된 교실 화면을 보며 학생들이 손을 들고, 책상 위에는 모둠마다 얻은 점수만큼 쌓기나무가 쌓인 모습',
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
            {STEPS.map(({ name, image }, i) => <StepShot key={name} name={image} on={i === active} next={i === active + 1} />)}
          </div>
          <ol className="lp-steps__list">
            {STEPS.map((step, i) => (
              <li key={step.name} className={i === active ? 'is-on' : ''}>
                <span className="lp-steps__name">{step.name}</span>
                <h3>{step.title[0]}<br />{step.title[1]}</h3>
                <p>{step.desc}</p>
                {step.note && <small>{step.note}</small>}
                <img className="lp-steps__shot" src={`/landing/step-${step.image}.webp`} alt={step.alt} width="1600" height="900" loading="lazy" decoding="async" />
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
