import React from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Bath, Maximize2, Layers, CalendarCheck, ArrowRight } from 'lucide-react';
import {
  formatPrecio,
  formatTipo,
  formatPiso,
  ESTADOS_DISPONIBILIDAD,
  PLACEHOLDER_IMG
} from '../../utils/formatters';

export function DepartamentoCard({ departamento }) {
  const estado = ESTADOS_DISPONIBILIDAD[departamento.disponibilidad] || ESTADOS_DISPONIBILIDAD.disponible;
  const imgSrc = departamento.portada || PLACEHOLDER_IMG;

  return (
    <article
      className="card"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
      }}
    >
      <Link to={`/departamentos/${departamento.id}`} style={{ position: 'relative', display: 'block', height: '215px', backgroundColor: '#0B1526' }}>
        <img
          src={imgSrc}
          alt={departamento.titulo}
          onError={(e) => {
            e.currentTarget.src = PLACEHOLDER_IMG;
          }}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            display: 'flex',
            gap: '6px',
            flexWrap: 'wrap'
          }}
        >
          <span className={`badge ${estado.badgeClass}`} style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.18)' }}>
            {estado.label}
          </span>
          <span className="badge badge-dark">{formatPiso(departamento.piso)}</span>
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            backgroundColor: '#16325B',
            color: '#FFFFFF',
            padding: '6px 13px',
            borderRadius: '10px',
            fontFamily: 'var(--font-title)',
            fontWeight: 700,
            fontSize: '16px',
            border: '1.5px solid #BA9245',
            boxShadow: '0 4px 12px rgba(11, 21, 38, 0.35)'
          }}
        >
          {formatPrecio(departamento.precioMensual, departamento.moneda)}
          <span style={{ fontSize: '11px', fontWeight: 500, color: '#E8D5AE' }}> /mes</span>
        </div>
      </Link>

      <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#1E6082', textTransform: 'uppercase' }}>
              {formatTipo(departamento.tipo)}
            </span>
            <span style={{ fontSize: '12px', color: '#9B7632', fontWeight: 700 }}>
              {departamento.codigo}
            </span>
          </div>
          <Link to={`/departamentos/${departamento.id}`}>
            <h3 style={{ fontSize: '17px', color: '#16325B', marginBottom: '6px' }}>
              {departamento.titulo}
            </h3>
          </Link>
          <p
            style={{
              fontSize: '13.5px',
              color: '#4B5D73',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            {departamento.descripcion || 'Espacio moderno con excelente iluminación y ubicación.'}
          </p>
        </div>

        {/* Métricas clave */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            paddingTop: '10px',
            borderTop: '1px solid #DCE4EE',
            fontSize: '13px',
            color: '#132238',
            fontWeight: 600
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Maximize2 size={14} color="#1E6082" /> {departamento.areaM2} m²
          </span>
          {departamento.dormitorios > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <BedDouble size={14} color="#1E6082" /> {departamento.dormitorios} dorm.
            </span>
          )}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Bath size={14} color="#1E6082" /> {departamento.banos} baño{departamento.banos > 1 ? 's' : ''}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Layers size={14} color="#BA9245" /> Piso {departamento.piso}
          </span>
        </div>

        {/* Etiquetas rápidas */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {departamento.amoblado && <span className="badge badge-gold">Amoblado</span>}
          {departamento.permiteMascotas ? (
            <span className="badge badge-teal">Acepta mascotas</span>
          ) : (
            <span className="badge badge-danger">No mascotas</span>
          )}
          <span className="badge badge-slate">No incluye cochera</span>
        </div>

        {/* Acciones */}
        <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', gap: '8px' }}>
          <Link
            to={`/departamentos/${departamento.id}`}
            className="btn btn-outline btn-sm"
            style={{ flex: 1 }}
          >
            Ver detalle <ArrowRight size={14} />
          </Link>
          <Link
            to={`/reservar-cita?departamentoId=${departamento.id}`}
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
          >
            <CalendarCheck size={14} /> Cita
          </Link>
        </div>
      </div>
    </article>
  );
}
