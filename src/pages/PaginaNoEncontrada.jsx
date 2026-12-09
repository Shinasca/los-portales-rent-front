import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function PaginaNoEncontrada() {
  return (
    <div className="contenedor" style={{ padding: '72px 24px', textAlign: 'center' }}>
      <div className="card card-padded" style={{ maxWidth: '460px', margin: '0 auto' }}>
        <div style={{ fontFamily: 'var(--font-title)', fontSize: '48px', fontWeight: 800, color: '#BA9245' }}>
          404
        </div>
        <h1 style={{ fontSize: '22px', marginBottom: '8px' }}>Página no encontrada</h1>
        <p style={{ color: '#475569', marginBottom: '20px' }}>
          La ruta que intentaste abrir no existe. Vuelve al inicio para ver los departamentos disponibles.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={16} /> Ir al inicio
        </Link>
      </div>
    </div>
  );
}
