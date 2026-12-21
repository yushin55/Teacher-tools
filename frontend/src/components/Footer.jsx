import { ArrowUpIcon } from './Icons';

export default function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer__links">
            <a href="#top">이용약관</a>
            <a href="#top">
              <strong>개인정보처리방침</strong>
            </a>
            <a href="#top">운영 정책</a>
            <a href="#top">저작권 안내</a>
            <a href="#join">문의하기</a>
          </div>
          <div className="footer__bottom">
            <span>쌤메이드(가칭) | [운영 주체] | [문의 이메일]</span>
            <span>© 2026 쌤메이드</span>
          </div>
        </div>
      </footer>

      <a href="#top" className="to-top" aria-label="맨 위로">
        <ArrowUpIcon />
      </a>
    </>
  );
}
