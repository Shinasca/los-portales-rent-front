import React, { useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function PaginaAdminCuenta() {
  const { admin, updateProfile, changePassword } = useAuth();
  const { notify } = useToast();

  const [nombres, setNombres] = useState(admin?.nombres || '');
  const [apellidos, setApellidos] = useState(admin?.apellidos || '');
  const [correo, setCorreo] = useState(admin?.correo || '');
  const [telefono, setTelefono] = useState(admin?.telefono || '');
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);

  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [guardandoPass, setGuardandoPass] = useState(false);

  const guardarPerfil = async (e) => {
    e.preventDefault();
    setGuardandoPerfil(true);
    try {
      await updateProfile({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        correo: correo.trim().toLowerCase(),
        telefono: telefono.trim()
      });
      notify({ type: 'success', title: 'Perfil actualizado', message: 'Tus datos de administrador fueron guardados.' });
    } catch (err) {
      notify({ type: 'danger', title: 'Error', message: err.message });
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const guardarPassword = async (e) => {
    e.preventDefault();
    if (nueva.length < 6) {
      notify({ type: 'danger', title: 'Contraseña corta', message: 'Usa al menos 6 caracteres.' });
      return;
    }
    if (nueva !== confirmar) {
      notify({ type: 'danger', title: 'No coinciden', message: 'La confirmación debe coincidir con la nueva contraseña.' });
      return;
    }

    setGuardandoPass(true);
    try {
      await changePassword(actual, nueva);
      setActual('');
      setNueva('');
      setConfirmar('');
      notify({ type: 'success', title: 'Contraseña cambiada', message: 'Tu nueva contraseña ya está activa.' });
    } catch (err) {
      notify({ type: 'danger', title: 'No se pudo cambiar', message: err.message });
    } finally {
      setGuardandoPass(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '760px' }}>
      <div>
        <h1 style={{ fontSize: '26px', marginBottom: '4px' }}>Mi cuenta administrador</h1>
        <p style={{ color: '#475569', fontSize: '14.5px' }}>
          Actualiza tus datos personales y credenciales de acceso al panel.
        </p>
      </div>

      <form className="card card-padded" onSubmit={guardarPerfil}>
        <h2 style={{ fontSize: '18px', marginBottom: '14px' }}>Datos del administrador</h2>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Nombres</label>
            <input className="form-input" value={nombres} onChange={(e) => setNombres(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Apellidos</label>
            <input className="form-input" value={apellidos} onChange={(e) => setApellidos(e.target.value)} />
          </div>
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Correo</label>
            <input type="email" className="form-input" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Teléfono</label>
            <input className="form-input" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" disabled={guardandoPerfil}>
          <Save size={16} /> {guardandoPerfil ? 'Guardando...' : 'Guardar datos'}
        </button>
      </form>

      <form className="card card-padded" onSubmit={guardarPassword}>
        <h2 style={{ fontSize: '18px', marginBottom: '14px' }}>Cambiar contraseña</h2>
        <div className="form-group">
          <label className="form-label">Contraseña actual</label>
          <input type="password" className="form-input" value={actual} onChange={(e) => setActual(e.target.value)} required />
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Nueva contraseña</label>
            <input type="password" className="form-input" value={nueva} onChange={(e) => setNueva(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Confirmar nueva contraseña</label>
            <input type="password" className="form-input" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} required />
          </div>
        </div>
        <button type="submit" className="btn btn-dark" disabled={guardandoPass}>
          <KeyRound size={16} /> {guardandoPass ? 'Actualizando...' : 'Actualizar contraseña'}
        </button>
      </form>
    </div>
  );
}
