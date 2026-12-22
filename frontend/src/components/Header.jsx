import { Link, NavLink, useLocation } from 'react-router-dom';

export default function Header() {
  const landing = useLocation().pathname === '/';
  return (
    <header className="header">
      <nav className="container header__inner">
        <Link to="/" className="logo">쌤메이드</Link>
        <div className="gnb hide-sm">
          {landing && <Link to="/#service">서비스</Link>}
          {landing ? <Link to="/main">수업 도구</Link> : <Link to="/main#archive">전략 게임</Link>}
          <Link to="/#process">이용 방법</Link>
          {landing && <Link to="/#info">고객지원</Link>}
        </div>
        <div className="header__actions">
          <Link to="/upload" className="header__login">게임 올리기</Link>
          <Link to="/join" className="header__login">게임 참가</Link>
          {landing ? <Link to="/main" className="btn btn--dark btn--sm">로그인</Link> :
            <NavLink to="/my" className="btn btn--dark btn--sm">내 보관함</NavLink>}
        </div>
      </nav>
    </header>
  );
}
