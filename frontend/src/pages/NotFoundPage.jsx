import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="container page">
      <div className="empty">
        <strong>페이지를 찾을 수 없습니다</strong>
        <span>주소가 바뀌었거나 없는 페이지입니다.</span>
        <Link to="/" className="btn btn--dark btn--sm">
          처음으로
        </Link>
      </div>
    </div>
  );
}
