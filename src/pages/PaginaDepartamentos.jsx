import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, CalendarCheck, RotateCcw } from 'lucide-react';
import { useData } from '../context/DataContext';
import { DepartamentoCard } from '../components/common/DepartamentoCard';
import { TIPOS_INMUEBLE } from '../utils/formatters';

export default function PaginaDepartamentos() {
  const { departamentos, loading } = useData();

  const [busqueda, setBusqueda] = useState('');
  const [pisoFiltro, setPisoFiltro] = useState('todos');
  const [tipoFiltro, setTipoFiltro] = useState('todos');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');
  const [monedaFiltro, setMonedaFiltro] = useState('todas');
  const [soloAmoblado, setSoloAmoblado] = useState(false);

  const pisosDisponibles = useMemo(() => {
    const set = new Set(departamentos.map((d) => d.piso));
    return [...set].sort((a, b) => a - b);
  }, [departamentos]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return departamentos.filter((d) => {
      if (q) {
        const texto = `${d.titulo} ${d.codigo} ${d.descripcion} ${d.servicios.join(' ')}`.toLowerCase();
        if (!texto.includes(q)) return false;
      }
      if (pisoFiltro !== 'todos' && String(d.piso) !== pisoFiltro) return false;
      if (tipoFiltro !== 'todos' && d.tipo !== tipoFiltro) return false;
      if (estadoFiltro !== 'todos' && d.disponibilidad !== estadoFiltro) return false;
      if (monedaFiltro !== 'todas' && d.moneda !== monedaFiltro) return false;
      if (soloAmoblado && !d.amoblado) return false;
      return true;
    });
  }, [departamentos, busqueda, pisoFiltro, tipoFiltro, estadoFiltro, monedaFiltro, soloAmoblado]);

  const limpiarFiltros = () => {
    setBusqueda('');
    setPisoFiltro('todos');
    setTipoFiltro('todos');
    setEstadoFiltro('todos');
    setMonedaFiltro('todas');
    setSoloAmoblado(false);
  };

  return (
    <div>
      {/* Cabecera de página */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0B1526 0%, #16325B 65%, #1E6082 100%)',
          color: '#FFFFFF',
          padding: '40px 0',
          borderBottom: '3px solid #BA9245'
        }}
      >
        <div
          className="contenedor"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '20px',
            flexWrap: 'wrap'
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                color: '#D4B26E',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                marginBottom: '6px'
              }}
            >
              LOS PORTALES RENT · Catálogo completo
            </span>
            <h1 style={{ color: '#FFFFFF', fontSize: '30px', marginBottom: '6px' }}>
              Pisos y departamentos en alquiler
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: '15px' }}>
              Filtra por piso, tipo de inmueble, moneda o disponibilidad y coordina tu visita.
            </p>
          </div>
          <Link to="/reservar-cita" className="btn btn-gold">
            <CalendarCheck size={17} />
            Reservar cita presencial
          </Link>
        </div>
      </section>

      <div className="contenedor" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        {/* Barra de filtros */}
        <div className="card card-padded" style={{ marginBottom: '26px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#16325B' }}>
              <SlidersHorizontal size={17} color="#BA9245" />
              Filtros de búsqueda
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={limpiarFiltros}>
              <RotateCcw size={14} /> Limpiar filtros
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '12px',
              alignItems: 'end'
            }}
          >
            <div>
              <label className="form-label" style={{ display: 'block', marginBottom: '6px' }}>Buscar</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '14px' }} />
                <input
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Ej. 201, terraza, wifi..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="form-label" style={{ display: 'block', marginBottom: '6px' }}>Piso</label>
              <select className="form-select" value={pisoFiltro} onChange={(e) => setPisoFiltro(e.target.value)}>
                <option value="todos">Todos los pisos</option>
                {pisosDisponibles.map((p) => (
                  <option key={p} value={String(p)}>Piso {p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={{ display: 'block', marginBottom: '6px' }}>Tipo</label>
              <select className="form-select" value={tipoFiltro} onChange={(e) => setTipoFiltro(e.target.value)}>
                <option value="todos">Todos los tipos</option>
                {TIPOS_INMUEBLE.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={{ display: 'block', marginBottom: '6px' }}>Estado</label>
              <select className="form-select" value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)}>
                <option value="todos">Todos</option>
                <option value="disponible">Disponible</option>
                <option value="alquilado">Alquilado</option>
                <option value="mantenimiento">Mantenimiento</option>
              </select>
            </div>

            <div>
              <label className="form-label" style={{ display: 'block', marginBottom: '6px' }}>Moneda</label>
              <select className="form-select" value={monedaFiltro} onChange={(e) => setMonedaFiltro(e.target.value)}>
                <option value="todas">Soles (S/) y Dólares ($)</option>
                <option value="PEN">Solo Soles (S/)</option>
                <option value="USD">Solo Dólares ($)</option>
              </select>
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                minHeight: '44px',
                padding: '0 12px',
                border: '1.5px solid #DCE4EE',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600,
                backgroundColor: soloAmoblado ? '#FBF6EA' : '#FFFFFF',
                borderColor: soloAmoblado ? '#BA9245' : '#DCE4EE',
                color: '#16325B'
              }}
            >
              <input
                type="checkbox"
                checked={soloAmoblado}
                onChange={(e) => setSoloAmoblado(e.target.checked)}
                style={{ accentColor: '#16325B' }}
              />
              Solo amoblados
            </label>
          </div>
        </div>

        <div style={{ marginBottom: '16px', fontSize: '14px', color: '#4B5D73' }}>
          Mostrando <strong style={{ color: '#16325B' }}>{filtrados.length}</strong> de {departamentos.length} inmuebles
        </div>

        {loading ? (
          <div className="card card-padded" style={{ textAlign: 'center', color: '#4B5D73' }}>
            Cargando catálogo...
          </div>
        ) : filtrados.length === 0 ? (
          <div className="card card-padded" style={{ textAlign: 'center' }}>
            <h3 style={{ marginBottom: '6px' }}>No encontramos departamentos con esos filtros</h3>
            <p style={{ color: '#4B5D73', marginBottom: '16px' }}>
              Prueba limpiando los filtros o agenda una consulta general.
            </p>
            <button type="button" className="btn btn-primary btn-sm" onClick={limpiarFiltros}>
              Ver todos los inmuebles
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {filtrados.map((dep) => (
              <DepartamentoCard key={dep.id} departamento={dep} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
