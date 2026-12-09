import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => authService.getSession());
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    let active = true;
    authService.verifySession().then((verified) => {
      if (active) {
        setAdmin(verified);
        setVerifying(false);
      }
    });

    const handleChange = (e) => setAdmin(e.detail);
    window.addEventListener('alq_admin_session_changed', handleChange);
    return () => {
      active = false;
      window.removeEventListener('alq_admin_session_changed', handleChange);
    };
  }, []);

  const login = async (correo, password) => {
    const logged = await authService.login(correo, password);
    setAdmin(logged);
    return logged;
  };

  const logout = () => {
    authService.logout();
    setAdmin(null);
  };

  const updateProfile = async (payload) => {
    if (!admin?.id) return null;
    const updated = await authService.updateProfile(admin.id, payload);
    setAdmin(updated);
    return updated;
  };

  const changePassword = async (actual, nueva) => {
    if (!admin?.id) return null;
    return await authService.changePassword(admin.id, actual, nueva);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAdmin: Boolean(admin),
        verifying,
        login,
        logout,
        updateProfile,
        changePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
