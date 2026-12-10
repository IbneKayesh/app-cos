import { createContext, useContext, useMemo, useState } from 'react';
import { api } from '../api/client.js';

const STORAGE_KEY = 'coop_member';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [member, setMember] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  });

  async function login(memberNo, password) {
    const { data } = await api.post('/login', {
      member_no: memberNo,
      login_password: password,
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    setMember(data);
    return data;
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setMember(null);
  }

  const value = useMemo(() => ({ member, login, logout }), [member]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
