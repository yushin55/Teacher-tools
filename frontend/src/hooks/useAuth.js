import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';

// Firebase Google 로그인. 키가 없으면 enabled=false 로 동작합니다.
export function useAuth() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, setUser);
  }, []);

  const login = () => auth && signInWithPopup(auth, googleProvider).catch(console.error);
  const logout = () => auth && signOut(auth);

  return { enabled: isFirebaseConfigured, user, login, logout };
}
