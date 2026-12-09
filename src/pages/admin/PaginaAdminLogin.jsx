import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function PaginaAdminLogin() {
  const { isAdmin, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAdmin) {
    return <Navigate to="/admin/citas" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!correo.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);
    try {
      const admin = await login(correo, password);
      notify({
        type: 'success',
        title: `Bienvenido, ${admin.nombres}`,
        message: 'Has ingresado al panel de administración de LOS PORTALES RENT.'
      });
      navigate('/admin/citas');
    } catch (err) {
      setError(err.message || 'Credenciales incorrectas o servidor no disponible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 16px',
        background: 'linear-gradient(135deg, #0B1526 0%, #16325B 55%, #1E6082 100%)'
      }}
    >
      <div
        className="card card-padded"
        style={{
          width: '100%',
          maxWidth: '430px',
          borderRadius: '20px',
          borderTop: '5px solid #BA9245'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <img
            src="/logo-los-portales-rent.png"
            alt="LOS PORTALES RENT - Alquiler de Departamentos"
            style={{ height: '94px', width: 'auto', margin: '0 auto 14px', display: 'block', objectFit: 'contain' }}
          />
          <h1 style={{ fontSize: '21px', marginBottom: '4px', color: '#16325B' }}>Acceso Administrador</h1>
          <p style={{ fontSize: '13.5px', color: '#4B5D73' }}>
            Gestiona pisos, fotos, horarios de atención y citas en curso.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate autoComplete="off">
          <div className="form-group">
            <label className="form-label" htmlFor="admin-correo">
              <Mail size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              Correo electrónico
            </label>
            <input
              id="admin-correo"
              type="email"
              className="form-input"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="Ingresa tu correo"
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-pass">
              <Lock size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              Contraseña
            </label>
            <input
              id="admin-pass"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div
              style={{
                backgroundColor: '#FEE2E2',
                border: '1px solid #FECACA',
                color: '#991B1B',
                borderRadius: '10px',
                padding: '10px 12px',
                fontSize: '13px',
                marginBottom: '14px',
                fontWeight: 500
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            <LogIn size={17} />
            {loading ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <Link to="/" style={{ fontSize: '13.5px', color: '#4B5D73', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ArrowLeft size={14} /> Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  );
}
