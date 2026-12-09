import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { AdminSidebar } from './components/common/AdminSidebar';

function MainLayout() {
  const { loading, backendOnline, refreshAll } = useData();
  const { pathname, search, key } = useLocation();
  const isAdminPanel = pathname.startsWith('/admin') && pathname !== '/admin/login';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search, key]);

  return (
    <div className="app-container">
      {!loading && !backendOnline && (
        <div role="alert" className="offline-banner">
          <span>
            No se pudo conectar con el servidor en este momento. Por favor intenta nuevamente.
          </span>
          <button type="button" className="btn btn-gold btn-sm" onClick={refreshAll}>
            Reintentar
          </button>
        </div>
      )}

      <Header />

      {isAdminPanel ? (
        <div className="admin-layout">
          <AdminSidebar />
          <main className="admin-main">
            <Outlet />
          </main>
        </div>
      ) : (
        <main className="main-content">
          <Outlet />
        </main>
      )}

      {!isAdminPanel && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <ToastProvider>
          <MainLayout />
        </ToastProvider>
      </DataProvider>
    </AuthProvider>
  );
}
