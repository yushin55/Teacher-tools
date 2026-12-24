import { useCallback, useRef, useState } from 'react';
import { GameArt } from '../components/GameArt';
import { reducedMotion } from '../hooks/useReveal';
import { ease, useScene } from './useScene';
import Words from './Words';

// 문제 → 해결의 전환. 화면 가장자리에 흩어져 있던 게임들이 스크롤에 따라 한곳으로 모입니다.
//   x, y: 흩어진 자리(화면 가운데 기준 vw, vh)  r: 기울기  s: 크기  d: 떠다니는 정도
const CARDS = [
  ['press', -39, -31, -9, 0.95, 16], ['lab', -14, -39, 6, 0.7, 34], ['atoll', 15, -36, -5, 0.85, 22], ['orbit', 40, -28, 8, 1.05, 12],
  ['council', -45, 2, 7, 0.75, 40], ['forge', 46, 6, -8, 0.8, 38], ['coast', -36, 33, 5, 1.1, 14], ['words', -11, 40, -7, 0.75, 30],
  ['robot', 14, 37, 6, 0.9, 20], ['drawer', 38, 35, -6, 1, 26], ['chain', -29, -17, 12, 0.5, 24], ['signal', 27, 23, -12, 0.5, 24],
];

const LINES = [
  ['좋은 수업 게임은', '이미 많습니다'],
  ['다만 블로그와 단톡방,', '누군가의 노트북에 흩어져 있습니다'],
  ['찾아도 우리 반 진도에 맞는지,', '학생에게 안전한지 알기 어렵습니다'],
];
const STARTS = [0, 0.2, 0.4, 0.6, 0.76]; // 문장 셋, 카드가 모이는 동안, 답이 나오는 지점
const ANSWER = STARTS.length - 1;

export default function Problem() {
  const ref = useRef(null);
  const [phase, setPhase] = useState(() => (reducedMotion() ? ANSWER : 0));
  const onChange = useCallback((t, el) => {
    el.style.setProperty('--g', ease(t, 0.58, 0.84).toFixed(4));
    setPhase(STARTS.findLastIndex((start) => t >= start));
  }, []);
  useScene(ref, onChange);

  return (
    <section id="problem" ref={ref} className="lp-scene lp-problem">
      <div className="lp-pin">
        <div className="lp-scatter" aria-hidden="true">
          {CARDS.map(([game, x, y, r, s, d], i) => (
            <div
              key={game}
              className="lp-scatter__card"
              style={{ '--x': `${x}vw`, '--y': `${y}vh`, '--r': `${r}deg`, '--s': s, '--d': `${d}vh`,
                '--c6': (i % 6) - 2.5, '--w6': Math.floor(i / 6) - 0.5, '--c3': (i % 3) - 1, '--w3': Math.floor(i / 3) - 1.5 }}
            >
              <GameArt game={game} plain play />
            </div>
          ))}
        </div>
        <div className="lp-problem__lines">
          {LINES.map((lines, i) => (
            <Words key={lines[0]} as="p" lines={lines} show={phase === i || reducedMotion()}
              className={phase > i ? 'is-past' : ''} />
          ))}
        </div>
        <div className="lp-problem__answer">
          <Words lines={['그래서 한곳에 모았습니다']} show={phase === ANSWER} />
          <p className={phase === ANSWER ? 'is-on' : ''}>학교급과 교과, 성취기준으로 바로 찾는 교실 게임 자료실, 쌤메이드입니다.</p>
        </div>
      </div>
    </section>
  );
}
