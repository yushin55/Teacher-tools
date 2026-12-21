// 공개 전 점검 결과 표시
export default function ReviewBox({ review, title = '공개 전 점검 결과' }) {
  if (!review) return null;
  return (
    <div className={`review ${review.passed ? 'review--pass' : 'review--warn'}`} role="status">
      <div className="review__head">
        <strong>{title}</strong>
        <span className="review__badge">{review.passed ? '통과' : '확인 필요'}</span>
      </div>
      <ul className="review__list">
        {review.items.map((item) => (
          <li key={item.check} className={item.passed ? 'is-pass' : 'is-fail'}>
            <span className="review__mark" aria-hidden="true">
              {item.passed ? '✓' : '!'}
            </span>
            <span>
              <strong>{item.check}</strong> {item.reason}
            </span>
          </li>
        ))}
      </ul>
      <p className="review__summary">
        {review.summary}
        {!review.ai && <span className="muted"> (AI 점검은 꺼져 있어 규칙 점검만 했습니다)</span>}
      </p>
    </div>
  );
}
