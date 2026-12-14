import { createContext, useContext, useMemo, useState } from 'react';
import { api } from '@/api/client.js';
import { clearStorage, getItem, setItem } from '@/lib/storage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [member, setMember] = useState(() => getItem('session'));

  async function login(memberNo, password) {
    const { data } = await api.post('/login', {
      member_no: memberNo,
      login_password: password,
    });
    setItem('session', data);
    setMember(data);
    return data;
  }

  function logout() {
    clearStorage();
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
