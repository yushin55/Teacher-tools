import { Link } from 'react-router-dom';
import { ArrowUpIcon } from './Icons';

export default function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer__links">
            <Link to="/">홈</Link>
            <Link to="/main">게임 교실</Link>
            <Link to="/kit">수업 도우미</Link>
            <Link to="/register">게임 등록</Link>
            <Link to="/ai">AI 교육</Link>
            <Link to="/board">게시판</Link>
            <Link to="/guide">이용 방법</Link>
            <Link to="/plans">도입 안내</Link>
            <Link to="/join">게임 참가</Link>
          </div>
          <div className="footer__bottom">
            <span>© 2026 쌤메이드</span>
          </div>
        </div>
      </footer>

      <button type="button" className="to-top" aria-label="맨 위로" onClick={() => window.scrollTo(0, 0)}>
        <ArrowUpIcon />
      </button>
    </>
  );
}
