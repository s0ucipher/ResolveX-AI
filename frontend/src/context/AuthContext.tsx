import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';
import {
  retireObsoleteCredentialKeys,
  getCachedUser,
  setCachedUser
} from '../services/localFallback';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<User>;
  register: (name: string, email: string, pass: string) => Promise<User>;
  loginDemo: (role: 'admin' | 'student') => Promise<User>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'complainai_token';
const LEGACY_TOKEN_KEY = 'resolvex_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    retireObsoleteCredentialKeys();
    const hasToken = Boolean(localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY));
    return hasToken ? getCachedUser() : null;
  });
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY)
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    retireObsoleteCredentialKeys();
    const savedToken = localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY);
    if (savedToken) {
      api.getMe()
        .then((u) => {
          setUser(u);
          setCachedUser(u);
        })
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(LEGACY_TOKEN_KEY);
          setCachedUser(null);
          setUser(null);
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setCachedUser(null);
      setUser(null);
      setLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase();
    const data = await api.login(cleanEmail, pass);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setToken(data.access_token);
    setUser(data.user);
    setCachedUser(data.user);
    return data.user;
  };

  const register = async (name: string, email: string, pass: string): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const data = await api.register(cleanName, cleanEmail, pass);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setToken(data.access_token);
    setUser(data.user);
    setCachedUser(data.user);
    return data.user;
  };

  const loginDemo = async (role: 'admin' | 'student'): Promise<User> => {
    const creds = role === 'admin'
      ? { email: 'admin@complainai.ai', pass: 'Admin@ComplainAI2026!' }
      : { email: 'student@complainai.ai', pass: 'Student@ComplainAI2026!' };

    const data = await api.login(creds.email, creds.pass);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setToken(data.access_token);
    setUser(data.user);
    setCachedUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    setCachedUser(null);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        loginDemo,
        logout,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
