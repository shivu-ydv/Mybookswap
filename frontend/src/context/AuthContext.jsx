import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, refreshSession, setAuthExpired, setToken } from '../api';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setAuthExpired(() => setUser(null));
    refreshSession().then((data) => setUser(data.user)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);
  const login = useCallback(async (form) => { const data = await api('/auth/login', { method: 'POST', body: form }); setToken(data.accessToken); setUser(data.user); return data.user; }, []);
  const register = useCallback(async (form) => { const data = await api('/auth/register', { method: 'POST', body: form }); setToken(data.accessToken); setUser(data.user); return data.user; }, []);
  const logout = useCallback(async () => { await api('/auth/logout', { method: 'POST' }).catch(() => {}); setToken(null); setUser(null); }, []);
  const updateProfile = useCallback(async (body) => { const data = await api('/auth/me', { method: 'PATCH', body }); setUser(data.user); return data.user; }, []);
  const value = useMemo(() => ({ user, loading, login, register, logout, updateProfile }), [user, loading, login, register, logout, updateProfile]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
