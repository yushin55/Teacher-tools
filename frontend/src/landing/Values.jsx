import { useRef } from 'react';
import { GameArt } from '../components/GameArt';
import { useScene } from './useScene';
import Words from './Words';

// 가치 세 가지. 초대형 낱말이 그림 위를 지나가며 색이 뒤집힙니다 (mix-blend-mode: difference).
const VALUES = [
  {
    word: '여유', game: 'case', title: ['준비가 가벼워집니다'],
    desc: '게임을 고르고 대기실을 열면 준비가 끝납니다. 자료를 만들던 시간을 학생을 살피는 데 쓰세요.',
  },
  {
    word: '참여', game: 'relay', title: ['조용한 학생도', '답을 냅니다'],
    desc: '손을 든 한 명이 아니라 모둠마다, 또는 학생마다 답을 냅니다. 서로의 근거를 비교하는 데서 수업이 깊어집니다.',
  },
  {
    word: '안심', game: 'vault', title: ['학생 정보를', '묻지 않습니다'],
    desc: '학생은 별명으로 참여합니다. 선생님들이 올린 자료는 개인정보 입력, 외부 전송, 출처 표기를 점검합니다.',
  },
];

function Value({ value, flip }) {
  const ref = useRef(null);
  useScene(ref, undefined, 'view');
  return (
    <article ref={ref} className={`lp-value${flip ? ' lp-value--flip' : ''}`}>
      <div className="lp-value__art" aria-hidden="true"><GameArt game={value.game} plain /></div>
      <span className="lp-value__word" aria-hidden="true">{value.word}</span>
      <div className="lp-value__copy">
        <Words as="h3" lines={value.title} />
        <p>{value.desc}</p>
      </div>
    </article>
  );
}

export default function Values() {
  return (
    <section id="value" className="lp-values" aria-label="쌤메이드가 주는 가치">
      {VALUES.map((value, i) => <Value key={value.word} value={value} flip={i % 2 === 1} />)}
    </section>
  );
}
