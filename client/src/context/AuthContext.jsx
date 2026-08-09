import React, { createContext, useState, useEffect } from 'react';
import { loginApi, registerApi, getMeApi } from '../services/authService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('queueless_token') || null);
  const [loading, setLoading] = useState(true);

  // Restore user session on refresh
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const userData = await getMeApi();
          setUser(userData);
        } catch (error) {
          console.error('[Auth Error]: Failed to restore user session', error);
          logout();
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  const login = async (credentials) => {
    const data = await loginApi(credentials);
    localStorage.setItem('queueless_token', data.token);
    setToken(data.token);
    setUser(data);
    return data;
  };

  const register = async (userData) => {
    const data = await registerApi(userData);
    localStorage.setItem('queueless_token', data.token);
    setToken(data.token);
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('queueless_token');
    localStorage.removeItem('queueless_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
