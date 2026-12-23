import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, setUnauthorizedHandler, tokenStore } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (tokenStore.get() ? tokenStore.getUser() : null));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // Any 401 from the API (expired / invalid token) signs the user out.
  useEffect(() => { setUnauthorizedHandler(logout); }, [logout]);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email, password);
    const u = res.user || {};
    const normalised = {
      userId: u.userId ?? u.UserId,
      userName: u.userName ?? u.UserName,
      email: u.email ?? u.Email,
      role: u.role ?? u.Role,
    };
    tokenStore.set(res.token ?? res.Token);
    tokenStore.setUser(normalised);
    setUser(normalised);
    return normalised;
  }, []);

  const value = useMemo(() => ({
    user,
    isAuthenticated: !!user,
    isAdmin: String(user?.role || '').toLowerCase() === 'admin',
    login,
    logout,
  }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
