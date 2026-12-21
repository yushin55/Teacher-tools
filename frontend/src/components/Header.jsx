import { useAuth } from '../hooks/useAuth';

export default function Header() {
  const { enabled, user, login, logout } = useAuth();

  return (
    <header className="header">
      <nav className="container header__inner">
        <a href="#top" className="logo">
          쌤메이드
        </a>
        <div className="gnb hide-sm">
          <a href="#service">서비스</a>
          <a href="#archive">수업 도구</a>
          <a href="#process">이용 방법</a>
          <a href="#info">고객지원</a>
        </div>
        <div className="header__actions">
          {!enabled && (
            // Firebase 키가 없으면 베타 신청으로 안내
            <a href="#join" className="header__login">
              로그인
            </a>
          )}
          {enabled && !user && (
            <button type="button" className="header__login" onClick={login}>
              로그인
            </button>
          )}
          {enabled && user && (
            <button type="button" className="header__login" onClick={logout} title="로그아웃">
              {user.displayName || user.email} 님
            </button>
          )}
          <a href="#process" className="btn btn--dark btn--sm">
            자료 올리기
          </a>
        </div>
      </nav>
    </header>
  );
}
