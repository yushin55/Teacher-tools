import { Link, NavLink, useLocation } from 'react-router-dom';
import Account from './Account';

// 첫 화면(/)에서는 둘러보기 · 이용 안내 · 고객 지원만 두고, 안으로 들어오면 수업에 쓰는 메뉴를 보여 줍니다. 게임 등록 안내는 하단과 이용 방법에 있습니다.
export default function Header() {
  const { pathname } = useLocation();
  const landing = pathname === '/';
  return (
    <header className="header">
      <nav className={'container header__inner' + (landing ? '' : ' header__inner--all')}>
        <Link to="/" className="logo">쌤메이드</Link>
        <div className={landing ? 'gnb' : 'gnb gnb--all'}>
          {landing ? (
            <>
              <Link to="/main">둘러보기</Link>
              <Link to="/guide">이용 안내</Link>
              <Link to="/#info">고객 지원</Link>
            </>
          ) : (
            <>
              <Link to="/main#archive" aria-current={pathname === '/main' ? 'page' : undefined}>게임 수업</Link>
              <NavLink to="/kit">수업 도구</NavLink>
              <NavLink to="/ai">AI 교육</NavLink>
              <NavLink to="/guide">이용 방법</NavLink>
              <NavLink to="/plans">도입 안내</NavLink>
            </>
          )}
        </div>
        {!landing && (
          <div className="header__actions">
            <NavLink to="/my" className="header__login">내 보관함</NavLink>
            <Account />
          </div>
        )}
      </nav>
    </header>
  );
}
