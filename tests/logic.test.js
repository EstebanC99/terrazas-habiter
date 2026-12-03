import { describe, it, expect } from 'vitest';
import logic from '../apps-script/logic.js';

const { listar, reservar, cancelar, configuracion, leerPedido } = logic;

const reserva = (cambios = {}) => ({
  fila: 2, id: 'r-1', fecha: '2026-12-10', turno: 'noche', piso: 4, depto: 'B',
  nombre: 'Ana', apellido: 'Pérez', fechaCancelacion: '', ...cambios,
});

describe('listar', () => {
  const rango = { desde: '2026-12-01', hasta: '2026-12-31' };

  it('devuelve las reservas del rango sin datos personales', () => {
    expect(listar([reserva({ telefono: '11 5555' })], rango)).toEqual({
      ok: true,
      data: [{ id: 'r-1', fecha: '2026-12-10', turno: 'noche', piso: 4, depto: 'B' }],
    });
  });

  it('incluye los extremos del rango y deja afuera lo demás', () => {
    const reservas = ['2026-11-30', '2026-12-01', '2026-12-31', '2027-01-01']
      .map((fecha) => reserva({ id: fecha, fecha }));
    expect(listar(reservas, rango).data.map((r) => r.id)).toEqual(['2026-12-01', '2026-12-31']);
  });

  it('no incluye las canceladas', () => {
    const reservas = [reserva({ fechaCancelacion: '2026-12-02 10:00:00' })];
    expect(listar(reservas, rango).data).toEqual([]);
  });

  it.each([
    {},
    { desde: '2026-12-01' },
    { desde: '01/12/2026', hasta: '2026-12-31' },
    { desde: '2026-12-01', hasta: '2026-12-32' },
  ])('rechaza un rango inválido: %j', (pedido) => {
    expect(listar([], pedido)).toEqual({ ok: false, error: 'datos_invalidos' });
  });
});

describe('reservar', () => {
  // 10 de diciembre de 2026, mediodía en Buenos Aires.
  const contexto = { ahora: new Date('2026-12-10T15:00:00Z'), id: 'nuevo-id' };
  const pedido = (cambios = {}) => ({
    action: 'reservar', fecha: '2026-12-12', turno: 'mediodia', piso: 3, depto: 'C',
    nombre: 'Julián', apellido: 'Gómez', telefono: '+54 9 11 5555-0000', ...cambios,
  });
  const rechazo = (error) => ({ respuesta: { ok: false, error } });

  it('responde con el id y entrega la fila nueva', () => {
    expect(reservar([], pedido(), contexto)).toEqual({
      respuesta: { ok: true, data: { id: 'nuevo-id' } },
      nueva: {
        id: 'nuevo-id', fecha: '2026-12-12', turno: 'mediodia', piso: 3, depto: 'C',
        nombre: 'Julián', apellido: 'Gómez', telefono: '+54 9 11 5555-0000',
        fechaRegistro: '2026-12-10 12:00:00',
      },
    });
  });

  it('recorta espacios y deja el teléfono vacío si no viene', () => {
    const { nueva } = reservar([], pedido({ nombre: '  Ana ', apellido: ' Díaz ', telefono: undefined }), contexto);
    expect(nueva).toMatchObject({ nombre: 'Ana', apellido: 'Díaz', telefono: '' });
  });

  it.each([
    ['fecha con otro formato', { fecha: '12/12/2026' }],
    ['fecha inexistente', { fecha: '2027-02-30' }],
    ['fecha ausente', { fecha: undefined }],
    ['turno desconocido', { turno: 'tarde' }],
    ['piso 0', { piso: 0 }],
    ['piso 8', { piso: 8 }],
    ['piso con decimales', { piso: 2.5 }],
    ['piso booleano', { piso: true }],
    ['depto E', { depto: 'E' }],
    ['depto en minúscula', { depto: 'a' }],
    ['nombre vacío', { nombre: '   ' }],
    ['nombre de solo guiones', { nombre: ' - ' }],
    ['nombre que no es texto', { nombre: 123 }],
    ['apellido ausente', { apellido: undefined }],
    ['teléfono que no es texto', { telefono: { a: 1 } }],
    ['nombre de 41 caracteres', { nombre: 'a'.repeat(41) }],
    ['apellido de 41 caracteres', { apellido: 'a'.repeat(41) }],
    ['teléfono de 31 caracteres', { telefono: '1'.repeat(31) }],
  ])('rechaza datos inválidos: %s', (_, cambios) => {
    expect(reservar([], pedido(cambios), contexto)).toEqual(rechazo('datos_invalidos'));
  });

  it('acepta nombre y apellido de 40 caracteres, sin contar los espacios de los extremos', () => {
    const largo = 'a'.repeat(40);
    const { nueva } = reservar([], pedido({ nombre: ` ${largo} `, apellido: largo }), contexto);
    expect(nueva).toMatchObject({ nombre: largo, apellido: largo });
  });

  it('acepta un teléfono de 30 caracteres, sin contar los espacios de los extremos', () => {
    const largo = '1'.repeat(30);
    expect(reservar([], pedido({ telefono: ` ${largo} ` }), contexto).nueva.telefono).toBe(largo);
  });

  it('acepta el piso como texto y lo guarda como número', () => {
    expect(reservar([], pedido({ piso: '7' }), contexto).nueva.piso).toBe(7);
  });

  it('rechaza una fecha pasada', () => {
    expect(reservar([], pedido({ fecha: '2026-12-09' }), contexto)).toEqual(rechazo('fecha_pasada'));
  });

  it('permite reservar el mismo día', () => {
    expect(reservar([], pedido({ fecha: '2026-12-10' }), contexto).respuesta.ok).toBe(true);
  });

  it('calcula hoy con la hora de Buenos Aires, no en UTC', () => {
    // 11 de diciembre 02:30 UTC todavía es 10 de diciembre 23:30 en Buenos Aires.
    const deNoche = { ...contexto, ahora: new Date('2026-12-11T02:30:00Z') };
    const resultado = reservar([], pedido({ fecha: '2026-12-10' }), deNoche);
    expect(resultado.nueva.fechaRegistro).toBe('2026-12-10 23:30:00');
  });

  it('escribe la medianoche como hora 00', () => {
    const medianoche = { ...contexto, ahora: new Date('2026-12-10T03:05:09Z') };
    expect(reservar([], pedido(), medianoche).nueva.fechaRegistro).toBe('2026-12-10 00:05:09');
  });

  it('rechaza un turno ocupado', () => {
    const ocupada = reserva({ fecha: '2026-12-12', turno: 'mediodia' });
    expect(reservar([ocupada], pedido(), contexto)).toEqual(rechazo('turno_ocupado'));
  });

  it('permite el otro turno del mismo día y el mismo turno de otro día', () => {
    const otras = [
      reserva({ fecha: '2026-12-12', turno: 'noche' }),
      reserva({ fecha: '2026-12-13', turno: 'mediodia' }),
    ];
    expect(reservar(otras, pedido(), contexto).respuesta.ok).toBe(true);
  });

  it('permite reservar un turno cancelado', () => {
    const cancelada = reserva({ fecha: '2026-12-12', turno: 'mediodia', fechaCancelacion: '2026-12-09 09:00:00' });
    expect(reservar([cancelada], pedido(), contexto).respuesta.ok).toBe(true);
  });
});

describe('cancelar', () => {
  // 10 de diciembre de 2026, mediodía en Buenos Aires.
  const contexto = { ahora: new Date('2026-12-10T15:00:00Z'), pin: 'asado-2026' };
  const guardada = (cambios = {}) => reserva({ fila: 5, fecha: '2026-12-12', ...cambios });
  const porVecino = (cambios = {}) => ({ action: 'cancelar', id: 'r-1', nombre: 'Ana', apellido: 'Pérez', ...cambios });
  const porAdmin = (cambios = {}) => ({ action: 'cancelar', id: 'r-1', pin: 'asado-2026', ...cambios });
  const exito = {
    respuesta: { ok: true, data: { id: 'r-1' } },
    cancelada: { fila: 5, fechaCancelacion: '2026-12-10 12:00:00' },
  };
  const rechazo = (error) => ({ respuesta: { ok: false, error } });

  it('cancela con el nombre y apellido de la reserva e indica qué fila marcar', () => {
    expect(cancelar([guardada()], porVecino(), contexto)).toEqual(exito);
  });

  it.each([
    ['mayúsculas y tildes', 'Ana María', 'Pérez', 'ANA MARIA', 'perez'],
    ['ñ como n', 'Begoña', 'Núñez', 'begona', 'nunez'],
    ['espacios', 'Ana María', 'De la Cruz', ' anamaria ', 'delacruz'],
    ['apóstrofos rectos y tipográficos', 'Ana', 'O’Connor', 'Ana', "o'connor"],
    ['guiones', 'Jean-Paul', 'Díaz‐Vélez', 'jean paul', 'diaz velez'],
  ])('compara ignorando %s', (_, nombre, apellido, ingresado, ingresadoApellido) => {
    const resultado = cancelar(
      [guardada({ nombre, apellido })],
      porVecino({ nombre: ingresado, apellido: ingresadoApellido }),
      contexto,
    );
    expect(resultado).toEqual(exito);
  });

  it.each([
    ['otro nombre', { nombre: 'Marta' }],
    ['otro apellido', { apellido: 'Gómez' }],
    ['sin nombre ni apellido', { nombre: undefined, apellido: undefined }],
  ])('rechaza %s', (_, cambios) => {
    expect(cancelar([guardada()], porVecino(cambios), contexto)).toEqual(rechazo('no_coincide'));
  });

  it('no deja cancelar sin datos una fila cargada a mano sin nombre', () => {
    const sinNombre = guardada({ nombre: '', apellido: '' });
    const pedido = porVecino({ nombre: '', apellido: '' });
    expect(cancelar([sinNombre], pedido, contexto)).toEqual(rechazo('no_coincide'));
  });

  it('cancela con el PIN del administrador', () => {
    expect(cancelar([guardada()], porAdmin(), contexto)).toEqual(exito);
  });

  it('rechaza un PIN incorrecto aunque el nombre coincida', () => {
    const pedido = porVecino({ pin: '0000' });
    expect(cancelar([guardada()], pedido, contexto)).toEqual(rechazo('pin_incorrecto'));
  });

  it.each([
    [null, ''],
    [undefined, undefined],
    ['', ''],
    [null, null],
  ])('sin PIN configurado (%j) no acepta %j', (configurado, ingresado) => {
    const resultado = cancelar([guardada()], porAdmin({ pin: ingresado }), { ...contexto, pin: configurado });
    expect(resultado.respuesta.ok).toBe(false);
    expect(resultado.cancelada).toBeUndefined();
  });

  it('ignora espacios alrededor del PIN configurado', () => {
    expect(cancelar([guardada()], porAdmin(), { ...contexto, pin: ' asado-2026 ' })).toEqual(exito);
  });

  it.each([
    ['un id desconocido', [guardada()], { id: 'otro' }],
    ['una reserva ya cancelada', [guardada({ fechaCancelacion: '2026-12-01 09:00:00' })], {}],
    ['un pedido sin id contra una fila sin id', [guardada({ id: '' })], { id: '' }],
  ])('responde no_existe ante %s', (_, reservas, cambios) => {
    expect(cancelar(reservas, porVecino(cambios), contexto)).toEqual(rechazo('no_existe'));
  });

  it('no deja cancelar fechas pasadas, tampoco al administrador', () => {
    const pasada = guardada({ fecha: '2026-12-09' });
    expect(cancelar([pasada], porVecino(), contexto)).toEqual(rechazo('fecha_pasada'));
    expect(cancelar([pasada], porAdmin(), contexto)).toEqual(rechazo('fecha_pasada'));
  });

  it('deja cancelar un turno de hoy', () => {
    expect(cancelar([guardada({ fecha: '2026-12-10' })], porVecino(), contexto).respuesta.ok).toBe(true);
  });
});

describe('configuracion', () => {
  it('entrega el nombre del grupo de WhatsApp sin los espacios de los extremos', () => {
    expect(configuracion('  Habitantes del Habiter 4 ')).toEqual({
      ok: true,
      data: { grupoWhatsapp: 'Habitantes del Habiter 4' },
    });
  });

  it.each([null, undefined, '', '   '])('entrega el grupo vacío si la propiedad es %j', (propiedad) => {
    expect(configuracion(propiedad)).toEqual({ ok: true, data: { grupoWhatsapp: '' } });
  });
});

describe('leerPedido', () => {
  it('interpreta el cuerpo JSON de un POST', () => {
    expect(leerPedido('{"action":"cancelar","id":"r-1"}')).toEqual({ action: 'cancelar', id: 'r-1' });
  });

  it.each([undefined, '', 'no es json', 'null', '42', '"reservar"'])('devuelve un pedido vacío ante %j', (cuerpo) => {
    expect(leerPedido(cuerpo)).toEqual({});
  });
});
