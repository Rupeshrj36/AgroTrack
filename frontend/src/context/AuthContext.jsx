import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

// Provides current user, login/logout/register actions, and loading state to the whole app.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('agrotrack_user');
    const token = localStorage.getItem('agrotrack_token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('agrotrack_token', data.token);
    localStorage.setItem('agrotrack_user', JSON.stringify(data.data));
    setUser(data.data);
    return data.data;
  };

  const register = async (formData) => {
    // formData is a FormData instance (supports file uploads for documents)
    const { data } = await api.post('/auth/register', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  };

  const logout = () => {
    localStorage.removeItem('agrotrack_token');
    localStorage.removeItem('agrotrack_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
