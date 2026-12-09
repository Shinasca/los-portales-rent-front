import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';
import { useData } from '../../context/DataContext';

export function Footer() {
  const { propiedad } = useData();

  return (
    <footer
      style={{
        backgroundColor: '#0B1526',
        color: '#DCE4EE',
        borderTop: '3px solid #BA9245',
        marginTop: 'auto'
      }}
    >
      <div
        className="contenedor"
        style={{
          paddingTop: '44px',
          paddingBottom: '32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '32px',
          alignItems: 'start'
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-block',
              backgroundColor: '#FFFFFF',
              padding: '12px 18px',
              borderRadius: '14px',
              marginBottom: '14px',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)'
            }}
          >
            <img
              src="/logo-los-portales-rent.png"
              alt="LOS PORTALES RENT - Alquiler de Departamentos"
              style={{ height: '72px', width: 'auto', display: 'block', objectFit: 'contain' }}
            />
          </div>
          <p style={{ fontSize: '13.5px', color: '#9FB3C8', lineHeight: 1.65 }}>
            {propiedad?.subtitulo || 'Alquiler directo de departamentos, pisos y locales con atención personalizada.'}
          </p>
        </div>

        <div>
          <h4 style={{ color: '#D4B26E', fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '0.9px', marginBottom: '14px' }}>
            Navegación
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '14px' }}>
            <Link to="/" style={{ color: '#E2E8F0' }}>Inicio</Link>
            <Link to="/departamentos" style={{ color: '#E2E8F0' }}>Pisos y Departamentos</Link>
            <Link to="/reservar-cita" style={{ color: '#E2E8F0' }}>Reservar una cita</Link>
            <Link to="/admin/login" style={{ color: '#D4B26E', display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '4px', fontWeight: 600 }}>
              <ShieldCheck size={14} /> Acceso administrador
            </Link>
          </div>
        </div>

        <div>
          <h4 style={{ color: '#D4B26E', fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '0.9px', marginBottom: '14px' }}>
            Contacto directo
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px', color: '#E2E8F0' }}>
            {propiedad?.direccion && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <MapPin size={16} style={{ color: '#BA9245', flexShrink: 0, marginTop: '2px' }} />
                <span>{propiedad.direccion}{propiedad.distrito ? `, ${propiedad.distrito}` : ''}</span>
              </div>
            )}
            {propiedad?.telefono && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={15} style={{ color: '#287D7B', flexShrink: 0 }} />
                <span>{propiedad.telefono}</span>
              </div>
            )}
            {propiedad?.correo && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={15} style={{ color: '#6AB0CE', flexShrink: 0 }} />
                <span>{propiedad.correo}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: '1px solid #1E3352',
          padding: '16px 24px',
          textAlign: 'center',
          fontSize: '12.5px',
          color: '#7E95AD'
        }}
      >
        © {new Date().getFullYear()} <strong style={{ color: '#FFFFFF' }}>LOS PORTALES RENT</strong> · Alquiler de Departamentos. Todos los derechos reservados.
      </div>
    </footer>
  );
}
