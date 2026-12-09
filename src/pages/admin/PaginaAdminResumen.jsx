import React from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  Building2,
  Home,
  ArrowRight,
  Clock
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ESTADOS_CITA, formatFechaLegible } from '../../utils/formatters';

export default function PaginaAdminResumen() {
  const { propiedad, departamentos, citas } = useData();

  const citasEnCurso = citas.filter((c) => c.estado === 'en_curso');
  const citasListas = citas.filter((c) => c.estado === 'listo');
  const citasCerradas = citas.filter((c) => c.estado === 'cerrado');
  const deptosDisponibles = departamentos.filter((d) => d.disponibilidad === 'disponible');
  const deptosAlquilados = departamentos.filter((d) => d.disponibilidad === 'alquilado');

  const kpis = [
    {
      label: 'Citas en curso',
      value: citasEnCurso.length,
      sub: 'Pendientes de atención',
      accent: '#1E6082',
      to: '/admin/citas'
    },
    {
      label: 'Citas listas / cerradas',
      value: citasListas.length + citasCerradas.length,
      sub: `${citasListas.length} listas · ${citasCerradas.length} cerradas`,
      accent: '#BA9245',
      to: '/admin/citas'
    },
    {
      label: 'Pisos disponibles',
      value: deptosDisponibles.length,
      sub: `De ${departamentos.length} unidades registradas`,
      accent: '#287D7B',
      to: '/admin/departamentos'
    },
    {
      label: 'Pisos alquilados',
      value: deptosAlquilados.length,
      sub: 'Ocupación actual',
      accent: '#16325B',
      to: '/admin/departamentos'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', marginBottom: '4px' }}>Resumen general</h1>
          <p style={{ color: '#475569', fontSize: '14.5px' }}>
            Estado actual de <strong>{propiedad?.nombre || 'tu propiedad'}</strong> en tiempo real.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/admin/citas" className="btn btn-primary btn-sm">
            <CalendarClock size={16} /> Gestionar citas
          </Link>
          <Link to="/admin/departamentos" className="btn btn-dark btn-sm">
            <Building2 size={16} /> Gestionar pisos
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid-4">
        {kpis.map((k) => (
          <Link
            key={k.label}
            to={k.to}
            className="card card-padded"
            style={{ borderTop: `4px solid ${k.accent}`, display: 'block' }}
          >
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
              {k.label}
            </div>
            <div style={{ fontFamily: 'var(--font-title)', fontSize: '34px', fontWeight: 700, color: '#0A0E17', margin: '6px 0 4px' }}>
              {k.value}
            </div>
            <div style={{ fontSize: '13px', color: '#475569' }}>{k.sub}</div>
          </Link>
        ))}
      </div>

      {/* Próximas citas en curso */}
      <div className="card card-padded">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '19px' }}>Próximas citas en curso</h2>
            <p style={{ fontSize: '13.5px', color: '#475569' }}>
              Solicitudes activas listas para atender, marcar como listas, cerrar o cancelar.
            </p>
          </div>
          <Link to="/admin/citas" className="btn btn-outline-blue btn-sm">
            Ver todas <ArrowRight size={14} />
          </Link>
        </div>

        {citasEnCurso.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', backgroundColor: '#F8FAFC', borderRadius: '12px' }}>
            No hay citas en curso en este momento.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {citasEnCurso.slice(0, 5).map((c) => (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <strong style={{ color: '#0A0E17' }}>{c.codigoCita}</strong>
                    <span className={`badge ${ESTADOS_CITA[c.estado].badgeClass}`}>{ESTADOS_CITA[c.estado].label}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '14.5px' }}>{c.nombres}</div>
                  <div style={{ fontSize: '13px', color: '#475569' }}>
                    DNI: {c.dni} · Tel: {c.telefono} ·{' '}
                    {c.departamento ? c.departamento.titulo : 'Consulta general'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: '#1E6082', fontSize: '14px' }}>
                    {formatFechaLegible(c.fechaCita)}
                  </div>
                  <div style={{ fontSize: '13px', color: '#0A0E17', fontWeight: 600 }}>{c.horarioEtiqueta}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Accesos rápidos */}
      <div className="grid-3">
        <Link to="/admin/propiedad" className="card card-padded" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#EEF6FA', color: '#1E6082', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Home size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#0A0E17' }}>Editar datos y fotos de la casa</div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>Dirección, reglas, teléfonos y galería</div>
          </div>
        </Link>
        <Link to="/admin/horarios" className="card card-padded" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#16325B', color: '#D4B26E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Clock size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#0A0E17' }}>Configurar horarios de atención</div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>Define los bloques disponibles para citas</div>
          </div>
        </Link>
        <Link to="/admin/departamentos" className="card card-padded" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#EEF6FA', color: '#1E6082', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#0A0E17' }}>Publicar o editar un piso</div>
            <div style={{ fontSize: '13px', color: '#64748B' }}>Precios en S/ o $, fotos y servicios</div>
          </div>
        </Link>
      </div>
    </div>
  );
}
