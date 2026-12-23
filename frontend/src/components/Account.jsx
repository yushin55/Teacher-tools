import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// 헤더 오른쪽 끝: 로그인 버튼, 로그인한 뒤에는 프로필과 메뉴
export default function Account({ landing }) {
  const { enabled, checking, user, login, logout } = useAuth();
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  if (!enabled) return landing ? <Link to="/main" className="btn btn--dark btn--sm">로그인</Link> : null;
  if (user) return <Profile key={user.uid} user={user} onLogout={logout} />;

  const onLogin = async () => {
    setMessage('');
    const result = await login();
    if (result.ok && landing) navigate('/main');
    else if (result.message) setMessage(result.message);
  };

  return (
    <div className="account">
      <button type="button" className="btn btn--dark btn--sm" onClick={onLogin}
        style={checking ? { visibility: 'hidden' } : undefined}>로그인</button>
      {message && (
        <div className="account__panel account__alert" role="alert">
          <p>{message}</p>
          <button type="button" onClick={() => setMessage('')}>닫기</button>
        </div>
      )}
    </div>
  );
}

function Profile({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const [noPhoto, setNoPhoto] = useState(!user.photo);
  const box = useRef(null);
  const trigger = useRef(null);
  const { key } = useLocation();
  const name = user.name || user.email.split('@')[0] || '선생님';

  useEffect(() => setOpen(false), [key]); // 페이지를 옮기면 닫기
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => !box.current.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="account" ref={box}>
      <button type="button" ref={trigger} className="account__me" aria-expanded={open}
        aria-label={`${name} 계정 메뉴`} onClick={() => setOpen(!open)}>
        {noPhoto ? <span aria-hidden="true">{name.slice(0, 1)}</span>
          : <img src={user.photo} alt="" width="38" height="38" referrerPolicy="no-referrer" onError={() => setNoPhoto(true)} />}
      </button>
      {open && (
        <div className="account__panel">
          <p className="account__who"><strong>{name}</strong>{user.email}</p>
          <Link to="/users/me">내 프로필</Link>
          <Link to="/my">내 보관함</Link>
          <button type="button" onClick={onLogout}>로그아웃</button>
        </div>
      )}
    </div>
  );
}
