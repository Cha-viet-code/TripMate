import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { cancelAllReminders } from '../reminders/reminderService';
import { listenSession, type SessionUser } from './authRepository';

interface AuthState {
  user: SessionUser | null;
  /** true khi đang chờ Firebase khôi phục phiên lúc mở app. */
  initializing: boolean;
}

const AuthContext = createContext<AuthState>({ user: null, initializing: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = listenSession(u => {
      setUser(u);
      setInitializing(false);
      if (!u) {
        // Hết phiên: máy không được tiếp tục nhắc lịch của tài khoản cũ.
        cancelAllReminders().catch(() => {});
      }
    });
    return unsubscribe;
  }, []);

  const value = useMemo(() => ({ user, initializing }), [user, initializing]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}

/** UID của phiên hiện tại. Chỉ dùng trong TripStack (đã đăng nhập). */
export function useUid(): string {
  const { user } = useAuth();
  if (!user) {
    throw new Error('useUid() chỉ dùng khi đã đăng nhập');
  }
  return user.uid;
}
