import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  CalendarCheck,
  Building2,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Phone,
  ArrowRight,
  Trees,
  Users,
  Ban,
  FileCheck2,
  Droplets,
  Camera,
  Lock,
  ShoppingBag,
  X
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { DepartamentoCard } from '../components/common/DepartamentoCard';
import { nombreDia, PLACEHOLDER_IMG } from '../utils/formatters';

const FOTOS_PARQUE = [
  {
    url: '/imagenes/parque-jardines.jpg',
    titulo: 'Áreas verdes y caminatas',
    descripcion: 'Jardines arbolados y senderos tranquilos a pocos pasos del edificio.'
  },
  {
    url: '/imagenes/parque-glorieta.jpg',
    titulo: 'Glorieta y zona de descanso',
    descripcion: 'Bancas, sombra natural y entorno familiar dentro de zona enrejada.'
  },
  {
    url: '/imagenes/parque-cancha.jpg',
    titulo: 'Losa deportiva recreativa',
    descripcion: 'Cancha multiusos al aire libre para deporte y esparcimiento.'
  }
];

const LUGARES_CERCANOS = [
  'Parque con áreas verdes y losa deportiva',
  'Real Plaza Puruchuco',
  'Tambo',
  'Tiendas Mass',
  'Tiendas 3A',
  'Mercados aledaños'
];

const REQUISITOS_ALQUILER = [
  'DNI vigente de los adultos a vivir.',
  'Antecedentes policiales actualizados.',
  'Boletas de pago de trabajo.',
  'Constancia de no estar reportado en Infocorp.'
];

export default function PaginaInicio() {
  const { propiedad, departamentos, loading } = useData();
  const [fotoLightbox, setFotoLightbox] = useState(null);

  const disponibles = departamentos.filter((d) => d.disponibilidad === 'disponible');
  const destacados = disponibles.filter((d) => d.destacado);
  const mostrarDeptos = (destacados.length > 0 ? destacados : disponibles).slice(0, 6);

  const portadaCasa = propiedad?.fotografias?.[0] || '/imagenes/piso5-cocina-sala.jpg';
  const horariosAbiertos = (propiedad?.horariosAtencion || []).filter((h) => h.abierto);
  const telefonoContacto = propiedad?.telefono || '932-436 472';

  return (
    <div>
      {/* Hero oficial LOS PORTALES RENT */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0B1526 0%, #16325B 55%, #1E6082 100%)',
          color: '#FFFFFF',
          padding: '56px 0 68px',
          borderBottom: '4px solid #BA9245'
        }}
      >
        <div
          className="contenedor"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '40px',
            alignItems: 'center'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  backgroundColor: 'rgba(186, 146, 69, 0.2)',
                  border: '1px solid rgba(212, 178, 110, 0.55)',
                  color: '#F5E4BE',
                  padding: '6px 14px',
                  borderRadius: '999px',
                  fontSize: '12.5px',
                  fontWeight: 700
                }}
              >
                <MapPin size={14} color="#D4B26E" />
                {propiedad?.distrito || 'Los Portales - Ate, Lima'}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(40, 125, 123, 0.25)',
                  border: '1px solid rgba(188, 224, 221, 0.4)',
                  color: '#D4F2EF',
                  padding: '6px 12px',
                  borderRadius: '999px',
                  fontSize: '12.5px',
                  fontWeight: 600
                }}
              >
                <Trees size={14} /> Cerca de parque · Zona enrejada
              </span>
            </div>

            <h1
              style={{
                color: '#FFFFFF',
                fontSize: 'clamp(28px, 4vw, 44px)',
                lineHeight: 1.14,
                marginBottom: '10px',
                letterSpacing: '0.4px'
              }}
            >
              {propiedad?.nombre || 'LOS PORTALES RENT · Ate'}
            </h1>
            <div
              style={{
                color: '#D4B26E',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '1.5px',
                textTransform: 'uppercase',
                marginBottom: '14px'
              }}
            >
              Minidepartamentos de 60 m² aprox. · 5to Piso S/ 1,200 · 6to Piso S/ 1,000
            </div>

            <p style={{ color: '#DCE4EE', fontSize: '15.5px', lineHeight: 1.65, marginBottom: '24px' }}>
              {propiedad?.subtitulo ||
                'Minidepartamentos con 2 habitaciones y vista bonita al parque, cocina abierta, sala comedor y 1 baño. Incluye Luz y Agua (mantenimiento y vigilancia S/ 80 aparte).'}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '28px' }}>
              <Link to="/departamentos" className="btn btn-gold btn-lg">
                <Building2 size={18} />
                Ver pisos disponibles ({disponibles.length})
              </Link>
              <Link
                to="/reservar-cita"
                className="btn btn-lg"
                style={{ backgroundColor: '#FFFFFF', color: '#16325B' }}
              >
                <CalendarCheck size={18} />
                Reservar cita
              </Link>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '14px',
                borderTop: '1px solid rgba(255,255,255,0.16)',
                paddingTop: '18px'
              }}
            >
              <div>
                <div style={{ fontFamily: 'var(--font-title)', fontSize: '21px', fontWeight: 700, color: '#FFFFFF' }}>
                  Desde S/ 1,000
                </div>
                <div style={{ fontSize: '12px', color: '#D4B26E' }}>Incluye Luz y Agua</div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-title)', fontSize: '22px', fontWeight: 700, color: '#FFFFFF' }}>
                  60 m²
                </div>
                <div style={{ fontSize: '12px', color: '#D4B26E' }}>5to (2 hab.) · 6to (1 hab.)</div>
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-title)', fontSize: '22px', fontWeight: 700, color: '#FFFFFF' }}>
                  24 hrs
                </div>
                <div style={{ fontSize: '12px', color: '#D4B26E' }}>Vigilancia y cámaras</div>
              </div>
            </div>
          </div>

          <div
            style={{
              borderRadius: '20px',
              overflow: 'hidden',
              border: '2px solid rgba(212, 178, 110, 0.45)',
              boxShadow: '0 24px 48px rgba(0, 0, 0, 0.42)',
              backgroundColor: '#0B1526',
              position: 'relative'
            }}
          >
            <img
              src={portadaCasa}
              alt={propiedad?.nombre || 'Minidepartamento Los Portales - Ate'}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_IMG;
              }}
              style={{ width: '100%', height: '360px', objectFit: 'cover', display: 'block' }}
            />
            {/* Sello flotante con logo */}
            <div
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                padding: '8px 12px',
                borderRadius: '12px',
                boxShadow: '0 6px 18px rgba(11, 21, 38, 0.28)',
                border: '1px solid #E8D5AE'
              }}
            >
              <img
                src="/logo-los-portales-rent.png"
                alt="LOS PORTALES RENT"
                style={{ height: '42px', width: 'auto', display: 'block' }}
              />
            </div>

            <div
              style={{
                padding: '14px 18px',
                backgroundColor: '#0B1526',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', color: '#E2E8F0' }}>
                <MapPin size={16} color="#BA9245" />
                <span>{propiedad?.direccion || 'Urb. Los Portales, Ate'}</span>
              </div>
              <a
                href={`tel:${telefonoContacto.replace(/[^\d+]/g, '')}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#D4B26E', fontWeight: 700 }}
              >
                <Phone size={14} /> {telefonoContacto}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Pisos y Minidepartamentos Disponibles */}
      <section style={{ padding: '56px 0' }}>
        <div className="contenedor">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '16px',
              flexWrap: 'wrap',
              marginBottom: '28px'
            }}
          >
            <div>
              <span className="badge badge-gold" style={{ marginBottom: '8px' }}>
                Fotos reales · Los Portales - Ate
              </span>
              <h2 style={{ fontSize: '28px', color: '#16325B' }}>Minidepartamentos disponibles</h2>
              <p style={{ color: '#4B5D73', marginTop: '4px' }}>
                Explora cada ambiente del 5to y 6to piso y agenda tu visita sin crear cuenta.
              </p>
            </div>
            <Link to="/departamentos" className="btn btn-outline-blue">
              Ver catálogo completo <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="card card-padded" style={{ textAlign: 'center', color: '#4B5D73' }}>
              Cargando departamentos desde el servidor...
            </div>
          ) : mostrarDeptos.length === 0 ? (
            <div className="card card-padded" style={{ textAlign: 'center', color: '#4B5D73' }}>
              En este momento no hay departamentos publicados. Comunícate al <strong>{telefonoContacto}</strong> o reserva una cita para consultar próxima disponibilidad.
            </div>
          ) : (
            <div className={mostrarDeptos.length === 2 ? 'grid-2' : 'grid-3'}>
              {mostrarDeptos.map((dep) => (
                <DepartamentoCard key={dep.id} departamento={dep} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sección dedicada: Parque cercano y entorno */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid #DCE4EE',
          borderBottom: '1px solid #DCE4EE',
          padding: '56px 0'
        }}
      >
        <div className="contenedor">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '16px',
              flexWrap: 'wrap',
              marginBottom: '26px'
            }}
          >
            <div>
              <span className="badge badge-teal" style={{ marginBottom: '8px' }}>
                <Trees size={13} /> Ubicación privilegiada cerca de parque
              </span>
              <h2 style={{ fontSize: '28px', color: '#16325B' }}>
                Entorno tranquilo y parque a pocos pasos
              </h2>
              <p style={{ color: '#4B5D73', marginTop: '6px', maxWidth: '720px' }}>
                Los minidepartamentos cuentan con <strong>vista bonita al parque</strong> en una zona tranquila, segura y enrejada en <strong>Los Portales - Ate</strong>. Haz clic en cualquier fotografía para ampliarla.
              </p>
            </div>
          </div>

          {/* Galería de las 3 fotos reales del parque */}
          <div className="grid-3" style={{ marginBottom: '28px' }}>
            {FOTOS_PARQUE.map((item) => (
              <div
                key={item.url}
                className="card"
                style={{ overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.18s ease' }}
                onClick={() => setFotoLightbox(item)}
              >
                <div style={{ position: 'relative', height: '220px', backgroundColor: '#0B1526' }}>
                  <img
                    src={item.url}
                    alt={item.titulo}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <span
                    className="badge badge-dark"
                    style={{ position: 'absolute', top: '12px', left: '12px', opacity: 0.92 }}
                  >
                    <Trees size={12} color="#D4B26E" /> Parque cercano
                  </span>
                </div>
                <div style={{ padding: '16px 18px' }}>
                  <h3 style={{ fontSize: '16px', color: '#16325B', marginBottom: '4px' }}>{item.titulo}</h3>
                  <p style={{ fontSize: '13.5px', color: '#4B5D73' }}>{item.descripcion}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Lugares cercanos */}
          <div
            style={{
              backgroundColor: '#F6F8FB',
              border: '1px solid #DCE4EE',
              borderRadius: '16px',
              padding: '20px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#16325B', fontSize: '15px' }}>
              <ShoppingBag size={18} color="#BA9245" />
              Lugares cercanos y conectividad en Los Portales - Ate
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {LUGARES_CERCANOS.map((lugar) => (
                <span
                  key={lugar}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '999px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #DCE4EE',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: '#16325B'
                  }}
                >
                  <MapPin size={13} color="#287D7B" /> {lugar}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Seguridad, Requisitos y Horarios de Atención */}
      <section style={{ padding: '56px 0' }}>
        <div
          className="contenedor"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '24px'
          }}
        >
          {/* Seguridad y servicios del edificio */}
          <div className="card card-padded" style={{ borderTop: '4px solid #1E6082' }}>
            <span className="badge badge-blue" style={{ marginBottom: '10px' }}>
              Seguridad y servicios
            </span>
            <h2 style={{ fontSize: '21px', marginBottom: '14px' }}>
              Tranquilidad garantizada 24/7
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px', color: '#132238' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <CheckCircle2 size={18} color="#287D7B" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Alquiler mensual</strong> (5to piso <strong>S/ 1,200</strong> · 6to piso <strong>S/ 1,000</strong>) incluye <strong>Luz y Agua</strong>. Mantenimiento y vigilancia aparte (<strong>S/ 80</strong>).</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Droplets size={18} color="#1E6082" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>2 tanques de agua + 1 tanque subterráneo</strong> para asegurar suministro continuo (no falta agua).</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Camera size={18} color="#1E6082" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>Cámaras de seguridad interna y externa</strong> + <strong>vigilancia zonal las 24 horas</strong>.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Lock size={18} color="#BA9245" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span><strong>3 puertas de acceso</strong> para mayor seguridad en una <strong>zona tranquila y enrejada</strong>.</span>
              </div>
            </div>
          </div>

          {/* Condiciones y Requisitos */}
          <div className="card card-padded" style={{ borderTop: '4px solid #BA9245' }}>
            <span className="badge badge-gold" style={{ marginBottom: '10px' }}>
              Requisitos y condiciones
            </span>
            <h2 style={{ fontSize: '21px', marginBottom: '14px' }}>
              Requisitos para alquilar
            </h2>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              <span className="badge badge-blue">
                <Users size={13} /> Máximo 2 personas adultas
              </span>
              <span className="badge badge-danger">
                <Ban size={13} /> No se aceptan mascotas
              </span>
              <span className="badge badge-slate">
                <Ban size={13} /> No incluye cochera
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '18px' }}>
              {REQUISITOS_ALQUILER.map((req) => (
                <div key={req} style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', fontSize: '14px', color: '#132238' }}>
                  <FileCheck2 size={17} color="#BA9245" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{req}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: '12px',
                backgroundColor: '#FBF6EA',
                border: '1px solid #E8D5AE',
                fontSize: '13.5px',
                color: '#132238'
              }}
            >
              <strong style={{ color: '#9B7632' }}>Informes y visitas previa coordinación:</strong>{' '}
              <a href={`tel:${telefonoContacto.replace(/[^\d+]/g, '')}`} style={{ fontWeight: 700, color: '#16325B' }}>
                {telefonoContacto}
              </a>
            </div>
          </div>

          {/* Tarjeta de horarios de atención y reserva */}
          <div
            style={{
              background: 'linear-gradient(160deg, #0B1526 0%, #16325B 100%)',
              color: '#FFFFFF',
              borderRadius: '18px',
              padding: '26px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '18px',
              border: '1px solid #1E3352',
              borderTop: '4px solid #287D7B'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: '#BA9245',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Clock size={20} color="#FFFFFF" />
                </div>
                <div>
                  <h3 style={{ color: '#FFFFFF', fontSize: '18px' }}>Horarios de atención</h3>
                  <span style={{ fontSize: '12.5px', color: '#D4B26E' }}>Visitas previa coordinación</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginTop: '14px' }}>
                {horariosAbiertos.length > 0 ? (
                  horariosAbiertos.map((h) => (
                    <div
                      key={h.dia}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '7px 12px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255,255,255,0.07)',
                        fontSize: '13.5px'
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{nombreDia(h.dia)}</span>
                      <span style={{ color: '#D4B26E', fontWeight: 600 }}>
                        {h.horaApertura} - {h.horaCierre}
                      </span>
                    </div>
                  ))
                ) : (
                  <p style={{ color: '#9FB3C8', fontSize: '13.5px' }}>
                    Consulta los horarios disponibles en la sección de reserva de citas.
                  </p>
                )}
              </div>
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#DCE4EE', marginBottom: '12px' }}>
                <ShieldCheck size={16} color="#287D7B" />
                <span>Sin registro: ingresa tus nombres, DNI, teléfono y horario.</span>
              </div>
              <Link to="/reservar-cita" className="btn btn-gold" style={{ width: '100%' }}>
                <CalendarCheck size={17} />
                Reservar mi cita ahora
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox para ampliar fotos del parque */}
      {fotoLightbox && (
        <div className="modal-overlay" onClick={() => setFotoLightbox(null)}>
          <div
            style={{
              backgroundColor: '#0B1526',
              borderRadius: '18px',
              overflow: 'hidden',
              maxWidth: '900px',
              width: '100%',
              border: '2px solid #BA9245',
              boxShadow: '0 24px 56px rgba(0, 0, 0, 0.5)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ position: 'relative' }}>
              <img
                src={fotoLightbox.url}
                alt={fotoLightbox.titulo}
                style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', display: 'block', backgroundColor: '#0B1526' }}
              />
              <button
                type="button"
                onClick={() => setFotoLightbox(null)}
                aria-label="Cerrar imagen"
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  border: '1px solid #BA9245',
                  backgroundColor: 'rgba(11, 21, 38, 0.85)',
                  color: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '16px 20px', color: '#FFFFFF' }}>
              <h3 style={{ color: '#D4B26E', fontSize: '17px', marginBottom: '4px' }}>{fotoLightbox.titulo}</h3>
              <p style={{ color: '#DCE4EE', fontSize: '14px' }}>{fotoLightbox.descripcion}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
