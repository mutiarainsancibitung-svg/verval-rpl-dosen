import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { call, registerSessionExpiredHandler } from '../services/api';
import { clearStoredSession, loadStoredSession, saveStoredSession } from '../utils/session';
import { useToast } from '../hooks/useToast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadStoredSession());
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { showToast } = useToast();
  const expiryTriggeredRef = useRef(false);

  const clearLocalSession = useCallback(() => {
    clearStoredSession();
    setSession(null);
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      if (expiryTriggeredRef.current) return;
      expiryTriggeredRef.current = true;
      clearLocalSession();
      showToast('Sesi berakhir. Silakan login kembali.', 'warning');
      window.setTimeout(() => {
        expiryTriggeredRef.current = false;
      }, 1500);
    });
    return () => registerSessionExpiredHandler(null);
  }, [clearLocalSession, showToast]);

  const login = useCallback(
    async ({ username, password, expectedRole }) => {
      setIsLoggingIn(true);
      try {
        const res = await call('loginUser', { username, password });

        if (expectedRole && res.role !== expectedRole) {
          // Cabut token dari backend karena login dilakukan di rute peran yang salah
          try {
            await call('logoutUser', {}, res.token);
          } catch {
            // Abaikan error pencabutan token
          }

          if (expectedRole === 'reviewer' && res.role === 'admin') {
            throw new Error('Akun admin silakan masuk melalui alamat /admin');
          }
          throw new Error('Halaman ini khusus untuk akun administrator.');
        }

        const nextSession = {
          token: res.token,
          role: res.role,
          profile: res.profile,
        };
        saveStoredSession(nextSession);
        setSession(nextSession);
        return nextSession;
      } finally {
        setIsLoggingIn(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    const activeToken = session?.token;
    clearLocalSession();
    if (activeToken) {
      try {
        await call('logoutUser', {}, activeToken);
      } catch {
        // Logout lokal tetap dilanjutkan
      }
    }
  }, [session?.token, clearLocalSession]);

  const value = useMemo(
    () => ({
      session,
      token: session?.token || null,
      role: session?.role || null,
      profile: session?.profile || null,
      isAuthenticated: Boolean(session?.token),
      isLoggingIn,
      login,
      logout,
      clearLocalSession,
    }),
    [session, isLoggingIn, login, logout, clearLocalSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
