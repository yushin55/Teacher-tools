import { useEffect, useSyncExternalStore } from 'react';

// Google 로그인 상태. 모든 컴포넌트가 같은 값을 봅니다.
// .env 에 Firebase 키가 없으면 enabled=false 로, 로그인 없이 화면만 동작합니다.
const enabled = Boolean(import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID);

// 전에 로그인한 브라우저인지 표시. 없으면 확인을 기다리지 않고 바로 로그아웃 상태로 시작합니다.
const HINT = 'ssammade:signed-in';
let user = enabled && localStorage.getItem(HINT) ? undefined : null; // undefined: 확인 중, null: 로그아웃
let sdk = null;
const listeners = new Set();

function setUser(next) {
  user = next && { uid: next.uid, name: next.displayName || '', email: next.email || '', photo: next.photoURL || '' };
  if (user) localStorage.setItem(HINT, '1');
  else localStorage.removeItem(HINT);
  listeners.forEach((notify) => notify());
}

function loadSdk() {
  sdk ??= import('../lib/firebase').then(
    (firebase) => {
      firebase.watchUser(setUser);
      return firebase;
    },
    (err) => {
      sdk = null; // 다음에 누를 때 다시 불러옵니다
      setUser(null);
      throw err;
    },
  );
  return sdk;
}

const ERRORS = {
  'auth/popup-blocked': '브라우저가 로그인 창을 막았습니다. 팝업을 허용한 뒤 다시 눌러 주세요.',
  'auth/network-request-failed': '인터넷 연결을 확인한 뒤 다시 눌러 주세요.',
  'auth/unauthorized-domain': '이 주소에서는 아직 로그인할 수 없습니다. 운영자에게 알려 주세요.',
  'auth/user-disabled': '사용이 중지된 계정입니다. 운영자에게 알려 주세요.',
};
const CANCELLED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'];

// 성공하면 { ok: true }, 창을 닫으면 { ok: false }, 실패하면 { ok: false, message }
async function login() {
  try {
    await (await loadSdk()).login();
    return { ok: true };
  } catch (err) {
    if (CANCELLED.includes(err.code)) return { ok: false };
    console.error(err);
    return { ok: false, message: ERRORS[err.code] || '로그인하지 못했습니다. 잠시 후 다시 눌러 주세요.' };
  }
}

// 서버에 보낼 로그인 토큰. 로그인하지 않았으면 null
export async function getIdToken() {
  if (user === undefined) await new Promise((done) => listeners.add(function ready() {
    listeners.delete(ready);
    done();
  }));
  return user ? (await loadSdk()).idToken() : null;
}

const logout = async () => (await loadSdk()).logout();

const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export function useAuth() {
  const current = useSyncExternalStore(subscribe, () => user);
  useEffect(() => {
    if (enabled) loadSdk().catch(console.error);
  }, []);
  return { enabled, checking: current === undefined, user: current || null, login, logout };
}
