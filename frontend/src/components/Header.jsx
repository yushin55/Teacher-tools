import { Link, NavLink, useLocation } from 'react-router-dom';
import Account from './Account';

// 첫 화면(/)에서는 가운데 버튼 세 개에 눈이 가도록 회사 소개 · 고객 지원만 두고, 안으로 들어오면 모든 메뉴를 보여 줍니다.
export default function Header() {
  const { pathname } = useLocation();
  const landing = pathname === '/';
  return (
    <header className="header">
      <nav className={'container header__inner' + (landing ? '' : ' header__inner--all')}>
        <Link to="/" className="logo">쌤메이드</Link>
        <div className={landing ? 'gnb' : 'gnb gnb--all'}>
          <Link to="/#service">회사 소개</Link>
          {!landing && (
            <>
              <Link to="/main#archive" aria-current={pathname === '/main' ? 'page' : undefined}>게임 수업</Link>
              <NavLink to="/kit">수업 도구</NavLink>
              <NavLink to="/register">게임 등록</NavLink>
              <NavLink to="/ai">AI 교육</NavLink>
              <NavLink to="/guide">이용 방법</NavLink>
              <NavLink to="/plans">도입 안내</NavLink>
            </>
          )}
          <Link to="/#info">고객 지원</Link>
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
