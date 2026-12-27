import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('scholarnest_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMe = async () => {
      if (token) {
        try {
          const res = await axiosClient.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            localStorage.setItem('scholarnest_user', JSON.stringify(res.data.user));
          }
        } catch {
          logout();
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };
    loadMe();
  }, [token]);

  const persist = (data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('scholarnest_token', data.token);
    localStorage.setItem('scholarnest_user', JSON.stringify(data.user));
  };

  const login = async (email, password) => {
    const res = await axiosClient.post('/auth/login', { email, password });
    if (res.data.success) persist(res.data);
    return res.data;
  };

  const register = async (formData) => {
    const res = await axiosClient.post('/auth/register', formData);
    if (res.data.success) persist(res.data);
    return res.data;
  };

  const updateProfile = async (payload) => {
    const res = await axiosClient.put('/auth/profile', payload);
    if (res.data.success) {
      setUser(res.data.user);
      localStorage.setItem('scholarnest_user', JSON.stringify(res.data.user));
    }
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('scholarnest_token');
    localStorage.removeItem('scholarnest_user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        updateProfile,
        logout,
        isAuthenticated: Boolean(user && token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
