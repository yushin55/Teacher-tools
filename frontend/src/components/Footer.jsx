import { Link } from 'react-router-dom';
import { ArrowUpIcon } from './Icons';

export default function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer__links">
            {/* TODO: 약관·정책 페이지가 생기면 주소 연결 */}
            <Link to="/">이용약관</Link>
            <Link to="/">
              <strong>개인정보처리방침</strong>
            </Link>
            <Link to="/">운영 정책</Link>
            <Link to="/">저작권 안내</Link>
            <Link to="/#join">문의하기</Link>
          </div>
          <div className="footer__bottom">
            <span>쌤메이드(가칭) | [운영 주체] | [문의 이메일]</span>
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
