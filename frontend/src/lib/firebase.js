// Firebase 웹 SDK 초기화 (로그인용).
// 데이터 읽기·쓰기는 백엔드가 Admin SDK 로 처리하므로 여기서는 Auth 만 씁니다.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// .env 에 키가 없으면 Firebase 없이 화면만 동작합니다.
export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId);

export const firebaseApp = isFirebaseConfigured ? initializeApp(config) : null;
export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const googleProvider = new GoogleAuthProvider();
