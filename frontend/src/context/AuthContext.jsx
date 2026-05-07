import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import client, { setAuthHelpers } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('accessToken'));
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('accessToken');
  }, []);

  useEffect(() => {
    setAuthHelpers(() => accessToken, logout);
  }, [accessToken, logout]);

  useEffect(() => {
    if (!accessToken) { setLoading(false); return; }
    client.get('/api/auth/me')
      .then((res) => setUser(res.data.user || res.data))
      .catch(async () => {
        try {
          const { data } = await client.post('/api/auth/refresh');
          setAccessToken(data.accessToken);
          localStorage.setItem('accessToken', data.accessToken);
          const me = await client.get('/api/auth/me');
          setUser(me.data.user || me.data);
        } catch { logout(); }
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = async (email, password) => {
    const { data } = await client.post('/api/auth/login', { email, password });
    setAccessToken(data.accessToken);
    localStorage.setItem('accessToken', data.accessToken);
    setUser(data.user);
  };

  const register = async (email, password) => {
    const { data } = await client.post('/api/auth/register', { email, password });
    setAccessToken(data.accessToken);
    localStorage.setItem('accessToken', data.accessToken);
    setUser(data.user);
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
