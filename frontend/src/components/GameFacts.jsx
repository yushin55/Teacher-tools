import { useCounts } from '../lib/counts';
import { formatCount, playersText } from '../utils/tools';

// 인원·시간과 조회·저장·플레이 수.
// 게임 카드(compact)는 저장 수를 저장 버튼 안에 보여 주므로, 인원·시간 아래 줄에 조회·플레이 수만 씁니다.
export default function GameFacts({ tool, compact = false }) {
  const { views, saves } = useCounts(tool);
  const stats = compact ? [['조회', views], ['플레이', tool.uses]] : [['조회', views], ['저장', saves], ['플레이', tool.uses]];
  return (
    <div className={compact ? 'game-facts game-facts--compact' : 'game-facts'}>
      <strong>{[playersText(tool), tool.minutes && `약 ${tool.minutes}분`].filter(Boolean).join(' · ')}</strong>
      <ul>
        {stats.map(([label, n]) => (
          <li key={label}>{label} <b>{formatCount(n ?? 0)}</b></li>
        ))}
      </ul>
    </div>
  );
}
