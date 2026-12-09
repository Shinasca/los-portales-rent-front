import React, { useEffect, useState } from 'react';
import { Save, Clock, RotateCcw } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { propiedadService } from '../../services/storageService';
import { DIAS_SEMANA } from '../../utils/formatters';

function construirHorarios(origen = []) {
  return DIAS_SEMANA.map((d) => {
    const ex = origen.find((h) => h.dia === d.id);
    return {
      dia: d.id,
      abierto: ex ? Boolean(ex.abierto) : d.id !== 'domingo',
      horaApertura: ex?.horaApertura || '09:00',
      horaCierre: ex?.horaCierre || '18:00',
      intervaloMin: Number(ex?.intervaloMin || 60)
    };
  });
}

function generarVistaPrevia(horario) {
  if (!horario?.abierto) return [];
  const [h1, m1] = String(horario.horaApertura || '09:00').split(':').map(Number);
  const [h2, m2] = String(horario.horaCierre || '18:00').split(':').map(Number);
  const inicio = h1 * 60 + m1;
  const fin = h2 * 60 + m2;
  const paso = Number(horario.intervaloMin || 60);
  if (!Number.isFinite(inicio) || !Number.isFinite(fin) || inicio >= fin || paso < 15) return [];

  const franjas = [];
  for (let min = inicio; min + paso <= fin; min += paso) {
    const a = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
    const b = `${String(Math.floor((min + paso) / 60)).padStart(2, '0')}:${String((min + paso) % 60).padStart(2, '0')}`;
    franjas.push(`${a} - ${b}`);
  }
  return franjas;
}

export default function PaginaAdminHorarios() {
  const { propiedad } = useData();
  const { notify } = useToast();

  const [horarios, setHorarios] = useState(() => construirHorarios(propiedad?.horariosAtencion));
  const [diaPreview, setDiaPreview] = useState('lunes');
  const [hayCambios, setHayCambios] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!hayCambios && propiedad?.horariosAtencion) {
      setHorarios(construirHorarios(propiedad.horariosAtencion));
    }
  }, [propiedad, hayCambios]);

  const actualizar = (dia, campo, valor) => {
    setHorarios((prev) =>
      prev.map((h) => (h.dia === dia ? { ...h, [campo]: valor } : h))
    );
    setHayCambios(true);
  };

  const guardar = async () => {
    for (const h of horarios) {
      if (h.abierto && h.horaApertura >= h.horaCierre) {
        notify({
          type: 'danger',
          title: 'Horario inválido',
          message: `En ${h.dia}, la hora de cierre debe ser posterior a la apertura.`
        });
        return;
      }
    }

    setGuardando(true);
    try {
      await propiedadService.updateHorarios(horarios);
      setHayCambios(false);
      notify({
        type: 'success',
        title: 'Horarios actualizados',
        message: 'Los bloques disponibles para reservar cita ya fueron actualizados.'
      });
    } catch (err) {
      notify({ type: 'danger', title: 'Error al guardar horarios', message: err.message });
    } finally {
      setGuardando(false);
    }
  };

  const diasActivos = horarios.filter((h) => h.abierto).length;
  const horarioPreview = horarios.find((h) => h.dia === diaPreview);
  const franjasPreview = generarVistaPrevia(horarioPreview);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '940px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', marginBottom: '4px' }}>Horarios de atención</h1>
          <p style={{ color: '#475569', fontSize: '14.5px' }}>
            Configura los días, horas y duración de cada visita. Estos bloques aparecerán automáticamente en <strong>Reservar cita</strong>.
          </p>
        </div>
        <span className="badge badge-blue" style={{ padding: '8px 14px', fontSize: '13px' }}>
          <Clock size={14} /> {diasActivos} de 7 días con atención
        </span>
      </div>

      <div className="card card-padded" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '620px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #E2E8F0', textAlign: 'left', fontSize: '12px', color: '#64748B', textTransform: 'uppercase' }}>
              <th style={{ padding: '10px 8px' }}>Día</th>
              <th style={{ padding: '10px 8px' }}>Disponible</th>
              <th style={{ padding: '10px 8px' }}>Hora inicio</th>
              <th style={{ padding: '10px 8px' }}>Hora fin</th>
              <th style={{ padding: '10px 8px' }}>Duración cita</th>
              <th style={{ padding: '10px 8px' }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {horarios.map((h) => {
              const infoDia = DIAS_SEMANA.find((d) => d.id === h.dia);
              return (
                <tr key={h.dia} style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '12px 8px', fontWeight: 700, color: '#0A0E17' }}>
                    {infoDia?.nombre}
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <input
                      type="checkbox"
                      checked={h.abierto}
                      onChange={(e) => actualizar(h.dia, 'abierto', e.target.checked)}
                      style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#16325B' }}
                    />
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <input
                      type="time"
                      className="form-input"
                      style={{ minHeight: '38px', width: '130px' }}
                      disabled={!h.abierto}
                      value={h.horaApertura}
                      onChange={(e) => actualizar(h.dia, 'horaApertura', e.target.value)}
                    />
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <input
                      type="time"
                      className="form-input"
                      style={{ minHeight: '38px', width: '130px' }}
                      disabled={!h.abierto}
                      value={h.horaCierre}
                      onChange={(e) => actualizar(h.dia, 'horaCierre', e.target.value)}
                    />
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <select
                      className="form-select"
                      style={{ minHeight: '38px', width: '130px' }}
                      disabled={!h.abierto}
                      value={h.intervaloMin}
                      onChange={(e) => actualizar(h.dia, 'intervaloMin', Number(e.target.value))}
                    >
                      <option value={30}>30 minutos</option>
                      <option value={45}>45 minutos</option>
                      <option value={60}>60 minutos</option>
                    </select>
                  </td>
                  <td style={{ padding: '12px 8px' }}>
                    <span className={`badge ${h.abierto ? 'badge-blue' : 'badge-slate'}`}>
                      {h.abierto ? 'Atiende' : 'Cerrado'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={!hayCambios}
            onClick={() => {
              setHorarios(construirHorarios(propiedad?.horariosAtencion));
              setHayCambios(false);
            }}
          >
            <RotateCcw size={15} /> Descartar cambios
          </button>
          <button type="button" className="btn btn-primary" disabled={!hayCambios || guardando} onClick={guardar}>
            <Save size={16} /> {guardando ? 'Guardando...' : 'Guardar horarios'}
          </button>
        </div>
      </div>

      {/* Vista previa de franjas */}
      <div className="card card-padded">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '18px' }}>Vista previa de horarios para reservar</h2>
            <p style={{ fontSize: '13.5px', color: '#475569' }}>
              Así verán los visitantes los bloques disponibles al agendar su visita.
            </p>
          </div>
          <select
            className="form-select"
            style={{ width: '180px', minHeight: '38px' }}
            value={diaPreview}
            onChange={(e) => setDiaPreview(e.target.value)}
          >
            {DIAS_SEMANA.map((d) => (
              <option key={d.id} value={d.id}>{d.nombre}</option>
            ))}
          </select>
        </div>

        {!horarioPreview?.abierto ? (
          <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#0A0E17', color: '#CBD5E1', fontSize: '14px' }}>
            Sin atención configurada para este día.
          </div>
        ) : franjasPreview.length === 0 ? (
          <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#F8FAFC', color: '#64748B', fontSize: '14px' }}>
            Revisa las horas de apertura y cierre para generar franjas válidas.
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {franjasPreview.map((f) => (
              <span
                key={f}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  backgroundColor: '#EEF6FA',
                  border: '1px solid #D7EBF4',
                  color: '#1E6082',
                  fontWeight: 700,
                  fontSize: '13.5px'
                }}
              >
                {f}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
