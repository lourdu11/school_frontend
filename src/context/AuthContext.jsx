import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('van_auth');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await API.get('/auth/profile');
        if (res.data.success) {
          setIsAuthenticated(true);
          setUser(res.data.data);
        } else {
          localStorage.removeItem('van_auth');
        }
      } catch (err) {
        console.error('Auth verification failed:', err);
        localStorage.removeItem('van_auth');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    try {
      const res = await API.post('/auth/login', { username, password });
      if (res.data.success) {
        localStorage.setItem('van_auth', res.data.data.token);
        setIsAuthenticated(true);
        setUser(res.data.data);
        return { success: true };
      }
      return { success: false, message: 'Invalid credentials' };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('van_auth');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
