import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Account from './Account';

function ClassMenu({ pathname }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const menu = useRef(null);
  const trigger = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function dismissOutside(event) {
      if (!menu.current.contains(event.target)) setOpen(false);
    }
    function dismissOnEscape(event) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setOpen(false);
      if (menu.current.contains(document.activeElement)) {
        event.preventDefault();
        trigger.current.focus();
      }
    }
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);

  return (
    <div className="gnb__class" ref={menu}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpen(true); }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse' && !panel.current.contains(document.activeElement)) setOpen(false);
      }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button type="button" className="gnb__trigger" ref={trigger} aria-controls={id} aria-expanded={open}
        data-current={pathname === '/main' || pathname === '/kit' ? '' : undefined}
        onClick={(event) => setOpen(event.nativeEvent.pointerType === 'mouse' ? true : !open)}>
        수업 시작 <span className="gnb__chevron" aria-hidden="true" />
      </button>
      <ul id={id} className="gnb__panel" ref={panel} hidden={!open}>
        <li><Link to="/main#archive" aria-current={pathname === '/main' ? 'page' : undefined} onClick={() => setOpen(false)}>게임 교실</Link></li>
        <li><NavLink to="/kit" onClick={() => setOpen(false)}>수업 도우미</NavLink></li>
      </ul>
    </div>
  );
}

// 모든 화면이 같은 메뉴를 씁니다. 첫 화면(/)에서만 '내 보관함'을 뺍니다. 게임 등록 안내는 하단과 이용 방법에 있습니다.
export default function Header() {
  const { pathname, key } = useLocation();
  return (
    <header className="header">
      <nav className="container header__inner">
        <Link to="/" className="logo">쌤메이드</Link>
        <div className="gnb">
          <ClassMenu key={key} pathname={pathname} />
          <NavLink to="/ai">AI 교육</NavLink>
          <NavLink to="/board">게시판</NavLink>
          <NavLink to="/guide">이용 방법</NavLink>
          <NavLink to="/plans">도입 안내</NavLink>
        </div>
        <div className="header__actions">
          {pathname !== '/' && <NavLink to="/my" className="header__login">내 보관함</NavLink>}
          <Account />
        </div>
      </nav>
    </header>
  );
}
