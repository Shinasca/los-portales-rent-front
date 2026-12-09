export const DIAS_SEMANA = [
  { id: 'lunes', nombre: 'Lunes' },
  { id: 'martes', nombre: 'Martes' },
  { id: 'miercoles', nombre: 'Miércoles' },
  { id: 'jueves', nombre: 'Jueves' },
  { id: 'viernes', nombre: 'Viernes' },
  { id: 'sabado', nombre: 'Sábado' },
  { id: 'domingo', nombre: 'Domingo' }
];

export const TIPOS_INMUEBLE = [
  { id: 'departamento', label: 'Departamento' },
  { id: 'minidepartamento', label: 'Minidepartamento' },
  { id: 'habitacion', label: 'Habitación' },
  { id: 'duplex', label: 'Dúplex' },
  { id: 'local_comercial', label: 'Local comercial' }
];

export const ESTADOS_DISPONIBILIDAD = {
  disponible: { label: 'Disponible', badgeClass: 'badge-teal' },
  alquilado: { label: 'Alquilado', badgeClass: 'badge-slate' },
  mantenimiento: { label: 'Mantenimiento', badgeClass: 'badge-gold' }
};

export const ESTADOS_CITA = {
  en_curso: { label: 'En curso', badgeClass: 'badge-blue' },
  listo: { label: 'Listo', badgeClass: 'badge-teal' },
  cerrado: { label: 'Cerrado', badgeClass: 'badge-dark' },
  cancelado: { label: 'Cancelado', badgeClass: 'badge-danger' }
};

export function formatPrecio(monto, moneda = 'PEN') {
  const num = Number(monto || 0);
  const simbolo = moneda === 'USD' ? '$' : 'S/';
  return `${simbolo} ${num.toLocaleString('es-PE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  })}`;
}

export function formatTipo(tipo) {
  return TIPOS_INMUEBLE.find((t) => t.id === tipo)?.label || tipo;
}

export function formatPiso(piso) {
  const n = Number(piso || 1);
  if (n === 0) return 'Sótano / Planta baja';
  return `Piso ${n}`;
}

export function formatFechaLegible(fechaStr) {
  if (!fechaStr) return '';
  const partes = String(fechaStr).split('-');
  if (partes.length !== 3) return fechaStr;
  const [anio, mes, dia] = partes;
  const meses = [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic'
  ];
  const nombreMes = meses[Number(mes) - 1] || mes;
  return `${dia} ${nombreMes} ${anio}`;
}

export function hoyISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function nombreDia(diaId) {
  return DIAS_SEMANA.find((d) => d.id === diaId)?.nombre || diaId;
}

export const PLACEHOLDER_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
      <rect width="800" height="520" fill="#0B1526"/>
      <rect x="280" y="130" width="240" height="220" rx="14" fill="#16325B" stroke="#BA9245" stroke-width="4"/>
      <rect x="315" y="170" width="50" height="50" rx="6" fill="#EEF6FA"/>
      <rect x="385" y="170" width="50" height="50" rx="6" fill="#EEF6FA"/>
      <rect x="455" y="170" width="35" height="50" rx="6" fill="#287D7B"/>
      <rect x="315" y="245" width="50" height="50" rx="6" fill="#EEF6FA"/>
      <rect x="385" y="245" width="50" height="105" rx="6" fill="#BA9245"/>
      <text x="400" y="405" text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="22" font-weight="bold">LOS PORTALES RENT</text>
    </svg>`
  );
