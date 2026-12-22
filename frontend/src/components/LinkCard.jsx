import { linkHost } from '../utils/tools';
import { ArrowRightIcon } from './Icons';
import Cover from './Cover';

// 링크로 등록한 수업 도구를 '대표 이미지 + 제목 + 설명 + 주소'로 보여 주는 카드.
// 랜딩·상세·자료 올리기 미리보기에서 씁니다. url 이 없으면 링크 없이 그리고,
// compact 면 이미지 없이 한 줄(주소 + 제목)로 그립니다.
export default function LinkCard({ url, image, thumb, title, desc, onOpen, compact = false }) {
  const host = linkHost(url);
  const body = (
    <>
      {!compact && (
        <div className="link-card__media">
          <Cover tool={{ image, thumb, title }} />
        </div>
      )}
      <div className="link-card__body">
        <span className="link-card__host">
          <span className="link-card__dot" aria-hidden="true" />
          {host || '링크를 입력해 주세요'}
        </span>
        <strong>{title || '제목'}</strong>
        {desc && <p>{desc}</p>}
      </div>
      <span className="link-card__go" aria-hidden="true">
        <ArrowRightIcon size={16} strokeWidth={2.4} />
      </span>
    </>
  );

  const className = `link-card${compact ? ' link-card--compact' : ''}`;
  if (!url) return <div className={className}>{body}</div>;
  return (
    <a
      className={className}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onOpen}
      aria-label={`${title} 사이트 새 창으로 열기 (${host})`}
    >
      {body}
    </a>
  );
}
