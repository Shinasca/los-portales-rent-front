import React, { useEffect, useState } from 'react';
import { Save, Upload, Link as LinkIcon, Star, Plus, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { propiedadService } from '../../services/storageService';
import { comprimirImagenArchivo } from '../../utils/imageUtils';
import { PLACEHOLDER_IMG } from '../../utils/formatters';

export default function PaginaAdminPropiedad() {
  const { propiedad } = useData();
  const { notify } = useToast();

  const [form, setForm] = useState({
    nombre: '',
    subtitulo: '',
    direccion: '',
    distrito: '',
    referencia: '',
    descripcion: '',
    telefono: '',
    whatsapp: '',
    correo: '',
    reglas: '',
    serviciosGenerales: [],
    fotografias: []
  });

  const [nuevoServicio, setNuevoServicio] = useState('');
  const [nuevaUrlFoto, setNuevaUrlFoto] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);

  useEffect(() => {
    if (propiedad) {
      setForm({
        nombre: propiedad.nombre || '',
        subtitulo: propiedad.subtitulo || '',
        direccion: propiedad.direccion || '',
        distrito: propiedad.distrito || '',
        referencia: propiedad.referencia || '',
        descripcion: propiedad.descripcion || '',
        telefono: propiedad.telefono || '',
        whatsapp: propiedad.whatsapp || '',
        correo: propiedad.correo || '',
        reglas: propiedad.reglas || '',
        serviciosGenerales: [...(propiedad.serviciosGenerales || [])],
        fotografias: [...(propiedad.fotografias || [])]
      });
    }
  }, [propiedad]);

  const subirFotos = async (e) => {
    const archivos = [...(e.target.files || [])];
    e.target.value = '';
    if (!archivos.length) return;

    if (form.fotografias.length + archivos.length > 6) {
      notify({ type: 'danger', title: 'Máximo 6 fotos', message: 'La galería general admite hasta 6 fotografías.' });
      return;
    }

    setSubiendo(true);
    try {
      const nuevas = [];
      for (const a of archivos) {
        nuevas.push(await comprimirImagenArchivo(a));
      }
      setForm((prev) => ({ ...prev, fotografias: [...prev.fotografias, ...nuevas] }));
    } catch (err) {
      notify({ type: 'danger', title: 'Error con imagen', message: err.message });
    } finally {
      setSubiendo(false);
    }
  };

  const agregarUrlFoto = () => {
    const url = nuevaUrlFoto.trim();
    if (!url) return;
    if (form.fotografias.length >= 6) {
      notify({ type: 'danger', title: 'Límite alcanzado', message: 'Máximo 6 fotos.' });
      return;
    }
    setForm((prev) => ({ ...prev, fotografias: [...prev.fotografias, url] }));
    setNuevaUrlFoto('');
  };

  const hacerPortada = (idx) => {
    setForm((prev) => {
      const copia = [...prev.fotografias];
      const [elegida] = copia.splice(idx, 1);
      return { ...prev, fotografias: [elegida, ...copia] };
    });
  };

  const quitarFoto = (idx) => {
    setForm((prev) => ({ ...prev, fotografias: prev.fotografias.filter((_, i) => i !== idx) }));
  };

  const agregarServicio = () => {
    const v = nuevoServicio.trim();
    if (!v) return;
    if (!form.serviciosGenerales.includes(v)) {
      setForm((prev) => ({ ...prev, serviciosGenerales: [...prev.serviciosGenerales, v] }));
    }
    setNuevoServicio('');
  };

  const quitarServicio = (srv) => {
    setForm((prev) => ({
      ...prev,
      serviciosGenerales: prev.serviciosGenerales.filter((s) => s !== srv)
    }));
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (form.nombre.trim().length < 3) {
      notify({ type: 'danger', title: 'Nombre requerido', message: 'Ingresa el nombre de la casa o edificio.' });
      return;
    }
    setGuardando(true);
    try {
      await propiedadService.update({
        ...form,
        nombre: form.nombre.trim(),
        subtitulo: form.subtitulo.trim(),
        direccion: form.direccion.trim(),
        distrito: form.distrito.trim(),
        referencia: form.referencia.trim(),
        descripcion: form.descripcion.trim(),
        telefono: form.telefono.trim(),
        whatsapp: form.whatsapp.trim(),
        correo: form.correo.trim(),
        reglas: form.reglas.trim()
      });
      notify({
        type: 'success',
        title: 'Propiedad actualizada',
        message: 'Los datos y fotografías de la casa/edificio se guardaron en PostgreSQL.'
      });
    } catch (err) {
      notify({ type: 'danger', title: 'No se pudo guardar', message: err.message });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '900px' }}>
      <div>
        <h1 style={{ fontSize: '26px', marginBottom: '4px' }}>Datos y fotos de la casa / edificio</h1>
        <p style={{ color: '#475569', fontSize: '14.5px' }}>
          Toda esta información se refleja automáticamente en la página pública para los visitantes.
        </p>
      </div>

      <form className="card card-padded" onSubmit={guardar}>
        <h2 style={{ fontSize: '18px', marginBottom: '14px' }}>Información general</h2>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Nombre de la casa / edificio <span className="req">*</span></label>
            <input
              className="form-input"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Distrito / Ciudad <span className="req">*</span></label>
            <input
              className="form-input"
              value={form.distrito}
              onChange={(e) => setForm({ ...form, distrito: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Subtítulo / Eslogan de portada</label>
          <input
            className="form-input"
            value={form.subtitulo}
            onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
          />
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Dirección exacta <span className="req">*</span></label>
            <input
              className="form-input"
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Referencia de ubicación</label>
            <input
              className="form-input"
              value={form.referencia}
              onChange={(e) => setForm({ ...form, referencia: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-3">
          <div className="form-group">
            <label className="form-label">Teléfono de contacto <span className="req">*</span></label>
            <input
              className="form-input"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">WhatsApp</label>
            <input
              className="form-input"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="Ej. 51987654321"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Correo de contacto <span className="req">*</span></label>
            <input
              type="email"
              className="form-input"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Descripción de la casa o edificio</label>
          <textarea
            className="form-textarea"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Condiciones y reglas de alquiler</label>
          <textarea
            className="form-textarea"
            value={form.reglas}
            onChange={(e) => setForm({ ...form, reglas: e.target.value })}
          />
        </div>

        {/* Servicios generales */}
        <div className="form-group">
          <label className="form-label">Servicios generales del edificio</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
            {form.serviciosGenerales.map((srv) => (
              <span
                key={srv}
                className="badge badge-blue"
                style={{ padding: '6px 10px', fontSize: '13px' }}
              >
                {srv}
                <button
                  type="button"
                  onClick={() => quitarServicio(srv)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1D4ED8', display: 'inline-flex' }}
                  aria-label={`Quitar ${srv}`}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '8px', maxWidth: '460px' }}>
            <input
              className="form-input"
              style={{ minHeight: '38px' }}
              placeholder="Ej. Cámaras 24/7, Ascensor, Terraza..."
              value={nuevoServicio}
              onChange={(e) => setNuevoServicio(e.target.value)}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={agregarServicio}>
              <Plus size={14} /> Agregar
            </button>
          </div>
        </div>

        {/* Fotografías generales */}
        <div className="form-group" style={{ marginTop: '20px' }}>
          <label className="form-label">Fotografías de la casa / fachada (máx. 6 · la primera es portada)</label>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <label className="btn btn-dark btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={15} />
              {subiendo ? 'Procesando...' : 'Subir fotos desde PC / celular'}
              <input
                type="file"
                accept="image/*"
                multiple
                hidden
                disabled={subiendo || form.fotografias.length >= 6}
                onChange={subirFotos}
              />
            </label>

            <div style={{ display: 'flex', gap: '6px', flex: 1, minWidth: '240px' }}>
              <input
                className="form-input"
                style={{ minHeight: '36px', fontSize: '13px' }}
                placeholder="O pega una URL de imagen (https://...)"
                value={nuevaUrlFoto}
                onChange={(e) => setNuevaUrlFoto(e.target.value)}
              />
              <button type="button" className="btn btn-outline-blue btn-sm" onClick={agregarUrlFoto}>
                <LinkIcon size={14} /> Añadir URL
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '12px' }}>
            {form.fotografias.map((url, idx) => (
              <div
                key={idx}
                style={{
                  border: idx === 0 ? '2px solid #BA9245' : '1px solid #CBD5E1',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  backgroundColor: '#F8FAFC'
                }}
              >
                <div style={{ position: 'relative', height: '115px', backgroundColor: '#0A0E17' }}>
                  <img
                    src={url}
                    alt={`Propiedad ${idx + 1}`}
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
                        padding: '2px 7px',
                        borderRadius: '6px'
                      }}
                    >
                      PORTADA
                    </span>
                  )}
                </div>
                <div style={{ padding: '8px', display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
                  {idx > 0 ? (
                    <button
                      type="button"
                      onClick={() => hacerPortada(idx)}
                      style={{
                        flex: 1,
                        fontSize: '11.5px',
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
                        gap: '4px'
                      }}
                    >
                      <Star size={12} /> Portada
                    </button>
                  ) : (
                    <span style={{ fontSize: '11.5px', color: '#9B7632', fontWeight: 700, padding: '4px' }}>Principal</span>
                  )}
                  <button
                    type="button"
                    onClick={() => quitarFoto(idx)}
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      border: '1px solid #FECACA',
                      backgroundColor: '#FEE2E2',
                      color: '#991B1B',
                      borderRadius: '6px',
                      padding: '4px 8px',
                      cursor: 'pointer'
                    }}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '22px' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={guardando}>
            <Save size={17} />
            {guardando ? 'Guardando cambios...' : 'Guardar datos de la propiedad'}
          </button>
        </div>
      </form>
    </div>
  );
}
