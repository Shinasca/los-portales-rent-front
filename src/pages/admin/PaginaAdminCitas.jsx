import React, { useMemo, useState } from 'react';
import {
  Search,
  CheckCircle2,
  Archive,
  XCircle,
  RotateCcw,
  Phone,
  CreditCard,
  Calendar,
  Clock,
  Building2,
  MessageSquare,
  Trash2
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { citasService } from '../../services/storageService';
import { ESTADOS_CITA, formatFechaLegible } from '../../utils/formatters';

const PESTAÑAS = [
  { id: 'en_curso', label: 'En curso' },
  { id: 'listo', label: 'Listas' },
  { id: 'cerrado', label: 'Cerradas' },
  { id: 'cancelado', label: 'Canceladas' },
  { id: 'todas', label: 'Todas' }
];

export default function PaginaAdminCitas() {
  const { citas, refreshAll } = useData();
  const { notify } = useToast();

  const [tab, setTab] = useState('en_curso');
  const [busqueda, setBusqueda] = useState('');
  const [procesandoId, setProcesandoId] = useState(null);

  // Modal de cancelación
  const [citaACancelar, setCitaACancelar] = useState(null);
  const [motivoCancelacion, setMotivoCancelacion] = useState('');

  const conteos = useMemo(() => ({
    en_curso: citas.filter((c) => c.estado === 'en_curso').length,
    listo: citas.filter((c) => c.estado === 'listo').length,
    cerrado: citas.filter((c) => c.estado === 'cerrado').length,
    cancelado: citas.filter((c) => c.estado === 'cancelado').length,
    todas: citas.length
  }), [citas]);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return citas.filter((c) => {
      if (tab !== 'todas' && c.estado !== tab) return false;
      if (q) {
        const texto = `${c.codigoCita} ${c.nombres} ${c.dni} ${c.telefono} ${c.departamento?.titulo || 'consulta general'}`.toLowerCase();
        if (!texto.includes(q)) return false;
      }
      return true;
    });
  }, [citas, tab, busqueda]);

  const cambiarEstado = async (cita, nuevoEstado, extra = {}) => {
    setProcesandoId(cita.id);
    try {
      await citasService.updateEstado(cita.id, nuevoEstado, extra);
      notify({
        type: nuevoEstado === 'cancelado' ? 'info' : 'success',
        title: `Cita ${cita.codigoCita} actualizada`,
        message: `El estado cambió a "${ESTADOS_CITA[nuevoEstado]?.label || nuevoEstado}".`
      });
    } catch (err) {
      notify({
        type: 'danger',
        title: 'Error al actualizar cita',
        message: err.message
      });
    } finally {
      setProcesandoId(null);
    }
  };

  const confirmarCancelacion = async (e) => {
    e.preventDefault();
    if (!citaACancelar) return;
    await cambiarEstado(citaACancelar, 'cancelado', {
      motivoCancelacion: motivoCancelacion.trim() || 'Cancelada por el administrador.'
    });
    setCitaACancelar(null);
    setMotivoCancelacion('');
  };

  const eliminarCita = async (cita) => {
    if (!window.confirm(`¿Eliminar definitivamente el registro de la cita ${cita.codigoCita}?`)) return;
    setProcesandoId(cita.id);
    try {
      await citasService.remove(cita.id);
      notify({
        type: 'info',
        title: 'Cita eliminada',
        message: `Se eliminó la cita ${cita.codigoCita}.`
      });
    } catch (err) {
      notify({
        type: 'danger',
        title: 'No se pudo eliminar',
        message: err.message
      });
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', marginBottom: '4px' }}>Gestión de citas</h1>
          <p style={{ color: '#475569', fontSize: '14.5px' }}>
            Visualiza las citas en curso y márcalas como <strong>Listo</strong>, <strong>Cerrado</strong> o <strong>Cancelado</strong>.
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={refreshAll}>
          <RotateCcw size={15} /> Actualizar lista
        </button>
      </div>

      {/* Pestañas + Buscador */}
      <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {PESTAÑAS.map((p) => {
            const active = tab === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setTab(p.id)}
                style={{
                  padding: '9px 16px',
                  borderRadius: '10px',
                  border: active ? '1.5px solid #16325B' : '1.5px solid #DCE4EE',
                  backgroundColor: active ? '#16325B' : '#FFFFFF',
                  color: active ? '#FFFFFF' : '#16325B',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>{p.label}</span>
                <span
                  style={{
                    backgroundColor: active ? '#BA9245' : '#EEF6FA',
                    color: active ? '#FFFFFF' : '#1E6082',
                    borderRadius: '999px',
                    padding: '1px 8px',
                    fontSize: '12px'
                  }}
                >
                  {conteos[p.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ position: 'relative', maxWidth: '420px' }}>
          <Search size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '14px' }} />
          <input
            className="form-input"
            style={{ paddingLeft: '36px' }}
            placeholder="Buscar por nombre, DNI, teléfono o código..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {/* Lista de citas */}
      {filtradas.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: '44px 20px', color: '#64748B' }}>
          No hay citas en esta categoría.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filtradas.map((cita) => {
            const badge = ESTADOS_CITA[cita.estado] || ESTADOS_CITA.en_curso;
            const busy = procesandoId === cita.id;
            return (
              <div
                key={cita.id}
                className="card card-padded"
                style={{
                  borderLeft: `5px solid ${
                    cita.estado === 'en_curso'
                      ? '#1E6082'
                      : cita.estado === 'listo'
                      ? '#287D7B'
                      : cita.estado === 'cerrado'
                      ? '#16325B'
                      : '#B91C1C'
                  }`
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}
                >
                  <div style={{ flex: 1, minWidth: '250px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                      <span style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '16px', color: '#0A0E17' }}>
                        {cita.codigoCita}
                      </span>
                      <span className={`badge ${badge.badgeClass}`}>{badge.label}</span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#1E6082',
                          backgroundColor: '#EEF6FA',
                          padding: '4px 10px',
                          borderRadius: '8px'
                        }}
                      >
                        <Calendar size={14} /> {formatFechaLegible(cita.fechaCita)}
                        <Clock size={14} style={{ marginLeft: '4px' }} /> {cita.horarioEtiqueta}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>{cita.nombres}</h3>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13.5px', color: '#334155', marginBottom: '10px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <CreditCard size={15} color="#1E6082" /> <strong>DNI:</strong> {cita.dni}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={15} color="#1E6082" /> <strong>Teléfono:</strong> {cita.telefono}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Building2 size={15} color="#1E6082" />
                        <strong>Inmueble:</strong>{' '}
                        {cita.departamento
                          ? `${cita.departamento.codigo} · ${cita.departamento.titulo} (Piso ${cita.departamento.piso})`
                          : 'Consulta general (opcional sin seleccionar)'}
                      </span>
                    </div>

                    {cita.comentarios && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '8px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: '10px',
                          padding: '10px 12px',
                          fontSize: '13px',
                          color: '#334155'
                        }}
                      >
                        <MessageSquare size={15} color="#1E6082" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <span>{cita.comentarios}</span>
                      </div>
                    )}

                    {cita.estado === 'cancelado' && cita.motivoCancelacion && (
                      <div
                        style={{
                          marginTop: '8px',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#FEE2E2',
                          color: '#991B1B',
                          fontSize: '13px'
                        }}
                      >
                        <strong>Motivo de cancelación:</strong> {cita.motivoCancelacion}
                      </div>
                    )}
                  </div>

                  {/* Botones de acción de estado */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '190px' }}>
                    {cita.estado !== 'listo' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={busy}
                        onClick={() => cambiarEstado(cita, 'listo')}
                      >
                        <CheckCircle2 size={15} /> Marcar como Listo
                      </button>
                    )}

                    {cita.estado !== 'cerrado' && (
                      <button
                        type="button"
                        className="btn btn-dark btn-sm"
                        disabled={busy}
                        onClick={() => cambiarEstado(cita, 'cerrado')}
                      >
                        <Archive size={15} /> Marcar como Cerrado
                      </button>
                    )}

                    {cita.estado !== 'cancelado' && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={busy}
                        onClick={() => {
                          setCitaACancelar(cita);
                          setMotivoCancelacion('');
                        }}
                      >
                        <XCircle size={15} /> Cancelar cita
                      </button>
                    )}

                    {cita.estado !== 'en_curso' && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        disabled={busy}
                        onClick={() => cambiarEstado(cita, 'en_curso')}
                      >
                        <RotateCcw size={14} /> Volver a En curso
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={busy}
                      onClick={() => eliminarCita(cita)}
                      style={{ color: '#64748B' }}
                    >
                      <Trash2 size={14} /> Eliminar registro
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Cancelar Cita */}
      {citaACancelar && (
        <div className="modal-overlay" onClick={() => setCitaACancelar(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', marginBottom: '6px' }}>
              Cancelar cita {citaACancelar.codigoCita}
            </h2>
            <p style={{ fontSize: '13.5px', color: '#475569', marginBottom: '16px' }}>
              Al cancelar esta cita de <strong>{citaACancelar.nombres}</strong>, el horario{' '}
              <strong>{citaACancelar.horarioEtiqueta}</strong> del {formatFechaLegible(citaACancelar.fechaCita)} volverá a quedar disponible para otros visitantes.
            </p>
            <form onSubmit={confirmarCancelacion}>
              <div className="form-group">
                <label className="form-label" htmlFor="motivo-cancel">
                  Motivo de cancelación <span className="opt">(Opcional)</span>
                </label>
                <textarea
                  id="motivo-cancel"
                  className="form-textarea"
                  placeholder="Ej. Reprogramación solicitada por el visitante / No se presentó..."
                  value={motivoCancelacion}
                  onChange={(e) => setMotivoCancelacion(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setCitaACancelar(null)}>
                  Volver
                </button>
                <button type="submit" className="btn btn-danger">
                  Confirmar cancelación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
