import { Link, NavLink, useLocation } from 'react-router-dom';
import Account from './Account';

export default function Header() {
  const { pathname } = useLocation();
  const landing = pathname === '/';
  return (
    <header className="header">
      <nav className="container header__inner">
        <Link to="/" className="logo">쌤메이드</Link>
        <div className={landing ? 'gnb hide-sm' : 'gnb gnb--all'}>
          {landing && <Link to="/#service">서비스</Link>}
          <Link to={landing ? '/main' : '/main#archive'} aria-current={pathname === '/main' ? 'page' : undefined}>게임 수업</Link>
          <NavLink to="/kit">수업 도구</NavLink>
          <Link to="/#process" className="hide-sm">이용 방법</Link>
          {landing && <Link to="/#info">고객지원</Link>}
        </div>
        <div className="header__actions">
          {landing ? <Link to="/main" className="header__login">게임 둘러보기</Link>
            : <NavLink to="/my" className="header__login">내 보관함</NavLink>}
          <Account landing={landing} />
        </div>
      </nav>
    </header>
  );
}
