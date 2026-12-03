---
version: 1
slug: "web-index-html"
primary_target: "web/index.html"
related_targets: []
---

# Pantalla de reservas (web/index.html)

Modo: Operate. Camino: code-led (no hay generación de imágenes).

## Alcance y tarea

Vecinos de todas las edades, desde el celular, casi siempre mirando hoy o esta semana; poca demanda.
Flujo completo en `web/` (ver, reservar, cancelar) contra `mock-api.js`. Backend aparte. Sin cuentas,
frameworks, dependencias ni modo oscuro. Pisos 1 a 7, departamentos A a D.

- Calendario mensual (semana desde lunes) con hoy seleccionado; debajo, mediodía y noche del día.
- Reservar en panel inferior: piso, depto, nombre, apellido, teléfono opcional. "Recordar mis datos" marcado de entrada.
- Cancelar desde el turno ocupado con nombre y apellido (precargados si coincide piso y depto) o PIN de admin.
- Después de reservar o cancelar: botón de WhatsApp con fecha, turno, piso y depto, sin nombres.
- Estados: cargando, error con reintento (nunca mostrar libre sin confirmar), turno tomado sin perder lo escrito,
  nombre o PIN incorrecto, fechas pasadas sin acciones, doble toque bloqueado. Sin tope hacia adelante.

## Direction contract

THESIS: Ver y reservar hoy en una pantalla; el calendario estándar, sin inventar controles ni esconder los dos turnos detrás de otra vista.

OWN-WORLD: Estándar de calendario con terminación de Google Calendar. Blanco, texto #111827, azul #2563eb solo para acciones, hoy y selección; rojo solo para cancelar y errores. Tipografía del sistema. Sol y luna dibujados en un mismo trazo como marcas de turno.

STORY: El vecino ve el mes, entiende qué está ocupado, toca un día, reserva o cancela y avisa al grupo.

FIRST VIEWPORT: A 390px: nombre arriba; mes con flechas y "Hoy"; grilla de 7 columnas con hoy en círculo azul y marcas solo en turnos ocupados (sol izquierda, luna derecha); referencia; fecha elegida y dos filas, mediodía y noche, con "Reservar" azul de al menos 48px.

FORM: Estándar de la categoría (canon), elegido por la persona usuaria en la ronda de dirección; referencia: Google Calendar. seed:6a4e1a92713c4e4b

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
