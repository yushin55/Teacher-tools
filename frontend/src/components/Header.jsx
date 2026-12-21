import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// 로그인은 선택입니다. 모든 기능은 로그인 없이 쓸 수 있습니다.
export default function Header() {
  const { enabled, user, login, logout } = useAuth();

  return (
    <header className="header">
      <nav className="container header__inner">
        <Link to="/" className="logo">
          쌤메이드
        </Link>
        <div className="gnb hide-sm">
          <Link to="/#service">서비스</Link>
          <Link to="/#archive">수업 도구</Link>
          <Link to="/#process">이용 방법</Link>
          <Link to="/#info">고객지원</Link>
        </div>
        <div className="header__actions">
          <Link to="/my" className="header__login">
            내 보관함
          </Link>
          {enabled && !user && (
            <button type="button" className="header__login hide-sm" onClick={login}>
              로그인
            </button>
          )}
          {enabled && user && (
            <button type="button" className="header__login hide-sm" onClick={logout} title="로그아웃">
              {user.displayName || user.email} 님
            </button>
          )}
          <Link to="/upload" className="btn btn--dark btn--sm">
            자료 올리기
          </Link>
        </div>
      </nav>
    </header>
  );
}
