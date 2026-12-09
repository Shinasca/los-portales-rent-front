import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  User,
  CreditCard,
  Phone,
  Building2,
  Search,
  AlertCircle
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { propiedadService, citasService } from '../services/storageService';
import {
  hoyISO,
  formatPrecio,
  formatFechaLegible,
  nombreDia,
  ESTADOS_CITA
} from '../utils/formatters';

export default function PaginaReservarCita() {
  const [searchParams] = useSearchParams();
  const { departamentos, propiedad } = useData();
  const { notify } = useToast();

  const [nombres, setNombres] = useState('');
  const [dni, setDni] = useState('');
  const [telefono, setTelefono] = useState('');
  const [fechaCita, setFechaCita] = useState(hoyISO());
  const [franjaSeleccionada, setFranjaSeleccionada] = useState(null);
  const [departamentoId, setDepartamentoId] = useState(searchParams.get('departamentoId') || '');
  const [comentarios, setComentarios] = useState('');

  const [disponibilidadDia, setDisponibilidadDia] = useState(null);
  const [cargandoHorarios, setCargandoHorarios] = useState(false);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [citaConfirmada, setCitaConfirmada] = useState(null);

  const [codigoConsulta, setCodigoConsulta] = useState('');
  const [citaConsultada, setCitaConsultada] = useState(null);
  const [errorConsulta, setErrorConsulta] = useState('');
  const [buscandoCita, setBuscandoCita] = useState(false);

  useEffect(() => {
    const depParam = searchParams.get('departamentoId');
    if (depParam) setDepartamentoId(depParam);
  }, [searchParams]);

  useEffect(() => {
    if (!fechaCita) return;
    let activo = true;
    setCargandoHorarios(true);
    setFranjaSeleccionada(null);

    propiedadService
      .getHorariosDisponibles(fechaCita)
      .then((res) => {
        if (activo) setDisponibilidadDia(res);
      })
      .catch(() => {
        if (activo) setDisponibilidadDia(null);
      })
      .finally(() => {
        if (activo) setCargandoHorarios(false);
      });

    return () => {
      activo = false;
    };
  }, [fechaCita, citaConfirmada]);

  const validar = () => {
    const e = {};
    if (nombres.trim().length < 3) {
      e.nombres = 'Ingresa tus nombres y apellidos completos (mínimo 3 caracteres).';
    }
    const dniLimpio = dni.replace(/\D/g, '');
    if (!/^\d{8}$/.test(dniLimpio)) {
      e.dni = 'El DNI es obligatorio y debe tener exactamente 8 dígitos.';
    }
    const telLimpio = telefono.replace(/\D/g, '');
    if (!/^\d{9}$/.test(telLimpio)) {
      e.telefono = 'El número telefónico es obligatorio y debe tener 9 dígitos (ej. 987654321).';
    }
    if (!fechaCita) {
      e.fechaCita = 'Debes seleccionar una fecha.';
    }
    if (!franjaSeleccionada) {
      e.horario = 'Debes elegir un horario de atención disponible.';
    }
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validar()) return;

    setEnviando(true);
    try {
      const creada = await citasService.create({
        nombres: nombres.trim(),
        dni: dni.replace(/\D/g, ''),
        telefono: telefono.replace(/\D/g, ''),
        fechaCita,
        horaInicio: franjaSeleccionada.horaInicio,
        horaFin: franjaSeleccionada.horaFin,
        departamentoId: departamentoId ? Number(departamentoId) : null,
        comentarios: comentarios.trim()
      });

      setCitaConfirmada(creada);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      notify({
        type: 'success',
        title: 'Cita reservada correctamente',
        message: `Tu código de reserva es ${creada.codigoCita}.`
      });
    } catch (err) {
      notify({
        type: 'danger',
        title: 'No se pudo reservar la cita',
        message: err.message || 'Verifica los datos e intenta nuevamente.'
      });
    } finally {
      setEnviando(false);
    }
  };

  const nuevaReserva = () => {
    setCitaConfirmada(null);
    setNombres('');
    setDni('');
    setTelefono('');
    setFranjaSeleccionada(null);
    setComentarios('');
    setErrores({});
  };

  const consultarPorCodigo = async (ev) => {
    ev.preventDefault();
    setErrorConsulta('');
    setCitaConsultada(null);
    if (!codigoConsulta.trim()) {
      setErrorConsulta('Ingresa tu código de cita (ej. CITA-2041).');
      return;
    }

    setBuscandoCita(true);
    try {
      const res = await citasService.findByCodigo(codigoConsulta.trim());
      setCitaConsultada(res);
    } catch (err) {
      setErrorConsulta(err.message || 'No encontramos una cita con ese código.');
    } finally {
      setBuscandoCita(false);
    }
  };

  const franjas = disponibilidadDia?.franjas || [];

  return (
    <div>
      {/* Encabezado LOS PORTALES RENT */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0B1526 0%, #16325B 65%, #1E6082 100%)',
          color: '#FFFFFF',
          padding: '40px 0',
          borderBottom: '3px solid #BA9245'
        }}
      >
        <div className="contenedor">
          <span style={{ color: '#D4B26E', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
            LOS PORTALES RENT · Reserva pública sin cuenta
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '30px', marginTop: '4px', marginBottom: '6px' }}>
            Reservar cita para visita
          </h1>
          <p style={{ color: '#CBD5E1', maxWidth: '680px' }}>
            Completa tus datos obligatorios (nombres, DNI, teléfono y horario disponible). Indicar por cuál departamento o piso consultas es totalmente opcional.
          </p>
        </div>
      </section>

      <div
        className="contenedor"
        style={{
          paddingTop: '32px',
          paddingBottom: '64px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '28px',
          alignItems: 'start'
        }}
      >
        {/* Columna principal: Formulario o Confirmación */}
        <div>
          {citaConfirmada ? (
            <div className="card card-padded" style={{ borderTop: '5px solid #BA9245' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '14px',
                    backgroundColor: '#E8F5F4',
                    color: '#287D7B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <CheckCircle2 size={28} />
                </div>
                <div>
                  <span className="badge badge-blue">Cita registrada · En curso</span>
                  <h2 style={{ fontSize: '22px', marginTop: '4px' }}>¡Tu visita fue agendada!</h2>
                </div>
              </div>

              <div
                style={{
                  background: 'linear-gradient(135deg, #0B1526 0%, #16325B 100%)',
                  color: '#FFFFFF',
                  borderRadius: '14px',
                  padding: '18px 20px',
                  marginBottom: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  borderLeft: '4px solid #BA9245'
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', color: '#D4B26E', textTransform: 'uppercase', fontWeight: 600 }}>
                    Código de tu cita
                  </div>
                  <div style={{ fontFamily: 'var(--font-title)', fontSize: '28px', fontWeight: 700, letterSpacing: '1px' }}>
                    {citaConfirmada.codigoCita}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', color: '#CBD5E1' }}>
                    {formatFechaLegible(citaConfirmada.fechaCita)}
                  </div>
                  <div style={{ fontSize: '17px', fontWeight: 700, color: '#D4B26E' }}>
                    {citaConfirmada.horarioEtiqueta}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '10px', fontSize: '14px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #DCE4EE', paddingBottom: '8px' }}>
                  <span style={{ color: '#4B5D73' }}>Visitante</span>
                  <strong>{citaConfirmada.nombres}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #DCE4EE', paddingBottom: '8px' }}>
                  <span style={{ color: '#4B5D73' }}>DNI</span>
                  <strong>{citaConfirmada.dni}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #DCE4EE', paddingBottom: '8px' }}>
                  <span style={{ color: '#4B5D73' }}>Teléfono</span>
                  <strong>{citaConfirmada.telefono}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #DCE4EE', paddingBottom: '8px' }}>
                  <span style={{ color: '#4B5D73' }}>Departamento consultado</span>
                  <strong>
                    {citaConfirmada.departamento
                      ? `${citaConfirmada.departamento.codigo} · ${citaConfirmada.departamento.titulo}`
                      : 'Consulta general (ninguno específico)'}
                  </strong>
                </div>
                {propiedad?.direccion && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#4B5D73' }}>Dirección de visita</span>
                    <strong>{propiedad.direccion}, {propiedad.distrito}</strong>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-gold" onClick={nuevaReserva}>
                  Reservar otra cita
                </button>
                <Link to="/departamentos" className="btn btn-outline">
                  Seguir viendo departamentos
                </Link>
              </div>
            </div>
          ) : (
            <form className="card card-padded" onSubmit={handleSubmit} noValidate style={{ borderTop: '4px solid #16325B' }}>
              <h2 style={{ fontSize: '21px', marginBottom: '6px' }}>Datos de tu reserva</h2>
              <p style={{ fontSize: '13.5px', color: '#4B5D73', marginBottom: '22px' }}>
                Los campos marcados con <strong style={{ color: '#9B7632' }}>*</strong> son obligatorios.
              </p>

              <div className="form-group">
                <label className="form-label" htmlFor="cita-nombres">
                  <User size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  Nombres y apellidos <span className="req">*</span>
                </label>
                <input
                  id="cita-nombres"
                  className={`form-input ${errores.nombres ? 'is-invalid' : ''}`}
                  placeholder="Ej. María Fernanda López Torres"
                  value={nombres}
                  onChange={(e) => {
                    setNombres(e.target.value);
                    setErrores((prev) => ({ ...prev, nombres: '' }));
                  }}
                  required
                />
                {errores.nombres && <span className="form-error">{errores.nombres}</span>}
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="cita-dni">
                    <CreditCard size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                    DNI <span className="req">*</span>
                  </label>
                  <input
                    id="cita-dni"
                    className={`form-input ${errores.dni ? 'is-invalid' : ''}`}
                    placeholder="8 dígitos (ej. 72485190)"
                    maxLength={8}
                    inputMode="numeric"
                    value={dni}
                    onChange={(e) => {
                      setDni(e.target.value.replace(/\D/g, '').slice(0, 8));
                      setErrores((prev) => ({ ...prev, dni: '' }));
                    }}
                    required
                  />
                  {errores.dni && <span className="form-error">{errores.dni}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cita-telefono">
                    <Phone size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                    Número telefónico <span className="req">*</span>
                  </label>
                  <input
                    id="cita-telefono"
                    className={`form-input ${errores.telefono ? 'is-invalid' : ''}`}
                    placeholder="9 dígitos (ej. 987654321)"
                    maxLength={9}
                    inputMode="tel"
                    value={telefono}
                    onChange={(e) => {
                      setTelefono(e.target.value.replace(/\D/g, '').slice(0, 9));
                      setErrores((prev) => ({ ...prev, telefono: '' }));
                    }}
                    required
                  />
                  {errores.telefono && <span className="form-error">{errores.telefono}</span>}
                </div>
              </div>

              {/* Fecha y Horario disponible */}
              <div className="form-group">
                <label className="form-label" htmlFor="cita-fecha">
                  <Clock size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  Fecha de la cita <span className="req">*</span>
                </label>
                <input
                  id="cita-fecha"
                  type="date"
                  min={hoyISO()}
                  className={`form-input ${errores.fechaCita ? 'is-invalid' : ''}`}
                  value={fechaCita}
                  onChange={(e) => {
                    setFechaCita(e.target.value);
                    setErrores((prev) => ({ ...prev, fechaCita: '', horario: '' }));
                  }}
                  required
                />
                {errores.fechaCita && <span className="form-error">{errores.fechaCita}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Horario de atención disponible <span className="req">*</span>
                </label>

                {cargandoHorarios ? (
                  <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: '#F6F8FB', fontSize: '13.5px', color: '#4B5D73' }}>
                    Consultando horarios disponibles...
                  </div>
                ) : !disponibilidadDia ? (
                  <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: '#F6F8FB', fontSize: '13.5px', color: '#4B5D73' }}>
                    No se pudieron cargar los horarios en este momento. Intenta recargar la página.
                  </div>
                ) : !disponibilidadDia.abierto || franjas.length === 0 ? (
                  <div
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      backgroundColor: '#0B1526',
                      color: '#DCE4EE',
                      fontSize: '13.5px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <AlertCircle size={18} color="#D4B26E" />
                    <span>
                      No hay horarios de atención el día <strong>{nombreDia(disponibilidadDia.dia)}</strong>. Por favor selecciona otra fecha.
                    </span>
                  </div>
                ) : (
                  <>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))',
                        gap: '8px'
                      }}
                    >
                      {franjas.map((f) => {
                        const selected = franjaSeleccionada?.horaInicio === f.horaInicio;
                        return (
                          <button
                            key={f.horaInicio}
                            type="button"
                            disabled={!f.disponible}
                            onClick={() => {
                              setFranjaSeleccionada(f);
                              setErrores((prev) => ({ ...prev, horario: '' }));
                            }}
                            style={{
                              padding: '10px 8px',
                              borderRadius: '10px',
                              fontSize: '13.5px',
                              fontWeight: 700,
                              cursor: f.disponible ? 'pointer' : 'not-allowed',
                              border: selected
                                ? '2px solid #BA9245'
                                : f.disponible
                                ? '1.5px solid #CBD5E1'
                                : '1.5px dashed #CBD5E1',
                              backgroundColor: selected
                                ? '#16325B'
                                : f.disponible
                                ? '#FFFFFF'
                                : '#F1F5F9',
                              color: selected
                                ? '#FFFFFF'
                                : f.disponible
                                ? '#16325B'
                                : '#94A3B8',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            <div>{f.etiqueta}</div>
                            <div style={{ fontSize: '11px', fontWeight: 500, color: selected ? '#D4B26E' : undefined, opacity: selected ? 1 : 0.75 }}>
                              {f.disponible ? (selected ? 'Seleccionado' : 'Disponible') : 'Ocupado'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <span className="form-hint">
                      Día seleccionado: {nombreDia(disponibilidadDia.dia)} ({disponibilidadDia.horaApertura} a {disponibilidadDia.horaCierre}).
                    </span>
                  </>
                )}
                {errores.horario && <span className="form-error">{errores.horario}</span>}
              </div>

              {/* Campo OPCIONAL: Departamento */}
              <div className="form-group">
                <label className="form-label" htmlFor="cita-depto">
                  <Building2 size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  ¿Por cuál departamento o piso preguntas? <span className="opt">(Opcional)</span>
                </label>
                <select
                  id="cita-depto"
                  className="form-select"
                  value={departamentoId}
                  onChange={(e) => setDepartamentoId(e.target.value)}
                >
                  <option value="">Ninguno en específico / Consulta general</option>
                  {departamentos.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.codigo} · {d.titulo} (Piso {d.piso} — {formatPrecio(d.precioMensual, d.moneda)}/mes · {d.disponibilidad})
                    </option>
                  ))}
                </select>
                <span className="form-hint">
                  Puedes dejar este campo vacío si deseas consultar por varias opciones durante tu visita.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cita-comentarios">
                  Comentarios o dudas <span className="opt">(Opcional)</span>
                </label>
                <textarea
                  id="cita-comentarios"
                  className="form-textarea"
                  placeholder="Ej. Busco mudarme el próximo mes, quisiera consultar por cochera..."
                  value={comentarios}
                  onChange={(e) => setComentarios(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-gold btn-lg" style={{ width: '100%' }} disabled={enviando}>
                <CalendarCheck size={18} />
                {enviando ? 'Registrando cita...' : 'Confirmar reserva de cita'}
              </button>
            </form>
          )}
        </div>

        {/* Columna derecha: Consultar cita por código + horarios */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            className="card card-padded"
            style={{
              background: 'linear-gradient(160deg, #0B1526 0%, #16325B 100%)',
              color: '#FFFFFF',
              border: '1px solid #1E3352',
              borderTop: '4px solid #BA9245'
            }}
          >
            <h3 style={{ color: '#FFFFFF', fontSize: '18px', marginBottom: '6px' }}>
              ¿Ya tienes una cita?
            </h3>
            <p style={{ color: '#9FB3C8', fontSize: '13.5px', marginBottom: '16px' }}>
              Ingresa tu código de reserva (ej. <code style={{ color: '#D4B26E' }}>CITA-1234</code>) para revisar el estado actualizado de tu visita.
            </p>
            <form onSubmit={consultarPorCodigo} style={{ display: 'flex', gap: '8px' }}>
              <input
                className="form-input"
                placeholder="Ingresa tu código (ej. CITA-1234)"
                value={codigoConsulta}
                onChange={(e) => setCodigoConsulta(e.target.value)}
                style={{ backgroundColor: '#0E2240', color: '#FFFFFF', borderColor: '#29779E' }}
              />
              <button type="submit" className="btn btn-gold" disabled={buscandoCita}>
                <Search size={16} />
                {buscandoCita ? '...' : 'Buscar'}
              </button>
            </form>

            {errorConsulta && (
              <p style={{ color: '#FCA5A5', fontSize: '13px', marginTop: '10px' }}>{errorConsulta}</p>
            )}

            {citaConsultada && (
              <div
                style={{
                  marginTop: '16px',
                  padding: '14px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(11, 21, 38, 0.72)',
                  border: '1px solid #BA9245',
                  fontSize: '13.5px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <strong style={{ color: '#FFFFFF', fontSize: '15px' }}>{citaConsultada.codigoCita}</strong>
                  <span className={`badge ${(ESTADOS_CITA[citaConsultada.estado] || ESTADOS_CITA.en_curso).badgeClass}`}>
                    {(ESTADOS_CITA[citaConsultada.estado] || ESTADOS_CITA.en_curso).label}
                  </span>
                </div>
                <div style={{ color: '#DCE4EE' }}>Visitante: {citaConsultada.nombres}</div>
                <div style={{ color: '#D4B26E', fontWeight: 600, marginTop: '4px' }}>
                  {formatFechaLegible(citaConsultada.fechaCita)} · {citaConsultada.horarioEtiqueta}
                </div>
                {citaConsultada.departamento && (
                  <div style={{ color: '#9FB3C8', marginTop: '4px' }}>
                    Inmueble: {citaConsultada.departamento.titulo}
                  </div>
                )}
                {citaConsultada.estado === 'cancelado' && citaConsultada.motivoCancelacion && (
                  <div style={{ color: '#FCA5A5', marginTop: '8px', fontSize: '12.5px' }}>
                    Motivo: {citaConsultada.motivoCancelacion}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card card-padded">
            <h3 style={{ fontSize: '17px', marginBottom: '12px' }}>Horarios semanales de atención</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {(propiedad?.horariosAtencion || []).map((h) => (
                <div
                  key={h.dia}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: h.abierto ? '#EEF6FA' : '#F6F8FB',
                    fontSize: '13.5px'
                  }}
                >
                  <span style={{ fontWeight: 600, color: '#16325B' }}>{nombreDia(h.dia)}</span>
                  <span style={{ fontWeight: 600, color: h.abierto ? '#1E6082' : '#94A3B8' }}>
                    {h.abierto ? `${h.horaApertura} - ${h.horaCierre}` : 'Sin atención'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
