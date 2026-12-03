// UI: calendario del mes, turnos del día, reserva y cancelación
(() => {
  const TURNOS = [
    { id: 'mediodia', nombre: 'Mediodía', frase: 'al mediodía' },
    { id: 'noche', nombre: 'Noche', frase: 'a la noche' },
  ];
  const CLAVE_DATOS = 'terraza.misDatos';
  const MENSAJES = {
    turno_ocupado: 'Ese turno se acaba de ocupar. Cerrá y elegí otro; tus datos quedan cargados.',
    fecha_pasada: 'Esa fecha ya pasó.',
    no_coincide: 'El nombre y apellido no coinciden con los de la reserva.',
    pin_incorrecto: 'El PIN no es correcto.',
    no_existe: 'Esa reserva ya no está: alguien la canceló antes.',
    datos_invalidos: 'Revisá los datos e intentá de nuevo.',
  };

  const $ = (selector) => document.querySelector(selector);
  const panel = $('#panel');
  const formReservar = $('#form-reservar');
  const formCancelar = $('#form-cancelar');

  const estado = {
    hoy: fechaDeHoy(),
    mes: '',          // YYYY-MM
    elegida: '',      // YYYY-MM-DD
    reservas: [],
    carga: 'cargando', // cargando | lista | error
    pedido: 0,
  };
  let accion = null;   // turno sobre el que está abierto el panel
  let enviando = false;
  let comoAdmin = false;

  // --- Fechas ---

  function fechaDeHoy() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date());
  }

  const aDate = (fecha) => new Date(fecha + 'T12:00:00Z');
  const formato = (fecha, opciones) =>
    new Intl.DateTimeFormat('es-AR', { timeZone: 'UTC', ...opciones }).format(aDate(fecha));
  const fechaLarga = (fecha) =>
    formato(fecha, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');

  function diasDelMes(mes) {
    const [anio, numero] = mes.split('-').map(Number);
    return new Date(Date.UTC(anio, numero, 0)).getUTCDate();
  }

  function moverMes(mes, delta) {
    const [anio, numero] = mes.split('-').map(Number);
    return new Date(Date.UTC(anio, numero - 1 + delta, 1)).toISOString().slice(0, 7);
  }

  const reservaDe = (fecha, turno) => estado.reservas.find((r) => r.fecha === fecha && r.turno === turno);

  // --- Carga ---

  async function cargar({ silenciosa = false } = {}) {
    const pedido = ++estado.pedido;
    if (!silenciosa) {
      estado.carga = 'cargando';
      estado.reservas = [];
      dibujar();
    }
    try {
      const respuesta = await Api.listar(`${estado.mes}-01`, `${estado.mes}-${diasDelMes(estado.mes)}`);
      if (pedido !== estado.pedido) return;
      if (!respuesta.ok) throw new Error(respuesta.error);
      estado.reservas = respuesta.data;
      estado.carga = 'lista';
    } catch (e) {
      if (pedido !== estado.pedido) return;
      estado.reservas = [];
      estado.carga = 'error';
    }
    dibujar();
  }

  // El nombre del grupo es un extra: nadie lo espera y, si no llega, queda el texto genérico del HTML.
  async function cargarGrupo() {
    try {
      const respuesta = await Api.configuracion();
      const grupo = respuesta.ok && respuesta.data.grupoWhatsapp;
      if (grupo) Object.assign($('#grupo-whatsapp'), { textContent: grupo, translate: false });
    } catch (e) { /* sin respuesta */ }
  }

  function irA(fecha) {
    const mes = fecha.slice(0, 7);
    const cambiaMes = mes !== estado.mes;
    estado.elegida = fecha;
    estado.mes = mes;
    if (cambiaMes || estado.carga === 'error') cargar();
    else dibujar();
  }

  function cambiarMes(delta) {
    const mes = moverMes(estado.mes, delta);
    irA(mes === estado.hoy.slice(0, 7) ? estado.hoy : `${mes}-01`);
  }

  // --- Dibujo ---

  // Con espacios duros, para que piso y depto no se corten entre renglones.
  const lugar = (piso, depto) => `Piso ${piso}, depto ${depto}`;

  function elemento(tag, props = {}, ...hijos) {
    const nodo = Object.assign(document.createElement(tag), props);
    nodo.append(...hijos);
    return nodo;
  }

  function icono(id, clase = 'ico') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', clase);
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#i-' + id);
    svg.append(use);
    return svg;
  }

  function dibujar() {
    dibujarCalendario();
    dibujarDia();
  }

  function dibujarCalendario() {
    const grilla = $('#grilla');
    const teniaFoco = grilla.contains(document.activeElement);
    const primero = `${estado.mes}-01`;
    $('#titulo-mes').textContent = formato(primero, { month: 'long', year: 'numeric' }).replace(' de ', ' ');
    $('#mes-anterior').disabled = estado.mes <= estado.hoy.slice(0, 7);
    // Sin respuesta del backend el mes no puede verse como si estuviera libre.
    const sinConfirmar = estado.carga !== 'lista';
    const aviso = estado.carga === 'cargando' ? 'Consultando…' : 'No sabemos qué está ocupado';
    grilla.classList.toggle('sin-confirmar', sinConfirmar);
    $('#referencia').hidden = sinConfirmar;
    $('#estado-mes').hidden = !sinConfirmar;
    $('#estado-mes').textContent = aviso;

    const huecos = (aDate(primero).getUTCDay() + 6) % 7; // la semana arranca el lunes
    const celdas = Array.from({ length: huecos }, () => elemento('span'));
    for (let dia = 1; dia <= diasDelMes(estado.mes); dia++) {
      const fecha = `${estado.mes}-${String(dia).padStart(2, '0')}`;
      const pasada = fecha < estado.hoy;
      const marcas = elemento('span', { className: 'marcas' });
      const descripcion = [fechaLarga(fecha)];
      for (const turno of TURNOS) {
        if (pasada || estado.carga !== 'lista') continue;
        const ocupado = Boolean(reservaDe(fecha, turno.id));
        if (ocupado) marcas.append(icono(turno.id, 'ico marca'));
        descripcion.push(`${turno.nombre.toLowerCase()} ${ocupado ? 'ocupado' : 'libre'}`);
      }
      if (sinConfirmar && !pasada) descripcion.push('sin confirmar');
      // La luna sola igual va en la columna derecha.
      if (marcas.children.length === 1 && reservaDe(fecha, 'mediodia')) marcas.append(elemento('span'));
      const boton = elemento('button', { type: 'button', className: 'fecha', disabled: pasada },
        elemento('span', { className: 'numero', textContent: dia }), marcas);
      boton.dataset.fecha = fecha;
      boton.setAttribute('aria-label', descripcion.join(', '));
      boton.setAttribute('aria-pressed', fecha === estado.elegida);
      if (fecha === estado.hoy) boton.setAttribute('aria-current', 'date');
      celdas.push(boton);
    }
    while (celdas.length % 7) celdas.push(elemento('span'));
    grilla.replaceChildren(...celdas);
    if (teniaFoco) grilla.querySelector('[aria-pressed="true"]')?.focus();
  }

  function dibujarDia() {
    const esHoy = estado.elegida === estado.hoy;
    const pasada = estado.elegida < estado.hoy;
    $('#titulo-dia').textContent = (esHoy ? 'Hoy, ' : '') + fechaLarga(estado.elegida);
    $('#error-carga').hidden = estado.carga !== 'error';
    const conFoco = document.activeElement?.closest('#turnos li')?.dataset.turno;

    const filas = estado.carga === 'error' ? [] : TURNOS.map((turno) => {
      const reserva = reservaDe(estado.elegida, turno.id);
      let detalle;
      let control = '';
      if (pasada) {
        detalle = 'Fecha pasada';
      } else if (estado.carga === 'cargando') {
        detalle = 'Consultando…';
        control = elemento('span', { className: 'esqueleto' });
      } else if (reserva) {
        detalle = `Ocupado\n${lugar(reserva.piso, reserva.depto)}`;
        control = elemento('button', { type: 'button', className: 'boton secundario', textContent: 'Cancelar' });
        control.addEventListener('click', () => abrirCancelar(turno, reserva));
      } else {
        detalle = 'Libre';
        control = elemento('button', { type: 'button', className: 'boton primario', textContent: 'Reservar' });
        control.addEventListener('click', () => abrirReservar(turno));
      }
      if (control && control.tagName === 'BUTTON') {
        control.setAttribute('aria-label', `${control.textContent} ${turno.nombre.toLowerCase()}`);
      }
      const fila = elemento('li', { className: reserva && !pasada ? 'turno ocupado' : 'turno' },
        icono(turno.id),
        elemento('div', { className: 'texto' },
          elemento('h3', { textContent: turno.nombre }),
          elemento('p', { textContent: detalle })),
        control);
      fila.dataset.turno = turno.id;
      return fila;
    });
    $('#turnos').replaceChildren(...filas);
    if (conFoco) enfocarTurno(conFoco);
  }

  function enfocarTurno(turno) {
    const destino = $(`#turnos li[data-turno="${turno}"] button`) ?? $('#titulo-dia');
    destino.focus({ preventScroll: true });
  }

  // --- Datos recordados ---

  function misDatos() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_DATOS));
    } catch (e) {
      return null;
    }
  }

  function recordar(datos) {
    try {
      if (datos) localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
      else localStorage.removeItem(CLAVE_DATOS);
    } catch (e) { /* sin almacenamiento (modo privado): la reserva igual vale */ }
  }

  function completarReserva(datos) {
    for (const campo of ['piso', 'depto', 'nombre', 'apellido', 'telefono']) {
      formReservar.elements[campo].value = datos?.[campo] ?? '';
    }
  }

  // --- Panel ---

  function mostrar(vista, titulo, detalle) {
    formReservar.hidden = vista !== 'reservar';
    formCancelar.hidden = vista !== 'cancelar';
    $('#listo').hidden = vista !== 'listo';
    $('#panel-titulo').textContent = titulo;
    $('#panel-detalle').textContent = detalle;
    for (const form of [formReservar, formCancelar]) limpiarError(form);
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    $('#panel-titulo').focus();
  }

  function abrirReservar(turno) {
    accion = { turno, fecha: estado.elegida };
    // Si no hay nada escrito, se precargan los datos recordados.
    if (!formReservar.elements.nombre.value) completarReserva(misDatos());
    $('#olvidar').hidden = !misDatos();
    mostrar('reservar', `Reservar ${turno.nombre.toLowerCase()}`, fechaLarga(accion.fecha));
  }

  function abrirCancelar(turno, reserva) {
    accion = { turno, fecha: reserva.fecha, reserva };
    formCancelar.reset();
    const datos = misDatos();
    if (datos && String(datos.piso) === String(reserva.piso) && datos.depto === reserva.depto) {
      formCancelar.elements.nombre.value = datos.nombre;
      formCancelar.elements.apellido.value = datos.apellido;
    }
    ponerModoAdmin(false);
    mostrar('cancelar', `Cancelar ${turno.nombre.toLowerCase()}`,
      `${fechaLarga(reserva.fecha)}\n${lugar(reserva.piso, reserva.depto)}`);
  }

  function ponerModoAdmin(activo) {
    comoAdmin = activo;
    $('#datos-vecino').hidden = activo;
    $('#datos-admin').hidden = !activo;
    $('#modo-admin').textContent = activo ? 'Volver a nombre y apellido' : 'Soy el administrador';
    limpiarError(formCancelar);
  }

  function mostrarListo(titulo, verbo, { piso, depto }) {
    const cuando = `${fechaLarga(accion.fecha)} ${accion.turno.frase}`;
    const mensaje = `Terraza: ${verbo} el ${cuando} (piso ${piso}, depto ${depto}).`;
    $('#whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(mensaje);
    mostrar('listo', titulo, `${cuando}\n${lugar(piso, depto)}`);
  }

  function limpiarError(form) {
    form.querySelector('.error').hidden = true;
    form.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));
    form.querySelector('[type="submit"]').disabled = enviando;
  }

  function fallar(form, mensaje, nombres = []) {
    const aviso = form.querySelector('.error');
    aviso.textContent = mensaje;
    aviso.hidden = false;
    const campos = nombres.map((nombre) => {
      const control = form.elements[nombre];
      const campo = control instanceof RadioNodeList ? control[0].closest('fieldset') : control;
      campo.setAttribute('aria-invalid', 'true');
      return control instanceof RadioNodeList ? control[0] : control;
    });
    campos[0]?.focus();
    // En la reserva el aviso está en el pie fijo, siempre a la vista; desplazar taparía el campo enfocado.
    // Al cancelar se baja hasta el aviso, pero sin que el campo enfocado quede bajo la cabecera.
    if (form === formCancelar) {
      aviso.scrollIntoView({ block: 'nearest' });
      campos[0]?.scrollIntoView({ block: 'nearest' });
    }
  }

  function mensajeFaltan(nombres) {
    const etiquetas = { piso: 'el piso', depto: 'el departamento', nombre: 'tu nombre', apellido: 'tu apellido' };
    return `Falta completar ${new Intl.ListFormat('es').format(nombres.map((n) => etiquetas[n]))}.`;
  }

  // Al corregir un campo marcado se le quita el error.
  function corregir(evento) {
    const form = evento.currentTarget;
    const campo = evento.target.closest('fieldset[aria-invalid]') ?? evento.target.closest('input[aria-invalid]');
    if (!campo || !evento.target.value.trim()) return;
    campo.removeAttribute('aria-invalid');
    const quedan = [...form.querySelectorAll('[aria-invalid]')];
    const aviso = form.querySelector('.error');
    if (!quedan.length) aviso.hidden = true;
    else if (form === formReservar) {
      aviso.textContent = mensajeFaltan(quedan.map((n) => (n.querySelector('input') ?? n).name));
    }
  }

  // Mientras se envía no se puede cerrar: la respuesta siempre se muestra.
  function bloquearCierre(activo) {
    panel.querySelectorAll('[data-cerrar], #modo-admin').forEach((boton) => { boton.disabled = activo; });
  }

  // Envía una sola vez aunque se toque dos veces.
  async function enviar(form, pedir, alTerminar) {
    const boton = form.querySelector('[type="submit"]');
    const textoOriginal = boton.textContent;
    limpiarError(form);
    enviando = true;
    bloquearCierre(true);
    boton.disabled = true;
    boton.textContent = 'Enviando…';
    let respuesta = null;
    try {
      respuesta = await pedir();
    } catch (e) { /* sin respuesta */ }
    enviando = false;
    bloquearCierre(false);
    boton.textContent = textoOriginal;
    boton.disabled = false;
    cargar({ silenciosa: estado.carga === 'lista' });
    if (!respuesta) {
      fallar(form, 'No pudimos confirmar si se envió. Cerrá, revisá el calendario y probá de nuevo si hace falta.');
    } else if (!respuesta.ok) {
      const campos = { no_coincide: ['nombre', 'apellido'], pin_incorrecto: ['pin'] }[respuesta.error];
      fallar(form, MENSAJES[respuesta.error] ?? 'Algo salió mal. Probá de nuevo.', campos);
      if (['turno_ocupado', 'no_existe', 'fecha_pasada'].includes(respuesta.error)) boton.disabled = true;
    } else {
      alTerminar();
    }
  }

  formReservar.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (enviando) return;
    const campo = (nombre) => formReservar.elements[nombre].value.trim();
    const faltan = ['piso', 'depto', 'nombre', 'apellido'].filter((nombre) => !campo(nombre));
    if (faltan.length) {
      limpiarError(formReservar);
      return fallar(formReservar, mensajeFaltan(faltan), faltan);
    }
    const datos = {
      piso: Number(campo('piso')), depto: campo('depto'),
      nombre: campo('nombre'), apellido: campo('apellido'), telefono: campo('telefono'),
    };
    const guardarDatos = formReservar.elements.recordar.checked;
    const pedido = { fecha: accion.fecha, turno: accion.turno.id, ...datos };
    enviar(formReservar, () => Api.reservar(pedido), () => {
      // Sin marcar no se guarda nada nuevo; lo ya guardado solo se borra con "Borrar mis datos guardados".
      if (guardarDatos) recordar(datos);
      formReservar.reset();
      mostrarListo('¡Listo, quedó reservado!', 'reservamos', datos);
    });
  });

  formCancelar.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (enviando) return;
    const campo = (nombre) => formCancelar.elements[nombre].value.trim();
    const requeridos = comoAdmin ? ['pin'] : ['nombre', 'apellido'];
    const faltan = requeridos.filter((nombre) => !campo(nombre));
    if (faltan.length) {
      limpiarError(formCancelar);
      return fallar(formCancelar, comoAdmin ? 'Escribí el PIN.' : 'Completá nombre y apellido.', faltan);
    }
    const reserva = accion.reserva;
    const pedido = { id: reserva.id };
    for (const nombre of requeridos) pedido[nombre] = campo(nombre);
    enviar(formCancelar, () => Api.cancelar(pedido), () => {
      mostrarListo('Reserva cancelada', 'se liberó', reserva);
    });
  });

  // --- Eventos ---

  function crearOpciones(contenedor, nombre, valores) {
    contenedor.append(...valores.map((valor) => elemento('label', {},
      elemento('input', { type: 'radio', name: nombre, value: valor }),
      elemento('span', { textContent: valor }))));
  }

  crearOpciones($('#opciones-piso'), 'piso', ['1', '2', '3', '4', '5', '6', '7']);
  crearOpciones($('#opciones-depto'), 'depto', ['A', 'B', 'C', 'D']);

  $('#grilla').addEventListener('click', (evento) => {
    const boton = evento.target.closest('.fecha');
    if (boton && !boton.disabled) irA(boton.dataset.fecha);
  });
  $('#mes-anterior').addEventListener('click', () => cambiarMes(-1));
  $('#mes-siguiente').addEventListener('click', () => cambiarMes(1));
  $('#ir-hoy').addEventListener('click', () => irA(estado.hoy));
  $('#reintentar').addEventListener('click', () => cargar());
  $('#modo-admin').addEventListener('click', () => ponerModoAdmin(!comoAdmin));
  $('#olvidar').addEventListener('click', () => {
    recordar(null);
    completarReserva(null);
    $('#olvidar').hidden = true;
  });
  panel.addEventListener('click', (evento) => {
    // Tocar el fondo oscuro o un botón de cierre.
    if (enviando) return;
    if (evento.target.closest('[data-cerrar]')) return panel.close();
    if (evento.target !== panel) return;
    const caja = panel.getBoundingClientRect();
    if (evento.clientY < caja.top || evento.clientX < caja.left || evento.clientX > caja.right) panel.close();
  });

  panel.addEventListener('cancel', (evento) => { if (enviando) evento.preventDefault(); });
  panel.addEventListener('close', () => {
    // El navegador puede forzar el cierre con un segundo Escape.
    if (enviando) panel.showModal();
    else if (accion) enfocarTurno(accion.turno.id);
  });
  for (const form of [formReservar, formCancelar]) {
    form.addEventListener('input', corregir);
    form.addEventListener('change', corregir);
  }

  // Al volver desde WhatsApp u otra app, se actualiza (y puede haber cambiado el día).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    const hoy = fechaDeHoy();
    const cambioElDia = hoy !== estado.hoy;
    estado.hoy = hoy;
    if (cambioElDia && estado.elegida < hoy) {
      estado.elegida = hoy;
      estado.mes = hoy.slice(0, 7);
    }
    // Si cambió el día, lo que está en pantalla es viejo: no se muestra hasta volver a consultar.
    cargar({ silenciosa: !cambioElDia && estado.carga === 'lista' });
  });

  $('#aviso-prueba').hidden = !Api.esDePrueba;
  irA(estado.hoy);
  cargarGrupo();
})();
