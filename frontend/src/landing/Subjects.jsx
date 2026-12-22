import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GameArt, palettes } from '../components/GameArt';
import RollingNumber from '../components/RollingNumber';
import { useReveal } from '../hooks/useReveal';
import { toolSubjects } from '../utils/tools';
import Words from './Words';

// 교과별로 펼쳐지는 가로 패널. 올리거나 초점을 두면 넓어지고, 누르면 그 교과의 게임 목록으로 갑니다.
const PANELS = [
  ['수학', 'atoll', '등대가 알려 준 거리로 보물의 좌표를 찾습니다'],
  ['국어', 'press', '뒤섞인 기사 문장을 원래 순서로 되돌립니다'],
  ['사회', 'council', '한정된 예산을 세 위원회가 함께 나눕니다'],
  ['과학', 'lab', '시료를 띄워 보며 액체의 밀도를 추리합니다'],
  ['영어', 'chain', '앞 낱말의 끝 글자로 기차를 이어 갑니다'],
  ['정보', 'robot', '배달 로봇이 가장 빨리 도착할 길을 짭니다'],
];
const STANDARD_COUNT = 4451; // backend/app/standards.json 의 항목 수 (STANDARDS.md 참고)

export default function Subjects({ tools }) {
  const [open, setOpen] = useState(0);
  const [ref, shown] = useReveal({ threshold: 0.4 });
  const count = (subject) => tools.filter((t) => toolSubjects(t).includes(subject)).length;
  const stats = [
    ['교실 게임', tools.length, '종'],
    ['다루는 교과', new Set(tools.flatMap(toolSubjects)).size, '개'],
    ['연결할 수 있는 성취기준', STANDARD_COUNT, '개'],
  ];

  return (
    <section className="lp-subjects">
      <div className="lp-wrap">
        <Words lines={['단원이 게임의', '규칙이 됩니다']} />
        <p className="lp-lead">문제만 끼워 넣은 퀴즈가 아니라, 배우는 내용으로 추리하고 협상하는 게임입니다.</p>
      </div>
      <div className="lp-panels">
        {PANELS.map(([subject, game, line], i) => (
          <Link
            key={subject}
            to={`/main?subject=${encodeURIComponent(subject)}`}
            className={`lp-panel${open === i ? ' is-open' : ''}`}
            style={{ '--panel': palettes[game].bg, '--panel-ink': palettes[game].ink, '--panel-paper': palettes[game].paper }}
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
          >
            <GameArt game={game} plain />
            <span className="lp-panel__label">
              <strong>{subject}</strong>
              <span className="lp-panel__more">{line}{count(subject) > 0 && <em>게임 {count(subject)}종 보기</em>}</span>
            </span>
          </Link>
        ))}
      </div>
      <dl ref={ref} className="lp-wrap lp-stats">
        {stats.map(([label, value, unit]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><RollingNumber value={value} unit={unit} active={shown} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
