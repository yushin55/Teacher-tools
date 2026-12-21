import { Link } from 'react-router-dom';
import { api } from '../lib/api';

// '실행하기' 버튼
//   HTML 로 올린 자료 → 실행 페이지(/tools/:id/run)에서 바로 실행
//   링크로 올린 자료 → 새 탭으로 열고 사용 수 +1
//   둘 다 없는 예시 자료 → 안내 문구
export default function RunButton({ tool, onUsed, onMessage, className = 'btn btn--dark' }) {
  if (tool.hasHtml) {
    return (
      <Link to={`/tools/${tool.id}/run`} className={className}>
        실행하기
      </Link>
    );
  }

  const open = () => {
    if (!tool.url) {
      onMessage?.('실행 링크가 아직 등록되지 않은 예시 자료입니다.');
      return;
    }
    window.open(tool.url, '_blank', 'noopener,noreferrer');
    if (tool.status === 'published') api.countUse(tool.id).then(onUsed).catch(() => {});
  };

  return (
    <button type="button" className={className} onClick={open}>
      실행하기{tool.url ? ' ↗' : ''}
    </button>
  );
}
