// Punto de entrada de la aplicación web: doGet / doPost.
// Solo enruta: las reglas están en logic.js y la planilla en sheet.js.
// Un error inesperado no se atrapa: el frontend lo trata como "sin respuesta".

function doGet(e) {
  const { action, desde, hasta } = e.parameter;
  if (action === 'listar') return responder(listar(leerReservas(), { desde, hasta }));
  if (action === 'configuracion') return responder(atenderConfiguracion());
  return responder(respuestaError('datos_invalidos'));
}

function atenderConfiguracion() {
  return configuracion(PropertiesService.getScriptProperties().getProperty('GRUPO_WHATSAPP'));
}

function doPost(e) {
  const pedido = leerPedido(e.postData && e.postData.contents);
  if (pedido.action === 'reservar') return responder(conBloqueo(() => atenderReserva(pedido)));
  if (pedido.action === 'cancelar') return responder(conBloqueo(() => atenderCancelacion(pedido)));
  return responder(respuestaError('datos_invalidos'));
}

function atenderReserva(pedido) {
  const contexto = { ahora: new Date(), id: Utilities.getUuid() };
  const { respuesta, nueva } = reservar(leerReservas(), pedido, contexto);
  if (nueva) agregarReserva(nueva);
  return respuesta;
}

function atenderCancelacion(pedido) {
  const contexto = { ahora: new Date(), pin: PropertiesService.getScriptProperties().getProperty('PIN_ADMIN') };
  const { respuesta, cancelada } = cancelar(leerReservas(), pedido, contexto);
  if (cancelada) marcarCancelada(cancelada);
  return respuesta;
}

function responder(respuesta) {
  return ContentService.createTextOutput(JSON.stringify(respuesta))
    .setMimeType(ContentService.MimeType.JSON);
}
