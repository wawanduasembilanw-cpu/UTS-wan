import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as loginApi, logout as logoutApi, getUserInfo } from '@/services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: restore session from localStorage
  useEffect(() => {
    const hideSplash = () => {
      if (typeof window.__hideSplash === 'function') window.__hideSplash();
    };

    const token = localStorage.getItem('access_token');
    if (token) {
      getUserInfo()
        .then((info) => setUser(info))
        .catch(() => {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('id_token');
        })
        .finally(() => { setLoading(false); hideSplash(); });
    } else {
      setLoading(false);
      hideSplash();
    }
  }, []);

  const login = useCallback(async (creds) => {
    await loginApi(creds);
    const info = await getUserInfo();
    setUser(info);
  }, []);

  const logout = useCallback(async () => {
    try { await logoutApi(); } catch (_) {}
    setUser(null);
    toast.success('Berhasil logout');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
