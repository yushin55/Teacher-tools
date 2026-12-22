import { useCounts } from '../lib/counts';
import { formatCount, playersText } from '../utils/tools';

// 인원·시간과 조회·저장·플레이 수
export default function GameFacts({ tool }) {
  const { views, saves } = useCounts(tool);
  return (
    <div className="game-facts">
      <strong>{[playersText(tool), tool.minutes && `약 ${tool.minutes}분`].filter(Boolean).join(' · ')}</strong>
      <ul>
        {[['조회', views], ['저장', saves], ['플레이', tool.uses]].map(([label, n]) => (
          <li key={label}>{label} <b>{formatCount(n ?? 0)}</b></li>
        ))}
      </ul>
    </div>
  );
}
