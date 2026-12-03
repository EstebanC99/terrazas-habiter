// Lógica pura: validaciones y detección de conflictos (sin APIs de Google).
// El contrato está en docs/API.md.

const TURNOS = ['mediodia', 'noche'];
const DEPTOS = ['A', 'B', 'C', 'D'];
// Los mismos límites que el maxlength de web/index.html.
const LARGO_NOMBRE = 40;
const LARGO_TELEFONO = 30;

const respuestaOk = (data) => ({ ok: true, data });
const respuestaError = (codigo) => ({ ok: false, error: codigo });
// Resultado de una escritura que no tiene que tocar la planilla.
const rechazo = (codigo) => ({ respuesta: respuestaError(codigo) });

// Fecha (YYYY-MM-DD) y hora de un instante, en Buenos Aires.
function momentoEnBuenosAires(instante) {
  const partes = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(instante).forEach(({ type, value }) => { partes[type] = value; });
  const fecha = `${partes.year}-${partes.month}-${partes.day}`;
  return { fecha, fechaHora: `${fecha} ${partes.hour}:${partes.minute}:${partes.second}` };
}

function esFecha(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(texto + 'T12:00:00Z');
  return !isNaN(fecha) && fecha.toISOString().slice(0, 10) === texto;
}

const esPiso = (valor) => /^[1-7]$/.test(String(valor));

// Ignora mayúsculas, tildes (la ñ queda como n), espacios, apóstrofos y guiones.
// Misma regla que web/mock-api.js.
const normalizar = (texto) =>
  String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\s'\u2018\u2019\u02bc\-\u2010-\u2015]/g, '').toLowerCase();

const esNombre = (valor) => typeof valor === 'string' && normalizar(valor) !== '';
// El largo se mide sin los espacios de los extremos, que no se guardan.
const entra = (texto, largo) => texto.trim().length <= largo;

const estaActiva = (reserva) => !reserva.fechaCancelacion;

function listar(reservas, { desde, hasta }) {
  if (!esFecha(desde) || !esFecha(hasta)) return respuestaError('datos_invalidos');
  return respuestaOk(reservas
    .filter((r) => estaActiva(r) && r.fecha >= desde && r.fecha <= hasta)
    .map(({ id, fecha, turno, piso, depto }) => ({ id, fecha, turno, piso, depto })));
}

// Devuelve la respuesta de la API y, si corresponde, la fila `nueva` a guardar.
function reservar(reservas, pedido, { ahora, id }) {
  const { fecha, turno, piso, depto, nombre, apellido } = pedido;
  const telefono = pedido.telefono ?? '';
  if (!esFecha(fecha) || !TURNOS.includes(turno) || !esPiso(piso) || !DEPTOS.includes(depto) ||
      !esNombre(nombre) || !esNombre(apellido) || typeof telefono !== 'string' ||
      !entra(nombre, LARGO_NOMBRE) || !entra(apellido, LARGO_NOMBRE) || !entra(telefono, LARGO_TELEFONO)) {
    return rechazo('datos_invalidos');
  }
  const momento = momentoEnBuenosAires(ahora);
  if (fecha < momento.fecha) return rechazo('fecha_pasada');
  if (reservas.some((r) => estaActiva(r) && r.fecha === fecha && r.turno === turno)) {
    return rechazo('turno_ocupado');
  }
  return {
    respuesta: respuestaOk({ id }),
    nueva: {
      id, fecha, turno, piso: Number(piso), depto,
      nombre: nombre.trim(), apellido: apellido.trim(), telefono: telefono.trim(),
      fechaRegistro: momento.fechaHora,
    },
  };
}

// Cancela quien reservó (nombre y apellido) o el administrador (pin).
// Devuelve la respuesta y, si corresponde, la fila `cancelada` a marcar.
// contexto.pin es el PIN configurado; si falta, ningún PIN es válido.
function cancelar(reservas, pedido, { ahora, pin }) {
  const reserva = reservas.find((r) => estaActiva(r) && r.id && r.id === pedido.id);
  if (!reserva) return rechazo('no_existe');
  const momento = momentoEnBuenosAires(ahora);
  if (reserva.fecha < momento.fecha) return rechazo('fecha_pasada');
  if (pedido.pin !== undefined) {
    const configurado = String(pin || '').trim();
    if (!configurado || pedido.pin !== configurado) return rechazo('pin_incorrecto');
  } else {
    const coincide = (campo) => esNombre(pedido[campo]) && normalizar(pedido[campo]) === normalizar(reserva[campo]);
    if (!coincide('nombre') || !coincide('apellido')) return rechazo('no_coincide');
  }
  return {
    respuesta: respuestaOk({ id: reserva.id }),
    cancelada: { fila: reserva.fila, fechaCancelacion: momento.fechaHora },
  };
}

// Datos configurables que necesita el frontend.
// grupo es la propiedad del script GRUPO_WHATSAPP; vacío si no está cargada.
function configuracion(grupo) {
  return respuestaOk({ grupoWhatsapp: String(grupo || '').trim() });
}

// Cuerpo de un POST. Si no es un objeto JSON, queda vacío (sin action).
function leerPedido(cuerpo) {
  try {
    const pedido = JSON.parse(cuerpo);
    return pedido && typeof pedido === 'object' ? pedido : {};
  } catch (e) {
    return {};
  }
}

if (typeof module !== 'undefined') module.exports = { listar, reservar, cancelar, configuracion, leerPedido };
