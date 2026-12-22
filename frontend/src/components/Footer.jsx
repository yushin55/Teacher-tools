import { Link } from 'react-router-dom';
import { ArrowUpIcon } from './Icons';

export default function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer__links">
            <Link to="/">홈</Link>
            <Link to="/main">전략 게임</Link>
            <Link to="/#process">이용 방법</Link>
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
