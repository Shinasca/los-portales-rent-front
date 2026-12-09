import api from './api.js';

const DIAS_ORDEN = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];

const memoryStore = {
  propiedad: null,
  departamentos: [],
  citas: [],
  servicios: []
};

let backendOnline = false;

function emitStorageUpdate(key = 'all') {
  window.dispatchEvent(new CustomEvent('alq_storage_updated', { detail: { key } }));
}

function setBackendStatus(online) {
  backendOnline = online;
  window.dispatchEvent(new CustomEvent('alq_backend_status', { detail: { online } }));
}

export function isBackendOnline() {
  return backendOnline;
}

export function clearAllMemoryData() {
  memoryStore.propiedad = null;
  memoryStore.departamentos = [];
  memoryStore.citas = [];
  memoryStore.servicios = [];
  setBackendStatus(false);
  emitStorageUpdate('cleared');
}

function handleApiError(error) {
  if (error?.isNetworkError || error?.status === 0) {
    clearAllMemoryData();
  }
  throw error;
}

/* ==================== NORMALIZADORES ==================== */

export function normalizarPropiedad(p) {
  if (!p) return null;
  const horarios = Array.isArray(p.horariosAtencion)
    ? [...p.horariosAtencion]
        .map((h) => ({
          id: String(h.id ?? h.dia),
          dia: h.dia,
          abierto: Boolean(h.abierto),
          horaApertura: h.horaApertura || '09:00',
          horaCierre: h.horaCierre || '18:00',
          intervaloMin: Number(h.intervaloMin ?? p.duracionCitaMin ?? 60)
        }))
        .sort((a, b) => DIAS_ORDEN.indexOf(a.dia) - DIAS_ORDEN.indexOf(b.dia))
    : [];

  return {
    id: String(p.id),
    nombre: p.nombre || 'Residencial',
    subtitulo: p.subtitulo || '',
    direccion: p.direccion || '',
    distrito: p.distrito || '',
    referencia: p.referencia || '',
    descripcion: p.descripcion || '',
    telefono: p.telefono || '',
    whatsapp: p.whatsapp || '',
    correo: p.correo || '',
    reglas: p.reglas || '',
    serviciosGenerales: Array.isArray(p.serviciosGenerales) ? p.serviciosGenerales : [],
    fotografias: Array.isArray(p.fotografias) ? p.fotografias : [],
    duracionCitaMin: Number(p.duracionCitaMin ?? 60),
    estado: p.estado || 'activo',
    horariosAtencion: horarios
  };
}

export function normalizarDepartamento(d) {
  if (!d) return null;
  const fotos = Array.isArray(d.fotos)
    ? [...d.fotos]
        .sort((a, b) => (a.orden ?? 1) - (b.orden ?? 1))
        .map((f) => ({
          id: String(f.id ?? f.orden),
          url: f.url,
          titulo: f.titulo || '',
          orden: Number(f.orden ?? 1),
          esPortada: Boolean(f.esPortada)
        }))
    : [];

  const servicios = Array.isArray(d.servicios)
    ? d.servicios.map((s) => (typeof s === 'string' ? s : s.nombre)).filter(Boolean)
    : [];

  return {
    id: String(d.id),
    propiedadId: String(d.propiedadId),
    codigo: d.codigo,
    titulo: d.titulo,
    tipo: d.tipo || 'departamento',
    piso: Number(d.piso ?? 1),
    moneda: d.moneda === 'USD' ? 'USD' : 'PEN',
    precioMensual: Number(d.precioMensual ?? 0),
    garantia: Number(d.garantia ?? 0),
    areaM2: Number(d.areaM2 ?? 0),
    dormitorios: Number(d.dormitorios ?? 0),
    banos: Number(d.banos ?? 1),
    maxPersonas: Number(d.maxPersonas ?? 2),
    amoblado: Boolean(d.amoblado),
    permiteMascotas: Boolean(d.permiteMascotas),
    descripcion: d.descripcion || '',
    caracteristicasExtra: d.caracteristicasExtra || '',
    disponibilidad: d.disponibilidad || 'disponible',
    destacado: Boolean(d.destacado),
    fotos,
    portada: fotos[0]?.url || '',
    servicios
  };
}

export function normalizarCita(c) {
  if (!c) return null;
  return {
    id: String(c.id),
    codigoCita: c.codigoCita,
    propiedadId: String(c.propiedadId),
    departamentoId: c.departamentoId != null ? String(c.departamentoId) : null,
    departamento: c.departamento
      ? {
          id: String(c.departamento.id),
          codigo: c.departamento.codigo,
          titulo: c.departamento.titulo,
          piso: Number(c.departamento.piso ?? 1),
          moneda: c.departamento.moneda || 'PEN',
          precioMensual: Number(c.departamento.precioMensual ?? 0),
          disponibilidad: c.departamento.disponibilidad || 'disponible',
          portada: c.departamento.fotos?.[0]?.url || ''
        }
      : null,
    nombres: c.nombres || '',
    dni: c.dni || '',
    telefono: c.telefono || '',
    fechaCita: c.fechaCita || '',
    horaInicio: c.horaInicio || '',
    horaFin: c.horaFin || '',
    horarioEtiqueta: c.horarioEtiqueta || `${c.horaInicio} - ${c.horaFin}`,
    comentarios: c.comentarios || '',
    estado: c.estado || 'en_curso',
    motivoCancelacion: c.motivoCancelacion ?? null,
    notasAdmin: c.notasAdmin ?? null,
    fechaCreacion: c.fechaCreacion || null
  };
}

function upsertInMemory(collectionName, item, prepend = false) {
  if (!item) return null;
  const list = memoryStore[collectionName];
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx !== -1) {
    memoryStore[collectionName] = list.map((x, i) => (i === idx ? item : x));
  } else {
    memoryStore[collectionName] = prepend ? [item, ...list] : [...list, item];
  }
  emitStorageUpdate(collectionName);
  return item;
}

/* ==================== SINCRONIZACIÓN TOTAL ==================== */

export async function syncAllFromBackend() {
  try {
    const [propiedad, departamentos, citas, servicios] = await Promise.all([
      api.get('/propiedad'),
      api.get('/departamentos'),
      api.get('/citas'),
      api.get('/servicios')
    ]);

    memoryStore.propiedad = normalizarPropiedad(propiedad);
    memoryStore.departamentos = Array.isArray(departamentos)
      ? departamentos.map(normalizarDepartamento)
      : [];
    memoryStore.citas = Array.isArray(citas) ? citas.map(normalizarCita) : [];
    memoryStore.servicios = Array.isArray(servicios) ? servicios : [];

    setBackendStatus(true);
    emitStorageUpdate('all');
    return true;
  } catch (error) {
    console.warn('Backend no disponible:', error?.message);
    clearAllMemoryData();
    return false;
  }
}

/* ==================== SERVICIO: PROPIEDAD Y HORARIOS ==================== */

export const propiedadService = {
  get: () => memoryStore.propiedad,

  async update(payload) {
    try {
      const actualizado = await api.put('/propiedad', payload);
      memoryStore.propiedad = normalizarPropiedad(actualizado);
      emitStorageUpdate('propiedad');
      return memoryStore.propiedad;
    } catch (error) {
      handleApiError(error);
    }
  },

  async updateHorarios(horariosAtencion) {
    try {
      const actualizado = await api.put('/propiedad/horarios', { horariosAtencion });
      memoryStore.propiedad = normalizarPropiedad(actualizado);
      emitStorageUpdate('propiedad');
      return memoryStore.propiedad;
    } catch (error) {
      handleApiError(error);
    }
  },

  async getHorariosDisponibles(fecha) {
    try {
      return await api.get(`/propiedad/horarios-disponibles?fecha=${encodeURIComponent(fecha)}`);
    } catch (error) {
      handleApiError(error);
    }
  }
};

/* ==================== SERVICIO: DEPARTAMENTOS / PISOS ==================== */

export const departamentosService = {
  getAll: () => memoryStore.departamentos,
  getById: (id) => memoryStore.departamentos.find((d) => d.id === String(id)) || null,

  async create(payload) {
    try {
      const creado = await api.post('/departamentos', payload);
      const normalizado = normalizarDepartamento(creado);
      upsertInMemory('departamentos', normalizado);
      await syncAllFromBackend();
      return normalizado;
    } catch (error) {
      handleApiError(error);
    }
  },

  async update(id, payload) {
    try {
      const actualizado = await api.put(`/departamentos/${id}`, payload);
      const normalizado = normalizarDepartamento(actualizado);
      upsertInMemory('departamentos', normalizado);
      await syncAllFromBackend();
      return normalizado;
    } catch (error) {
      handleApiError(error);
    }
  },

  async updateDisponibilidad(id, disponibilidad) {
    try {
      const actualizado = await api.patch(`/departamentos/${id}/disponibilidad`, { disponibilidad });
      return upsertInMemory('departamentos', normalizarDepartamento(actualizado));
    } catch (error) {
      handleApiError(error);
    }
  },

  async remove(id) {
    try {
      await api.delete(`/departamentos/${id}`);
      memoryStore.departamentos = memoryStore.departamentos.filter((d) => d.id !== String(id));
      emitStorageUpdate('departamentos');
      return true;
    } catch (error) {
      handleApiError(error);
    }
  }
};

/* ==================== SERVICIO: CITAS ==================== */

export const citasService = {
  getAll: () => memoryStore.citas,

  async create(payload) {
    try {
      const creada = await api.post('/citas', payload);
      return upsertInMemory('citas', normalizarCita(creada), true);
    } catch (error) {
      handleApiError(error);
    }
  },

  async findByCodigo(codigo) {
    const res = await api.get(`/citas/codigo/${encodeURIComponent(codigo)}`);
    return normalizarCita(res);
  },

  async updateEstado(id, estado, extra = {}) {
    try {
      const actualizada = await api.patch(`/citas/${id}/estado`, {
        estado,
        ...extra
      });
      return upsertInMemory('citas', normalizarCita(actualizada));
    } catch (error) {
      handleApiError(error);
    }
  },

  async remove(id) {
    try {
      await api.delete(`/citas/${id}`);
      memoryStore.citas = memoryStore.citas.filter((c) => c.id !== String(id));
      emitStorageUpdate('citas');
      return true;
    } catch (error) {
      handleApiError(error);
    }
  }
};

/* ==================== SERVICIO: CATÁLOGO DE SERVICIOS ==================== */

export const serviciosCatalogoService = {
  getAll: () => memoryStore.servicios
};
