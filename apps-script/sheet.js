// Adaptador de la Google Sheet: único archivo que usa SpreadsheetApp.
// Estructura de la planilla en docs/DATOS.md.

const PESTANA = 'Reservas';
// En el orden de las columnas A–J.
const COLUMNAS = ['id', 'fecha', 'turno', 'piso', 'departamento', 'nombre', 'apellido',
  'telefono', 'fechaRegistro', 'fechaCancelacion'];

// Con la propiedad SPREADSHEET_ID abre esa planilla; sin ella, la vinculada al script.
function abrirPestana() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  const planilla = id ? SpreadsheetApp.openById(id.trim()) : SpreadsheetApp.getActiveSpreadsheet();
  if (!planilla) throw new Error('El script no está vinculado a una planilla: falta la propiedad SPREADSHEET_ID');
  const pestana = planilla.getSheetByName(PESTANA);
  if (!pestana) throw new Error('La planilla no tiene la pestaña ' + PESTANA);
  return pestana;
}

// Devuelve todas las filas, con los nombres de la API y las fechas como texto.
function leerReservas() {
  const pestana = abrirPestana();
  const filas = pestana.getLastRow() - 1; // sin los encabezados
  if (filas < 1) return [];
  const zona = pestana.getParent().getSpreadsheetTimeZone();
  // Sheets puede haber convertido en fecha algo escrito a mano.
  const aTexto = (valor) => (valor instanceof Date
    ? Utilities.formatDate(valor, zona, 'yyyy-MM-dd')
    : String(valor).trim());

  return pestana.getRange(2, 1, filas, COLUMNAS.length).getValues().map((valores, i) => {
    const celda = (columna) => aTexto(valores[COLUMNAS.indexOf(columna)]);
    return {
      fila: i + 2,
      id: celda('id'),
      fecha: celda('fecha'),
      turno: celda('turno'),
      piso: Number(celda('piso')),
      depto: celda('departamento'),
      nombre: celda('nombre'),
      apellido: celda('apellido'),
      fechaCancelacion: celda('fechaCancelacion'),
    };
  });
}

// El apóstrofo inicial hace que Sheets guarde el texto tal cual, sin convertirlo en
// fecha, número ni fórmula. No forma parte del valor de la celda.
const comoCelda = (valor) => (typeof valor === 'string' && valor !== '' ? "'" + valor : valor);

function agregarReserva(reserva) {
  const valores = { ...reserva, departamento: reserva.depto, fechaCancelacion: '' };
  abrirPestana().appendRow(COLUMNAS.map((columna) => comoCelda(valores[columna])));
}

function marcarCancelada({ fila, fechaCancelacion }) {
  abrirPestana()
    .getRange(fila, COLUMNAS.indexOf('fechaCancelacion') + 1)
    .setValue(comoCelda(fechaCancelacion));
}

// Ejecuta una lectura y escritura sin que otro pedido se meta en el medio.
function conBloqueo(tarea) {
  const bloqueo = LockService.getScriptLock();
  bloqueo.waitLock(10000);
  try {
    const resultado = tarea();
    SpreadsheetApp.flush(); // la escritura tiene que estar hecha antes de soltar el bloqueo
    return resultado;
  } finally {
    bloqueo.releaseLock();
  }
}
