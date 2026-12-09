import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Home,
  LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function Header() {
  const { admin, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin/login';

  const navLinks = [
    { to: '/', label: 'Inicio' },
    { to: '/departamentos', label: 'Pisos y Departamentos' },
    { to: '/reservar-cita', label: 'Reservar cita' }
  ];

  const isActive = (path) => {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header
      style={{
        backgroundColor: isAdminRoute ? '#0B1526' : '#FFFFFF',
        color: isAdminRoute ? '#FFFFFF' : '#132238',
        borderBottom: isAdminRoute ? '2px solid #BA9245' : '1px solid #DCE4EE',
        position: 'sticky',
        top: 0,
        zIndex: 500,
        boxShadow: isAdminRoute ? 'none' : '0 2px 10px rgba(11, 21, 38, 0.05)'
      }}
    >
      <div
        className={isAdminRoute ? '' : 'contenedor'}
        style={{
          height: '72px',
          padding: isAdminRoute ? '0 24px' : undefined,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}
      >
        {/* Logo oficial LOS PORTALES RENT */}
        <Link
          to={isAdminRoute ? '/admin/citas' : '/'}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}
        >
          <div
            style={{
              height: '46px',
              padding: isAdminRoute ? '4px 8px' : '2px 0',
              borderRadius: isAdminRoute ? '10px' : '0',
              backgroundColor: isAdminRoute ? '#FFFFFF' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <img
              src="/logo-los-portales-rent-icono.png"
              alt="Logo LOS PORTALES RENT"
              style={{
                height: isAdminRoute ? '34px' : '42px',
                width: 'auto',
                objectFit: 'contain',
                display: 'block'
              }}
            />
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--font-title)',
                fontWeight: 800,
                fontSize: '18px',
                letterSpacing: '0.6px',
                lineHeight: 1.05,
                whiteSpace: 'nowrap'
              }}
            >
              <span style={{ color: isAdminRoute ? '#FFFFFF' : '#16325B' }}>LOS PORTALES </span>
              <span style={{ color: isAdminRoute ? '#6AB0CE' : '#1E6082' }}>RENT</span>
            </div>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '1.2px',
                textTransform: 'uppercase',
                color: isAdminRoute ? '#D4B26E' : '#BA9245',
                marginTop: '2px'
              }}
            >
              {isAdminRoute ? 'Panel Administrador' : 'Alquiler de Departamentos'}
            </div>
          </div>
        </Link>

        {/* Navegación Desktop */}
        {!isAdminRoute && (
          <nav
            className="nav-desktop"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{
                    padding: '9px 15px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: active ? 700 : 500,
                    color: active ? '#16325B' : '#4B5D73',
                    backgroundColor: active ? '#EEF6FA' : 'transparent',
                    borderBottom: active ? '2px solid #BA9245' : '2px solid transparent',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Acciones Derecha */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {!isAdminRoute ? (
            <>
              <Link to="/reservar-cita" className="btn btn-gold btn-sm nav-desktop-cta">
                <CalendarCheck size={16} />
                Agendar visita
              </Link>
              {isAdmin ? (
                <Link to="/admin/citas" className="btn btn-primary btn-sm">
                  <LayoutDashboard size={15} />
                  Panel Admin
                </Link>
              ) : (
                <Link to="/admin/login" className="btn btn-outline btn-sm">
                  <ShieldCheck size={15} />
                  Admin
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/" className="btn btn-ghost-dark btn-sm">
                <Home size={15} />
                Ver sitio público
              </Link>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '5px 12px',
                  borderRadius: '999px',
                  backgroundColor: '#16325B',
                  border: '1px solid #29779E',
                  fontSize: '13px',
                  color: '#FFFFFF'
                }}
              >
                <span
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: '#BA9245',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 700
                  }}
                >
                  {(admin?.nombres || 'A').charAt(0).toUpperCase()}
                </span>
                <span>{admin?.nombres || 'Administrador'}</span>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                style={{
                  backgroundColor: '#1E3352',
                  color: '#FFFFFF',
                  borderColor: '#2E4A73'
                }}
              >
                <LogOut size={15} />
                Salir
              </button>
            </>
          )}

          {!isAdminRoute && (
            <button
              type="button"
              className="btn btn-outline btn-sm nav-mobile-toggle"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Abrir menú"
              style={{ display: 'none' }}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}
        </div>
      </div>

      {/* Menú móvil */}
      {!isAdminRoute && mobileOpen && (
        <div
          style={{
            borderTop: '1px solid #DCE4EE',
            backgroundColor: '#FFFFFF',
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                fontWeight: isActive(link.to) ? 700 : 500,
                backgroundColor: isActive(link.to) ? '#EEF6FA' : 'transparent',
                color: isActive(link.to) ? '#16325B' : '#132238'
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 820px) {
          .nav-desktop, .nav-desktop-cta { display: none !important; }
          .nav-mobile-toggle { display: inline-flex !important; }
        }
      `}</style>
    </header>
  );
}
