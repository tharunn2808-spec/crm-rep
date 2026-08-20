import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('omnilead_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('omnilead_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('omnilead_user', JSON.stringify(res.data.user));
        } catch (err) {
          console.error('Failed to restore session:', err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchMe();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem('omnilead_token', res.data.token);
    localStorage.setItem('omnilead_user', JSON.stringify(res.data.user));
    return res.data;
  };

  const register = async (name, email, password, orgName, orgType) => {
    const res = await api.post('/auth/register', { name, email, password, orgName, orgType });
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem('omnilead_token', res.data.token);
    localStorage.setItem('omnilead_user', JSON.stringify(res.data.user));
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('omnilead_token');
    localStorage.removeItem('omnilead_user');
  };

  const updateOrgType = (newType) => {
    if (user) {
      const updated = { ...user, orgType: newType };
      setUser(updated);
      localStorage.setItem('omnilead_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateOrgType }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
