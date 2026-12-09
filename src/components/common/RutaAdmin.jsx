import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function RutaAdmin() {
  const { isAdmin, verifying } = useAuth();

  if (verifying) {
    return (
      <div style={{ padding: '64px 24px', textAlign: 'center', color: '#475569' }}>
        Verificando sesión de administrador...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
