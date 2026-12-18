import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adminFetch } from '../lib/adminApi';

const AuthContext = createContext(null);

// status: 'loading' (перевіряємо сесію) | 'in' | 'out'
export const AuthProvider = ({ children }) => {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    adminFetch('/me')
      .then((res) => !cancelled && setStatus(res.ok ? 'in' : 'out'))
      .catch(() => !cancelled && setStatus('out'));
    return () => {
      cancelled = true;
    };
  }, []);

  // Повертає { ok, status }; мережеву помилку (fetch reject) кидає далі
  const login = useCallback(async (password) => {
    const res = await adminFetch('/login', { method: 'POST', body: JSON.stringify({ password }) });
    if (res.ok) setStatus('in');
    return { ok: res.ok, status: res.status };
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminFetch('/logout', { method: 'POST' });
    } finally {
      setStatus('out');
    }
  }, []);

  const value = useMemo(() => ({ status, login, logout }), [status, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
