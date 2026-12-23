// Firebase 웹 SDK (Google 로그인용). 용량이 커서 useAuth.js 가 필요할 때 따로 불러옵니다.
// 데이터 읽기·쓰기는 백엔드가 Admin SDK 로 처리하므로 여기서는 Auth 만 씁니다.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';

const auth = getAuth(initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}));
auth.languageCode = 'ko';

// 학교 공용 PC 에서 다른 선생님 계정으로 바로 들어가지 않도록 매번 계정을 고르게 합니다.
const google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });

export const watchUser = (onUser) => onAuthStateChanged(auth, onUser);
export const login = () => signInWithPopup(auth, google);
export const logout = () => signOut(auth);
export const idToken = () => auth.currentUser?.getIdToken();
