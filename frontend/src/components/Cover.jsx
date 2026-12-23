import { useState } from 'react';
import Poster from './Poster';
import { GameArt } from './GameArt';
import { toolSummary } from '../utils/tools';

// 수업 도구 대표 이미지.
//   tool.image 가 있으면 그 이미지(링크 미리보기의 og:image 나 캡처 화면)를 16:10 으로 채워 보여 주고,
//   없거나 불러오지 못하면 제목·교과·색으로 그린 표지(Poster)로 대신합니다.
// tool 에는 image, thumb, title, level, subject 를 넣습니다 (자료 올리기 폼 값도 그대로 쓸 수 있음).
export default function Cover({ tool, alt = '', plain = false }) {
  const [failed, setFailed] = useState('');
  if (tool.id?.startsWith('studio-')) return <GameArt game={tool.id.slice(7)} title={tool.title} summary={toolSummary(tool)} plain={plain} play/>;
  const image = tool.image?.trim();
  if (!image || failed === image) {
    return <Poster thumb={tool.thumb} title={tool.title} level={tool.level} subject={tool.subject} />;
  }
  return (
    <div className="cover">
      <img
        src={image}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(image)}
      />
    </div>
  );
}
