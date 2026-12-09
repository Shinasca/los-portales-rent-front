import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Maximize2,
  Layers,
  CheckCircle2,
  CalendarCheck,
  MapPin,
  Phone,
  Sofa,
  PawPrint,
  Trees,
  Users,
  FileCheck2,
  Ban
} from 'lucide-react';
import { useData } from '../context/DataContext';
import {
  formatPrecio,
  formatTipo,
  formatPiso,
  ESTADOS_DISPONIBILIDAD,
  PLACEHOLDER_IMG
} from '../utils/formatters';

const FOTOS_PARQUE = [
  { url: '/imagenes/parque-jardines.jpg', titulo: 'Áreas verdes del parque' },
  { url: '/imagenes/parque-glorieta.jpg', titulo: 'Glorieta y descanso' },
  { url: '/imagenes/parque-cancha.jpg', titulo: 'Losa deportiva cercana' }
];

const REQUISITOS = [
  'DNI vigente de los adultos a vivir.',
  'Antecedentes policiales actualizados.',
  'Boletas de pago de trabajo.',
  'Constancia de no estar reportado en Infocorp.'
];

export default function PaginaDetalleDepartamento() {
  const { id } = useParams();
  const { departamentos, propiedad, loading } = useData();
  const [fotoActiva, setFotoActiva] = useState(0);

  useEffect(() => {
    setFotoActiva(0);
  }, [id]);

  const departamento = departamentos.find((d) => d.id === String(id));

  if (loading) {
    return (
      <div className="contenedor" style={{ padding: '48px 24px', textAlign: 'center', color: '#4B5D73' }}>
        Cargando detalles del inmueble...
      </div>
    );
  }

  if (!departamento) {
    return (
      <div className="contenedor" style={{ padding: '56px 24px', textAlign: 'center' }}>
        <div className="card card-padded" style={{ maxWidth: '480px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '8px' }}>Departamento no encontrado</h2>
          <p style={{ color: '#4B5D73', marginBottom: '18px' }}>
            El inmueble que buscas no existe o fue retirado del catálogo.
          </p>
          <Link to="/departamentos" className="btn btn-primary">
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const fotos = departamento.fotos.length > 0
    ? departamento.fotos
    : [{ id: 'placeholder', url: PLACEHOLDER_IMG, titulo: departamento.titulo }];
  const fotoActual = fotos[fotoActiva] || fotos[0];
  const estado = ESTADOS_DISPONIBILIDAD[departamento.disponibilidad] || ESTADOS_DISPONIBILIDAD.disponible;

  return (
    <div className="contenedor" style={{ paddingTop: '28px', paddingBottom: '64px' }}>
      <Link
        to="/departamentos"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '14px',
          fontWeight: 600,
          color: '#1E6082',
          marginBottom: '20px'
        }}
      >
        <ArrowLeft size={16} /> Volver a pisos y departamentos
      </Link>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '28px',
          alignItems: 'start'
        }}
      >
        {/* Columna izquierda: Galería + Descripción + Parque cercano */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ position: 'relative', backgroundColor: '#0B1526', height: '420px' }}>
              <img
                src={fotoActual.url}
                alt={fotoActual.titulo || departamento.titulo}
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_IMG;
                }}
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', backgroundColor: '#0B1526' }}
              />
              <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '8px' }}>
                <span className={`badge ${estado.badgeClass}`}>{estado.label}</span>
                <span className="badge badge-dark">{formatPiso(departamento.piso)}</span>
              </div>
              {fotoActual.titulo && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '12px',
                    backgroundColor: 'rgba(11, 21, 38, 0.86)',
                    color: '#FFFFFF',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    borderLeft: '3px solid #BA9245'
                  }}
                >
                  {fotoActual.titulo}
                </div>
              )}
            </div>

            {fotos.length > 1 && (
              <div
                style={{
                  display: 'flex',
                  gap: '10px',
                  padding: '12px',
                  overflowX: 'auto',
                  backgroundColor: '#F6F8FB',
                  borderTop: '1px solid #DCE4EE'
                }}
              >
                {fotos.map((f, idx) => (
                  <button
                    key={f.id || idx}
                    type="button"
                    onClick={() => setFotoActiva(idx)}
                    style={{
                      padding: 0,
                      border: idx === fotoActiva ? '2.5px solid #BA9245' : '2px solid transparent',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      width: '92px',
                      height: '66px',
                      flexShrink: 0,
                      cursor: 'pointer',
                      backgroundColor: '#0B1526'
                    }}
                  >
                    <img
                      src={f.url}
                      alt={f.titulo || `Foto ${idx + 1}`}
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_IMG;
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="card card-padded">
            <h2 style={{ fontSize: '20px', marginBottom: '12px' }}>Descripción del inmueble</h2>
            <p style={{ color: '#334155', lineHeight: 1.7, marginBottom: '16px' }}>
              {departamento.descripcion || 'Sin descripción adicional.'}
            </p>
            {departamento.caracteristicasExtra && (
              <div
                style={{
                  backgroundColor: '#FBF6EA',
                  border: '1px solid #E8D5AE',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  fontSize: '14px',
                  color: '#132238'
                }}
              >
                <strong style={{ color: '#9B7632', display: 'block', marginBottom: '4px' }}>
                  Seguridad, mantenimiento y entorno
                </strong>
                {departamento.caracteristicasExtra}
              </div>
            )}

            {departamento.servicios.length > 0 && (
              <div style={{ marginTop: '22px' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>Servicios y características</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                  {departamento.servicios.map((srv) => (
                    <div
                      key={srv}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 12px',
                        borderRadius: '10px',
                        backgroundColor: '#F6F8FB',
                        border: '1px solid #DCE4EE',
                        fontSize: '13.5px',
                        fontWeight: 500
                      }}
                    >
                      <CheckCircle2 size={15} color="#287D7B" style={{ flexShrink: 0 }} />
                      <span>{srv}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Parque cercano y entorno */}
          <div className="card card-padded">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Trees size={18} color="#287D7B" />
              <h2 style={{ fontSize: '18px' }}>Cerca de un parque · Los Portales - Ate</h2>
            </div>
            <p style={{ fontSize: '13.5px', color: '#4B5D73', marginBottom: '14px' }}>
              {departamento.dormitorios === 1 ? 'La habitación tiene' : `Las ${departamento.dormitorios} habitaciones tienen`} vista bonita al parque en zona enrejada y tranquila, cerca de Real Plaza Puruchuco, Tambo, Tiendas Mass, 3A y mercados aledaños.
            </p>
            <div className="grid-3" style={{ gap: '10px' }}>
              {FOTOS_PARQUE.map((p) => (
                <div key={p.url} style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid #DCE4EE' }}>
                  <img
                    src={p.url}
                    alt={p.titulo}
                    style={{ width: '100%', height: '120px', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ padding: '7px 10px', fontSize: '12px', fontWeight: 600, color: '#16325B', backgroundColor: '#F6F8FB' }}>
                    {p.titulo}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna derecha: Ficha técnica + Requisitos + CTA Reservar Cita */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="card card-padded" style={{ borderTop: '4px solid #BA9245' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#1E6082', textTransform: 'uppercase' }}>
                {formatTipo(departamento.tipo)}
              </span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#9B7632' }}>
                Código: {departamento.codigo}
              </span>
            </div>

            <h1 style={{ fontSize: '23px', marginBottom: '16px' }}>{departamento.titulo}</h1>

            <div
              style={{
                background: 'linear-gradient(135deg, #0B1526 0%, #16325B 100%)',
                color: '#FFFFFF',
                borderRadius: '14px',
                padding: '18px 20px',
                marginBottom: '18px',
                border: '1px solid #1E3352'
              }}
            >
              <div style={{ fontSize: '12px', color: '#D4B26E', fontWeight: 700, textTransform: 'uppercase' }}>
                Alquiler mensual (Incluye Luz y Agua)
              </div>
              <div style={{ fontFamily: 'var(--font-title)', fontSize: '30px', fontWeight: 700 }}>
                {formatPrecio(departamento.precioMensual, departamento.moneda)}
                <span style={{ fontSize: '14px', color: '#9FB3C8', fontWeight: 500 }}> / mes</span>
              </div>
              <div style={{ fontSize: '13px', color: '#DCE4EE', marginTop: '6px' }}>
                Mantenimiento y vigilancia aparte: <strong style={{ color: '#D4B26E' }}>S/ 80</strong>
              </div>
              {departamento.garantia > 0 && (
                <div style={{ fontSize: '12.5px', color: '#DCE4EE', marginTop: '3px' }}>
                  Garantía y adelanto: <strong style={{ color: '#D4B26E' }}>{formatPrecio(departamento.garantia, departamento.moneda)}</strong>
                </div>
              )}
            </div>

            <div className="grid-2" style={{ marginBottom: '16px' }}>
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F6F8FB', border: '1px solid #DCE4EE' }}>
                <div style={{ fontSize: '12px', color: '#4B5D73' }}>Área aprox.</div>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                  <Maximize2 size={15} color="#1E6082" /> {departamento.areaM2} m²
                </div>
              </div>
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F6F8FB', border: '1px solid #DCE4EE' }}>
                <div style={{ fontSize: '12px', color: '#4B5D73' }}>Ubicación</div>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                  <Layers size={15} color="#BA9245" /> {formatPiso(departamento.piso)}
                </div>
              </div>
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F6F8FB', border: '1px solid #DCE4EE' }}>
                <div style={{ fontSize: '12px', color: '#4B5D73' }}>Habitaciones</div>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                  <BedDouble size={15} color="#1E6082" />{' '}
                  {departamento.dormitorios === 0
                    ? 'Ambiente libre'
                    : departamento.dormitorios === 1
                    ? '1 habitación'
                    : `${departamento.dormitorios} habitaciones`}
                </div>
              </div>
              <div style={{ padding: '12px', borderRadius: '10px', backgroundColor: '#F6F8FB', border: '1px solid #DCE4EE' }}>
                <div style={{ fontSize: '12px', color: '#4B5D73' }}>Baños</div>
                <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                  <Bath size={15} color="#1E6082" /> {departamento.banos}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <span className="badge badge-blue">
                <Users size={13} />{' '}
                {departamento.maxPersonas === 1
                  ? 'Máx. 1 persona adulta'
                  : `Máx. ${departamento.maxPersonas} personas adultas`}
              </span>
              <span className="badge badge-gold">
                <Sofa size={13} /> {departamento.amoblado ? 'Amoblado' : 'Sin amoblar'}
              </span>
              <span className={`badge ${departamento.permiteMascotas ? 'badge-teal' : 'badge-danger'}`}>
                <PawPrint size={13} /> {departamento.permiteMascotas ? 'Acepta mascotas' : 'No se aceptan mascotas'}
              </span>
              <span className="badge badge-slate">
                <Ban size={13} /> No incluye cochera
              </span>
            </div>

            <Link
              to={`/reservar-cita?departamentoId=${departamento.id}`}
              className="btn btn-gold btn-lg"
              style={{ width: '100%' }}
            >
              <CalendarCheck size={18} />
              Reservar cita para este piso
            </Link>
            <p style={{ fontSize: '12.5px', color: '#4B5D73', textAlign: 'center', marginTop: '10px' }}>
              No necesitas cuenta. Selecciona tu horario disponible en segundos.
            </p>
          </div>

          {/* Requisitos obligatorios */}
          <div className="card card-padded">
            <h3 style={{ fontSize: '16px', marginBottom: '12px', color: '#16325B' }}>Requisitos para alquilar</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
              {REQUISITOS.map((req) => (
                <div key={req} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13.5px', color: '#132238' }}>
                  <FileCheck2 size={16} color="#BA9245" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{req}</span>
                </div>
              ))}
            </div>

            {propiedad && (
              <div style={{ paddingTop: '12px', borderTop: '1px solid #DCE4EE', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px', color: '#334155' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <MapPin size={16} color="#BA9245" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{propiedad.direccion}, {propiedad.distrito}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={15} color="#287D7B" />
                  <span><strong>Informes y visitas:</strong> {propiedad.telefono}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
