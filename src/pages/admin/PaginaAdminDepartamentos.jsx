import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Link as LinkIcon,
  Star,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { departamentosService } from '../../services/storageService';
import {
  TIPOS_INMUEBLE,
  ESTADOS_DISPONIBILIDAD,
  formatPrecio,
  formatTipo,
  formatPiso,
  PLACEHOLDER_IMG
} from '../../utils/formatters';
import { comprimirImagenArchivo } from '../../utils/imageUtils';

const SERVICIOS_SUGERIDOS = [
  'Luz incluida',
  'Agua incluida',
  '2 tanques + 1 subterráneo (no falta agua)',
  'Cámaras de seguridad interna y externa',
  'Vigilancia zonal 24 horas',
  '3 puertas de acceso',
  'Zona tranquila y enrejada',
  'Vista bonita al parque',
  'Cocina abierta y lavandería',
  'Cerca de Real Plaza Puruchuco'
];

const formVacio = () => ({
  id: null,
  codigo: '',
  titulo: '',
  tipo: 'departamento',
  piso: 1,
  moneda: 'PEN',
  precioMensual: '',
  garantia: '',
  areaM2: 50,
  dormitorios: 1,
  banos: 1,
  maxPersonas: 2,
  amoblado: false,
  permiteMascotas: false,
  disponibilidad: 'disponible',
  destacado: false,
  descripcion: '',
  caracteristicasExtra: '',
  servicios: ['Luz incluida', 'Agua incluida'],
  fotos: []
});

export default function PaginaAdminDepartamentos() {
  const { departamentos, servicios } = useData();
  const { notify } = useToast();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(formVacio);
  const [urlFotoNueva, setUrlFotoNueva] = useState('');
  const [servicioPersonalizado, setServicioPersonalizado] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [subiendoFotos, setSubiendoFotos] = useState(false);

  const listaServicios = [
    ...new Set([...SERVICIOS_SUGERIDOS, ...servicios.map((s) => s.nombre), ...form.servicios])
  ];

  const abrirNuevo = () => {
    setForm(formVacio());
    setUrlFotoNueva('');
    setModalAbierto(true);
  };

  const abrirEditar = (dep) => {
    setForm({
      id: dep.id,
      codigo: dep.codigo,
      titulo: dep.titulo,
      tipo: dep.tipo,
      piso: dep.piso,
      moneda: dep.moneda,
      precioMensual: dep.precioMensual,
      garantia: dep.garantia,
      areaM2: dep.areaM2,
      dormitorios: dep.dormitorios,
      banos: dep.banos,
      maxPersonas: dep.maxPersonas ?? 2,
      amoblado: dep.amoblado,
      permiteMascotas: dep.permiteMascotas,
      disponibilidad: dep.disponibilidad,
      destacado: dep.destacado,
      descripcion: dep.descripcion,
      caracteristicasExtra: dep.caracteristicasExtra,
      servicios: [...(dep.servicios || [])],
      fotos: (dep.fotos || []).map((f) => ({ url: f.url, titulo: f.titulo || '' }))
    });
    setUrlFotoNueva('');
    setModalAbierto(true);
  };

  const handleSubirArchivos = async (e) => {
    const archivos = [...(e.target.files || [])];
    e.target.value = '';
    if (!archivos.length) return;

    if (form.fotos.length + archivos.length > 10) {
      notify({
        type: 'danger',
        title: 'Límite de fotografías',
        message: 'Puedes agregar hasta 10 fotografías por departamento.'
      });
      return;
    }

    setSubiendoFotos(true);
    try {
      const procesadas = [];
      for (const archivo of archivos) {
        const dataUrl = await comprimirImagenArchivo(archivo);
        procesadas.push({ url: dataUrl, titulo: archivo.name.replace(/\.[^.]+$/, '') });
      }
      setForm((prev) => ({ ...prev, fotos: [...prev.fotos, ...procesadas] }));
    } catch (err) {
      notify({ type: 'danger', title: 'Error al procesar imagen', message: err.message });
    } finally {
      setSubiendoFotos(false);
    }
  };

  const agregarFotoUrl = () => {
    const url = urlFotoNueva.trim();
    if (!url) return;
    if (form.fotos.length >= 10) {
      notify({ type: 'danger', title: 'Límite alcanzado', message: 'Máximo 10 fotos por piso.' });
      return;
    }
    setForm((prev) => ({
      ...prev,
      fotos: [...prev.fotos, { url, titulo: `Foto ${prev.fotos.length + 1}` }]
    }));
    setUrlFotoNueva('');
  };

  const hacerPortada = (idx) => {
    setForm((prev) => {
      const copia = [...prev.fotos];
      const [elegida] = copia.splice(idx, 1);
      return { ...prev, fotos: [elegida, ...copia] };
    });
  };

  const quitarFoto = (idx) => {
    setForm((prev) => ({ ...prev, fotos: prev.fotos.filter((_, i) => i !== idx) }));
  };

  const toggleServicio = (nombre) => {
    setForm((prev) => {
      const existe = prev.servicios.includes(nombre);
      return {
        ...prev,
        servicios: existe
          ? prev.servicios.filter((s) => s !== nombre)
          : [...prev.servicios, nombre]
      };
    });
  };

  const agregarServicioExtra = () => {
    const limpio = servicioPersonalizado.trim();
    if (!limpio) return;
    if (!form.servicios.includes(limpio)) {
      setForm((prev) => ({ ...prev, servicios: [...prev.servicios, limpio] }));
    }
    setServicioPersonalizado('');
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (form.titulo.trim().length < 3) {
      notify({ type: 'danger', title: 'Dato obligatorio', message: 'Ingresa un título de al menos 3 caracteres.' });
      return;
    }
    if (!form.precioMensual || Number(form.precioMensual) <= 0) {
      notify({ type: 'danger', title: 'Precio inválido', message: 'El precio mensual debe ser mayor a 0.' });
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        codigo: form.codigo.trim() || undefined,
        titulo: form.titulo.trim(),
        tipo: form.tipo,
        piso: Number(form.piso),
        moneda: form.moneda,
        precioMensual: Number(form.precioMensual),
        garantia: Number(form.garantia || Number(form.precioMensual) * 2),
        areaM2: Number(form.areaM2 || 0),
        dormitorios: Number(form.dormitorios || 0),
        banos: Number(form.banos || 1),
        maxPersonas: Number(form.maxPersonas || 1),
        amoblado: Boolean(form.amoblado),
        permiteMascotas: Boolean(form.permiteMascotas),
        disponibilidad: form.disponibilidad,
        destacado: Boolean(form.destacado),
        descripcion: form.descripcion.trim(),
        caracteristicasExtra: form.caracteristicasExtra.trim(),
        servicios: form.servicios,
        fotos: form.fotos
      };

      if (form.id) {
        await departamentosService.update(form.id, payload);
        notify({ type: 'success', title: 'Piso actualizado', message: `${payload.titulo} se actualizó correctamente.` });
      } else {
        await departamentosService.create(payload);
        notify({ type: 'success', title: 'Piso publicado', message: `${payload.titulo} se agregó al catálogo.` });
      }
      setModalAbierto(false);
    } catch (err) {
      notify({ type: 'danger', title: 'Error al guardar', message: err.message });
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstadoRapido = async (dep, nuevaDisp) => {
    try {
      await departamentosService.updateDisponibilidad(dep.id, nuevaDisp);
      notify({
        type: 'success',
        title: 'Disponibilidad actualizada',
        message: `${dep.codigo} ahora está "${ESTADOS_DISPONIBILIDAD[nuevaDisp].label}".`
      });
    } catch (err) {
      notify({ type: 'danger', title: 'Error', message: err.message });
    }
  };

  const eliminar = async (dep) => {
    if (!window.confirm(`¿Eliminar "${dep.titulo}" (${dep.codigo})? Esta acción no se puede deshacer.`)) return;
    try {
      await departamentosService.remove(dep.id);
      notify({ type: 'info', title: 'Departamento eliminado', message: `Se eliminó ${dep.codigo}.` });
    } catch (err) {
      notify({ type: 'danger', title: 'No se pudo eliminar', message: err.message });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', marginBottom: '4px' }}>Pisos y departamentos</h1>
          <p style={{ color: '#475569', fontSize: '14.5px' }}>
            Agrega nuevos pisos/departamentos, modifica sus datos, moneda (S/ o $), disponibilidad y galería de fotos.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={abrirNuevo}>
          <Plus size={17} /> Nuevo piso / departamento
        </button>
      </div>

      {departamentos.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: '44px 20px', color: '#64748B' }}>
          Aún no hay pisos registrados. Haz clic en <strong>Nuevo piso / departamento</strong> para publicar el primero.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '18px' }}>
          {departamentos.map((dep) => {
            const est = ESTADOS_DISPONIBILIDAD[dep.disponibilidad] || ESTADOS_DISPONIBILIDAD.disponible;
            return (
              <div key={dep.id} className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', height: '180px', backgroundColor: '#0A0E17' }}>
                  <img
                    src={dep.portada || PLACEHOLDER_IMG}
                    alt={dep.titulo}
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER_IMG;
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '6px' }}>
                    <span className={`badge ${est.badgeClass}`}>{est.label}</span>
                    <span className="badge badge-dark">{formatPiso(dep.piso)}</span>
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '10px',
                      right: '10px',
                      backgroundColor: '#0A0E17',
                      color: '#FFFFFF',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <ImageIcon size={13} color="#D4B26E" /> {dep.fotos.length} foto{dep.fotos.length === 1 ? '' : 's'}
                  </div>
                </div>

                <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '2px' }}>
                      <span style={{ color: '#1E6082', fontWeight: 700, textTransform: 'uppercase' }}>{formatTipo(dep.tipo)}</span>
                      <span style={{ color: '#64748B', fontWeight: 700 }}>{dep.codigo}</span>
                    </div>
                    <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>{dep.titulo}</h3>
                    <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '18px', color: '#0A0E17' }}>
                      {formatPrecio(dep.precioMensual, dep.moneda)}{' '}
                      <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748B' }}>/ mes · {dep.areaM2} m²</span>
                    </div>
                  </div>

                  {/* Cambio rápido de disponibilidad */}
                  <div>
                    <label className="form-label" style={{ display: 'block', marginBottom: '4px' }}>Estado rápido</label>
                    <select
                      className="form-select"
                      style={{ minHeight: '38px', padding: '6px 10px', fontSize: '13px' }}
                      value={dep.disponibilidad}
                      onChange={(e) => cambiarEstadoRapido(dep, e.target.value)}
                    >
                      <option value="disponible">Disponible</option>
                      <option value="alquilado">Alquilado</option>
                      <option value="mantenimiento">Mantenimiento</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '6px' }}>
                    <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => abrirEditar(dep)}>
                      <Pencil size={14} /> Editar datos y fotos
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => eliminar(dep)} aria-label="Eliminar">
                      <Trash2 size={15} color="#B91C1C" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Crear / Editar Departamento */}
      {modalAbierto && (
        <div className="modal-overlay" onClick={() => setModalAbierto(false)}>
          <div
            className="modal-content"
            style={{ maxWidth: '760px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h2 style={{ fontSize: '21px' }}>
                {form.id ? `Editar ${form.codigo}` : 'Agregar nuevo piso / departamento'}
              </h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setModalAbierto(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={guardar}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Código único</label>
                  <input
                    className="form-input"
                    placeholder="Ej. PISO-203 (o automático)"
                    value={form.codigo}
                    onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo de inmueble</label>
                  <select
                    className="form-select"
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                  >
                    {TIPOS_INMUEBLE.map((t) => (
                      <option key={t.id} value={t.id}>{t.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Título del piso / departamento <span className="req">*</span></label>
                <input
                  className="form-input"
                  placeholder="Ej. Departamento 203 - 2do Piso con Balcón"
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  required
                />
              </div>

              <div className="grid-4">
                <div className="form-group">
                  <label className="form-label">Piso</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    className="form-input"
                    value={form.piso}
                    onChange={(e) => setForm({ ...form, piso: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Moneda</label>
                  <select
                    className="form-select"
                    value={form.moneda}
                    onChange={(e) => setForm({ ...form, moneda: e.target.value })}
                  >
                    <option value="PEN">Soles (S/)</option>
                    <option value="USD">Dólares ($)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Alquiler / mes <span className="req">*</span></label>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    className="form-input"
                    value={form.precioMensual}
                    onChange={(e) => setForm({ ...form, precioMensual: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Garantía y adelanto</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    className="form-input"
                    value={form.garantia}
                    onChange={(e) => setForm({ ...form, garantia: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-4">
                <div className="form-group">
                  <label className="form-label">Área (m²)</label>
                  <input
                    type="number"
                    min={5}
                    className="form-input"
                    value={form.areaM2}
                    onChange={(e) => setForm({ ...form, areaM2: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Dormitorios</label>
                  <input
                    type="number"
                    min={0}
                    className="form-input"
                    value={form.dormitorios}
                    onChange={(e) => setForm({ ...form, dormitorios: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Baños</label>
                  <input
                    type="number"
                    min={1}
                    className="form-input"
                    value={form.banos}
                    onChange={(e) => setForm({ ...form, banos: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Máx. personas adultas</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    className="form-input"
                    value={form.maxPersonas}
                    onChange={(e) => setForm({ ...form, maxPersonas: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Disponibilidad</label>
                  <select
                    className="form-select"
                    value={form.disponibilidad}
                    onChange={(e) => setForm({ ...form, disponibilidad: e.target.value })}
                  >
                    <option value="disponible">Disponible</option>
                    <option value="alquilado">Alquilado</option>
                    <option value="mantenimiento">Mantenimiento</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.amoblado}
                    onChange={(e) => setForm({ ...form, amoblado: e.target.checked })}
                  />
                  Amoblado
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.permiteMascotas}
                    onChange={(e) => setForm({ ...form, permiteMascotas: e.target.checked })}
                  />
                  Permite mascotas
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.destacado}
                    onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
                  />
                  Mostrar como destacado en Inicio
                </label>
              </div>

              <div className="form-group">
                <label className="form-label">Descripción</label>
                <textarea
                  className="form-textarea"
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Describe distribución, iluminación, vistas y ventajas del piso..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Características adicionales</label>
                <input
                  className="form-input"
                  value={form.caracteristicasExtra}
                  onChange={(e) => setForm({ ...form, caracteristicasExtra: e.target.value })}
                  placeholder="Ej. Incluye refrigeradora, recién pintado, medidor independiente..."
                />
              </div>

              {/* Servicios incluidos */}
              <div className="form-group">
                <label className="form-label">Servicios incluidos</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  {listaServicios.map((srv) => {
                    const activo = form.servicios.includes(srv);
                    return (
                      <button
                        key={srv}
                        type="button"
                        onClick={() => toggleServicio(srv)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border: activo ? '1.5px solid #16325B' : '1.5px solid #CBD5E1',
                          backgroundColor: activo ? '#16325B' : '#FFFFFF',
                          color: activo ? '#FFFFFF' : '#0F172A'
                        }}
                      >
                        {srv}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    className="form-input"
                    style={{ minHeight: '38px' }}
                    placeholder="Agregar otro servicio (ej. Cable TV, Intercomunicador)..."
                    value={servicioPersonalizado}
                    onChange={(e) => setServicioPersonalizado(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline btn-sm" onClick={agregarServicioExtra}>
                    Añadir
                  </button>
                </div>
              </div>

              {/* Galería de fotografías */}
              <div className="form-group">
                <label className="form-label">Fotografías del piso (máx. 10 · la primera será la portada)</label>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                  <label className="btn btn-dark btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={15} />
                    {subiendoFotos ? 'Procesando...' : 'Subir desde tu PC / celular'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      disabled={subiendoFotos || form.fotos.length >= 10}
                      onChange={handleSubirArchivos}
                    />
                  </label>

                  <div style={{ display: 'flex', gap: '6px', flex: 1, minWidth: '220px' }}>
                    <input
                      className="form-input"
                      style={{ minHeight: '36px', fontSize: '13px' }}
                      placeholder="O pega una URL de imagen (https://...)"
                      value={urlFotoNueva}
                      onChange={(e) => setUrlFotoNueva(e.target.value)}
                    />
                    <button type="button" className="btn btn-outline-blue btn-sm" onClick={agregarFotoUrl}>
                      <LinkIcon size={14} /> Agregar URL
                    </button>
                  </div>
                </div>

                {form.fotos.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))', gap: '10px' }}>
                    {form.fotos.map((foto, idx) => (
                      <div
                        key={idx}
                        style={{
                          border: idx === 0 ? '2px solid #BA9245' : '1px solid #CBD5E1',
                          borderRadius: '10px',
                          overflow: 'hidden',
                          backgroundColor: '#F8FAFC'
                        }}
                      >
                        <div style={{ position: 'relative', height: '92px', backgroundColor: '#0A0E17' }}>
                          <img
                            src={foto.url}
                            alt={foto.titulo || `Foto ${idx + 1}`}
                            onError={(e) => {
                              e.currentTarget.src = PLACEHOLDER_IMG;
                            }}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                          {idx === 0 && (
                            <span
                              style={{
                                position: 'absolute',
                                top: '6px',
                                left: '6px',
                                backgroundColor: '#BA9245',
                                color: '#FFFFFF',
                                fontSize: '10px',
                                fontWeight: 700,
                                padding: '2px 6px',
                                borderRadius: '6px'
                              }}
                            >
                              PORTADA
                            </span>
                          )}
                        </div>
                        <div style={{ padding: '6px', display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                          {idx > 0 ? (
                            <button
                              type="button"
                              onClick={() => hacerPortada(idx)}
                              style={{
                                flex: 1,
                                fontSize: '11px',
                                fontWeight: 600,
                                border: '1px solid #E8D5AE',
                                backgroundColor: '#FBF6EA',
                                color: '#9B7632',
                                borderRadius: '6px',
                                padding: '4px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '3px'
                              }}
                            >
                              <Star size={11} /> Portada
                            </button>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#9B7632', fontWeight: 700, padding: '4px' }}>Principal</span>
                          )}
                          <button
                            type="button"
                            onClick={() => quitarFoto(idx)}
                            style={{
                              fontSize: '11px',
                              fontWeight: 600,
                              border: '1px solid #FECACA',
                              backgroundColor: '#FEE2E2',
                              color: '#991B1B',
                              borderRadius: '6px',
                              padding: '4px 7px',
                              cursor: 'pointer'
                            }}
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalAbierto(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={guardando}>
                  {guardando ? 'Guardando...' : form.id ? 'Guardar cambios' : 'Publicar piso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
