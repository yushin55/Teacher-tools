import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';

// 각 게임의 실제 진행 화면(covers/play)을 보고 수업에서 나눌 수 있는 질문입니다.
const EXAMPLES = [
  {
    subject: '수학', game: 'atoll', topic: '순서쌍과 좌표',
    activity: '보물은 (−1, 1)의 등대에서 세 칸, (2, 2)의 등대에서 한 칸 떨어져 있습니다. 가로와 세로로 움직인 칸 수를 더해 보물이 있을 만한 점을 찾습니다.',
    question: '두 단서를 모두 만족하는 점을 다 찾을 수 있나요?',
    screen: '바다 위 보물 지도에서 등대 두 개가 (−1, 1)과 (2, 2)에 서 있고, (1, 2)에 보물 표시를 한 모습',
  },
  {
    subject: '국어', game: 'press', topic: '글의 짜임',
    activity: '‘그래서’, ‘그 결정’, ‘다음 날’을 단서로 뒤섞인 기사 문장을 순서대로 놓습니다.',
    question: '‘그 결정’ 앞에는 어떤 문장이 와야 할까요?',
    screen: '화단의 흙이 말라 빗물을 모으기로 한 기사 네 문장을 순서대로 붙여 호외를 발행한 화면',
  },
  {
    subject: '사회', game: 'council', topic: '희소성과 선택',
    activity: '교통, 환경, 복지를 맡은 세 모둠이 예산 12칸 안에서 어떤 사업을 할지 협상합니다.',
    question: '어떤 사업을 포기했나요? 그 이유는 무엇인가요?',
    screen: '마을버스, 자전거길, 그늘 쉼터에 예산 10칸을 쓴 도시 모형과 세 위원회의 회의 모습',
  },
  {
    subject: '과학', game: 'lab', topic: '밀도와 부력',
    activity: '시료마다 밀도를 계산합니다. 뜨는 시료와 가라앉는 시료를 비교해 액체의 밀도를 추리합니다.',
    question: '가라앉은 시료와 액체 중 어느 쪽의 밀도가 더 클까요?',
    screen: '밀도가 1.5g/mL인 시료 C는 가라앉고 1.1g/mL인 시료 D는 떠오른 수조',
  },
  {
    subject: '영어', game: 'chain', topic: '영어 낱말의 철자와 발음',
    activity: 'apple 다음에 elephant를 쓰듯 마지막 글자로 낱말을 잇습니다. 이어진 낱말을 소리 내어 읽고 철자와 발음을 비교합니다.',
    question: 'table 다음 낱말은 l과 e 중 어느 글자로 시작할까요?',
    screen: 'elephant, tiger, rabbit, table을 기차 칸처럼 이은 영어 끝말잇기 화면',
  },
  {
    subject: '정보', game: 'robot', topic: '경로 탐색 알고리즘',
    activity: '공사 구간을 피해 배달 로봇이 갈 길을 그립니다. 경로별로 걸리는 시간을 더해 가장 빠른 길을 찾습니다.',
    question: '매번 가장 작은 수를 따라가면 가장 빨리 도착할까요?',
    screen: '배달 로봇이 공사 구간을 피해 지금까지 8분이 걸리는 길을 이은 새벽 동네 지도',
  },
];

// 카드 순서 (왼쪽부터)
const LIST = ['국어', '수학', '영어', '사회', '과학', '정보'].map((k) => EXAMPLES.find((e) => e.subject === k));

// 카드 자리. d 는 고른 카드에서 몇 번째 떨어졌는지 (왼쪽 음수, 오른쪽 양수).
// 고른 카드는 늘 같은 자리에 크게, 오른쪽 카드는 갈수록 작고 흐리게 줄지어 있고, 지나온 카드 하나만 왼쪽에 작고 흐리게 남습니다.
const SCALE = [1, .7, .54, .44], FADE = [1, .5, .3, .16];
function spot(d, W, H, narrow) {
  const M = W * (narrow ? .86 : .7), L = narrow ? 0 : W * .12, gap = narrow ? 12 : 20;
  const n = Math.abs(d), s = SCALE[Math.min(n, 3)];
  let x = L;
  if (d > 0) { x = L + M + gap; for (let k = 1; k < d; k++) x += M * SCALE[Math.min(k, 3)] + gap; }
  if (d < 0) x = L - gap - M * s;
  const hidden = d < -1 || d > 3 || (narrow && d < 0);
  return { width: M, transform: `translate(${x}px, ${(H * (1 - s)) / 2}px) scale(${s})`, opacity: hidden ? 0 : FADE[Math.min(n, 3)] };
}

export default function Subjects({ tools }) {
  const [at, setAt] = useState(0);
  const track = useRef(null);
  const [box, setBox] = useState({ W: 1200, H: 480 });
  useLayoutEffect(() => {
    const el = track.current, measure = () => setBox({ W: el.clientWidth, H: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const narrow = box.W < 700, go = (i) => setAt(Math.min(Math.max(i, 0), LIST.length - 1));

  return (
    <section id="subjects" className="lp-wrap lp-subjects" aria-labelledby="subjects-title">
      <h2 id="subjects-title">교과별 예시</h2>
      <div className="lp-subjects__bar">
        <div className="lp-subjects__choices" role="radiogroup" aria-label="교과 선택">
          {LIST.map((item, i) => (
            <label key={item.subject}>
              <input className="sr-only" type="radio" name="lesson-subject" value={item.subject}
                checked={at === i} onChange={() => setAt(i)} />
              <span>{item.subject}</span>
            </label>
          ))}
        </div>
        <div className="lp-subjects__arrows">
          <button type="button" aria-label="이전 교과" disabled={at === 0} onClick={() => go(at - 1)}><ChevronLeftIcon size={22} /></button>
          <button type="button" aria-label="다음 교과" disabled={at === LIST.length - 1} onClick={() => go(at + 1)}><ChevronRightIcon size={22} /></button>
        </div>
      </div>
      <div className="lp-cards" ref={track}>
        {LIST.map((ex, i) => {
          const d = i - at, on = d === 0, tool = tools.find((t) => t.id === `studio-${ex.game}`);
          return (
            <article key={ex.subject} className={`lp-card${on ? ' is-on' : ''}`} style={spot(d, box.W, box.H, narrow)}
              aria-hidden={!on} inert={!on || undefined} onClick={on ? undefined : () => setAt(i)}>
              <div className="lp-card__copy">
                <p className="lp-example__meta">{tool?.level} {ex.subject}{tool?.minutes && ` · 약 ${tool.minutes}분`}</p>
                <h3>{ex.topic}</h3>
                <p>{ex.activity}</p>
                <p className="lp-example__question"><strong>함께 나눌 질문</strong>{ex.question}</p>
                <div className="lp-example__actions">
                  {tool && <Link className="lp-btn" to={`/tools/${tool.id}`}>{tool.title} 보기 <ArrowRightIcon size={18} /></Link>}
                  <Link className="lp-example__more" to={`/main?subject=${encodeURIComponent(ex.subject)}#archive`}>
                    {ex.subject} 게임 목록 <ChevronRightIcon size={16} />
                  </Link>
                </div>
              </div>
              <img className="lp-card__screen" src={`/covers/play/${ex.game}.webp`} alt={ex.screen} width="1280" height="800" loading="lazy" />
            </article>
          );
        })}
      </div>
    </section>
  );
}
