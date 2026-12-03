// API simulada para desarrollo y pruebas locales.
// Guarda las reservas en localStorage. PIN de admin de prueba: 1234.
// Para probar estados: ?falla=listar | reservar | cancelar | configuracion y ?demora=2000
const MockApi = (() => {
  const CLAVE = 'terraza.mock';
  const PIN = '1234';
  const params = new URLSearchParams(location.search);

  // Ignora mayúsculas, tildes (la ñ queda como n), espacios, apóstrofos y guiones.
  const normalizar = (texto) =>
    String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s'\u2018\u2019\u02bc\-\u2010-\u2015]/g, '').toLowerCase();

  // El largo se mide sin los espacios de los extremos. Misma regla que apps-script/logic.js.
  const entra = (texto, largo) => String(texto || '').trim().length <= largo;

  function sumarDias(fecha, dias) {
    const d = new Date(fecha + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + dias);
    return d.toISOString().slice(0, 10);
  }

  function hoy() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
  }

  function datosDeEjemplo() {
    const ejemplo = (id, dias, turno, piso, depto, nombre, apellido) =>
      ({ id, fecha: sumarDias(hoy(), dias), turno, piso, depto, nombre, apellido, telefono: '', canceladoEl: null });
    return [
      ejemplo('ej-1', 0, 'noche', 4, 'B', 'Ana', 'Pérez'),
      ejemplo('ej-2', 2, 'mediodia', 2, 'A', 'Julián', 'Gómez'),
      ejemplo('ej-3', 9, 'mediodia', 7, 'D', 'Marta', 'Núñez'),
      ejemplo('ej-4', 9, 'noche', 1, 'C', 'Raúl', 'Díaz'),
    ];
  }

  function leer() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE));
      if (Array.isArray(guardado)) return guardado;
    } catch (e) { /* se regenera */ }
    const inicial = datosDeEjemplo();
    guardar(inicial);
    return inicial;
  }

  function guardar(reservas) {
    localStorage.setItem(CLAVE, JSON.stringify(reservas));
  }

  function responder(accion, calcular) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (params.get('falla') === accion) reject(new Error('Falla simulada'));
        else resolve(calcular());
      }, Number(params.get('demora') ?? 350));
    });
  }

  const ok = (data) => ({ ok: true, data });
  const error = (codigo) => ({ ok: false, error: codigo });

  return {
    configuracion() {
      return responder('configuracion', () => ok({ grupoWhatsapp: 'Habitantes del Habiter 4' }));
    },

    listar(desde, hasta) {
      return responder('listar', () => ok(leer()
        .filter((r) => !r.canceladoEl && r.fecha >= desde && r.fecha <= hasta)
        .map(({ id, fecha, turno, piso, depto }) => ({ id, fecha, turno, piso, depto }))));
    },

    reservar({ fecha, turno, piso, depto, nombre, apellido, telefono }) {
      return responder('reservar', () => {
        if (!['mediodia', 'noche'].includes(turno) || !(piso >= 1 && piso <= 7) ||
            !['A', 'B', 'C', 'D'].includes(depto) || !normalizar(nombre) || !normalizar(apellido) ||
            !entra(nombre, 40) || !entra(apellido, 40) || !entra(telefono, 30)) {
          return error('datos_invalidos');
        }
        if (fecha < hoy()) return error('fecha_pasada');
        const reservas = leer();
        if (reservas.some((r) => !r.canceladoEl && r.fecha === fecha && r.turno === turno)) {
          return error('turno_ocupado');
        }
        const id = 'r-' + Date.now();
        reservas.push({ id, fecha, turno, piso, depto, nombre, apellido, telefono: telefono || '', canceladoEl: null });
        guardar(reservas);
        return ok({ id });
      });
    },

    cancelar({ id, nombre, apellido, pin }) {
      return responder('cancelar', () => {
        const reservas = leer();
        const reserva = reservas.find((r) => r.id === id && !r.canceladoEl);
        if (!reserva) return error('no_existe');
        if (reserva.fecha < hoy()) return error('fecha_pasada');
        if (pin !== undefined) {
          if (pin !== PIN) return error('pin_incorrecto');
        } else if (normalizar(nombre) !== normalizar(reserva.nombre) ||
                   normalizar(apellido) !== normalizar(reserva.apellido)) {
          return error('no_coincide');
        }
        reserva.canceladoEl = new Date().toISOString();
        guardar(reservas);
        return ok({ id });
      });
    },
  };
})();
