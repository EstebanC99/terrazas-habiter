---
name: Terrazas Habiter
description: Calendario de reservas estándar, claro y plano, pensado para el celular y para vecinos de todas las edades.
colors:
  fondo: "#ffffff"
  texto: "#111827"
  texto-suave: "#4b5563"
  linea: "#e5e7eb"
  borde: "#6b7280"
  azul: "#2563eb"
  azul-fuerte: "#1d4ed8"
  azul-tinte: "#eff5ff"
  rojo: "#b91c1c"
  rojo-fuerte: "#991b1b"
  rojo-tinte: "#fef2f2"
  gris-tinte: "#f3f4f6"
  gris-raya: "#9ca3af"
typography:
  headline:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  title-month:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "tnum"
  body-secondary:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.4
  button:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
  caption:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  control: "10px"
  md: "12px"
  panel: "16px"
  pill: "999px"
  circle: "50%"
spacing:
  xxs: "4px"
  xs: "6px"
  sm: "8px"
  md: "12px"
  campo: "14px"
  lg: "16px"
  xl: "20px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.azul}"
    textColor: "{colors.fondo}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.azul-fuerte}"
  button-secondary:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "48px"
  button-secondary-hover:
    backgroundColor: "{colors.gris-tinte}"
  button-danger:
    backgroundColor: "{colors.rojo}"
    textColor: "{colors.fondo}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "48px"
  button-danger-hover:
    backgroundColor: "{colors.rojo-fuerte}"
  button-icon:
    textColor: "{colors.texto}"
    rounded: "{rounded.circle}"
    size: "48px"
  button-link:
    textColor: "{colors.azul-fuerte}"
    typography: "{typography.button}"
    padding: "0"
    height: "48px"
  input:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "52px"
  option:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto}"
    rounded: "{rounded.control}"
    height: "48px"
  option-selected:
    backgroundColor: "{colors.azul}"
    textColor: "{colors.fondo}"
  day-number:
    textColor: "{colors.texto}"
    rounded: "{rounded.circle}"
    size: "32px"
  day-number-today:
    textColor: "{colors.azul-fuerte}"
  day-number-selected:
    backgroundColor: "{colors.azul}"
    textColor: "{colors.fondo}"
  error-message:
    backgroundColor: "{colors.rojo-tinte}"
    textColor: "{colors.rojo-fuerte}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "12px"
  badge:
    backgroundColor: "{colors.gris-tinte}"
    textColor: "{colors.texto}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  sheet:
    backgroundColor: "{colors.fondo}"
    textColor: "{colors.texto}"
    rounded: "{rounded.panel}"
    padding: "0 16px"
    width: "480px"
---

# Design System: Terrazas Habiter

## Overview

**Creative North Star: "El calendario que ya sabés usar"**

El sistema sigue el estándar de la categoría, con Google Calendar como referencia de terminación. Un mes en grilla, flechas, "Hoy", el día elegido y sus dos turnos. Nada que haya que aprender: el público es de todas las edades y entra desde el celular por un link de WhatsApp.

La pantalla es blanca, plana y con aire. La estructura la dan líneas finas y el tamaño del texto, no cajas ni sombras. El texto base es grande (1.125rem) y todo lo que se toca mide al menos 48px de alto en botones, opciones y casillas. El azul señala qué se puede hacer y dónde estás parado; el rojo queda para cancelar y para los errores.

La interfaz dice lo que sabe y nada más. Mientras no hay respuesta del backend, el mes muestra una raya en cada día y una frase que lo explica, para que nunca se lea como libre.

**Key Characteristics:**
- Calendario convencional, sin controles inventados.
- Blanco plano con divisores de 1px.
- Un solo acento azul; rojo reservado.
- Tipografía del sistema, grande, con cifras tabulares.
- Objetivos táctiles de 48px.
- Sol y luna como marcas de turno.
- Solo tema claro.

## Colors

Una paleta neutra fría con un azul de acción y un rojo de advertencia.

### Primary
- **Azul de acción** (`azul`): botón principal, día elegido, aro de hoy, opción de piso y departamento marcada, anillo de foco, casilla y cursor.
- **Azul apretado** (`azul-fuerte`): hover del botón principal, texto de los botones enlace y número de hoy cuando no está elegido.
- **Azul de fondo** (`azul-tinte`): fondo de la celda completa del día elegido.

### Secondary
- **Rojo de cancelación** (`rojo`): botón que confirma una cancelación y borde de los campos con error.
- **Rojo de error** (`rojo-fuerte`): texto de los mensajes de error y hover del botón de cancelación.
- **Rojo de fondo** (`rojo-tinte`): fondo de los mensajes de error y del aviso de carga fallida.

### Neutral
- **Blanco** (`fondo`): página, panel y campos; también el texto sobre azul y rojo.
- **Tinta** (`texto`): texto principal, iconos y marcas de turno. Con 55% de opacidad forma el velo detrás del panel.
- **Gris de apoyo** (`texto-suave`): días de la semana, referencia, detalle del turno y subtítulo del panel.
- **Línea** (`linea`): divisores del encabezado, la grilla, los turnos y el pie fijo del panel.
- **Borde de control** (`borde`): contorno de botones secundarios, campos y opciones.
- **Gris de fondo** (`gris-tinte`): hover neutro, etiqueta de datos de prueba y esqueleto de carga.
- **Raya sin confirmar** (`gris-raya`): la raya que ocupa el lugar de las marcas cuando el mes no está confirmado.

### Named Rules
**The Blue Means Action Rule.** El azul se usa solo para acciones, hoy, selección y foco. No decora.

**The Red Is Earned Rule.** El rojo aparece solo para cancelar y para errores. El botón "Cancelar" de la fila de un turno es secundario; el rojo recién aparece en el panel, sobre la confirmación.

## Typography

**Display Font:** no hay.
**Body Font:** la del sistema (system-ui, con -apple-system, Segoe UI y Roboto de respaldo)
**Label/Mono Font:** no hay una distinta.

**Character:** la letra del propio teléfono, elegida en la dirección de diseño. Familiar, legible y sin descargas. La jerarquía sale del peso y de pequeños saltos de tamaño.

### Hierarchy
- **Headline** (700, 1.3125rem, 1.25): fecha elegida y título del panel.
- **Title** (700, 1.25rem, 1.4): nombre de la app en el encabezado.
- **Title month** (700, 1.1875rem, 1.25): mes y año sobre la grilla.
- **Body** (400, 1.125rem, 1.4): texto base, números del calendario, campos, nombre del turno (en 700) y opciones.
- **Button** (600, 1.125rem): todos los botones.
- **Body secondary** (400, 1rem, 1.4): detalle del turno, ayuda y casilla. El piso y departamento de un turno ocupado van en 600 y color de texto principal.
- **Label** (600, 1rem): rótulos de campos y grupos, mensajes de error.
- **Caption** (400, 0.875rem): referencia de marcas, estado del mes, etiqueta de prueba; los días de la semana van en 600.

### Named Rules
**The Nothing Under 14 Rule.** Ningún texto baja de 0.875rem, y ese tamaño es solo para apoyo.

**The Sentence Case Rule.** Todo se escribe en tipo oración. A las fechas se les pone mayúscula solo en la primera letra, y piso y departamento se unen con espacios duros para que no se corten.

## Layout

Mobile-first, una sola columna. Se diseña para unos 375 a 390px de ancho.

El orden en el celular es encabezado, mes, grilla, referencia, fecha elegida y dos filas de turnos. El contenido se centra con un ancho máximo de 920px y márgenes laterales de 12px, a los que el calendario y el día suman 4px para alinearse con el encabezado (16px). Abajo se respeta el área segura del dispositivo.

La grilla tiene siete columnas iguales y la semana empieza el lunes. Cada día mide 56px de alto. Las marcas ocupan dos columnas fijas de 15px: sol a la izquierda, luna a la derecha, aunque haya una sola.

Desde 760px hay dos columnas (1.35fr para el calendario y 1fr para el día, con 32px de separación), los días crecen a 72px y el panel pasa de hoja inferior a diálogo centrado.

El ritmo vertical dentro de formularios es de 14px entre bloques. Las filas de turno miden como mínimo 80px.

## Elevation & Depth

El sistema es plano: no hay ninguna sombra. La separación se logra con divisores de 1px y fondos de tinte. La única capa por encima de la página es el panel, que se distingue por el velo oscuro del fondo.

El panel entra subiendo 48px en 240ms con `cubic-bezier(0.16, 1, 0.3, 1)`. Los botones cambian de fondo en 120ms. El esqueleto de carga late en ciclos de 1.2s. Con `prefers-reduced-motion` se apagan animaciones y transiciones.

### Named Rules
**The Flat Page Rule.** Para separar cosas se usa una línea o un tinte. La profundidad queda para el panel y su velo.

## Shapes

Esquinas suavemente redondeadas: botones y bloques de aviso grandes a 12px (`md`), campos, opciones y errores de formulario a 10px (`control`), y el panel a 16px (`panel`), solo arriba cuando es hoja inferior. Son círculos el número del día y los botones de ícono; es píldora la etiqueta de prueba.

Los bordes son de 1px. El aro de hoy es de 2px y el anillo de foco de 3px, separado 2px (hacia adentro, -3px, en los días de la grilla).

Los íconos son SVG propios en línea, sobre una caja de 24px, trazo de 2 y puntas redondeadas. En las marcas de 15px el trazo sube a 2.4 y la luna va rellena para distinguirse del sol.

## Components

Controles grandes, sobrios y convencionales.

### Buttons
- **Shape:** esquinas de 12px, alto mínimo de 48px, texto en 600.
- **Primary:** fondo azul y texto blanco. Para reservar, confirmar, reintentar y avisar por WhatsApp.
- **Secondary:** transparente con borde de control. Para "Hoy", "Cancelar" en la fila, volver y cerrar.
- **Danger:** fondo rojo y texto blanco. Solo confirma una cancelación.
- **Icon:** círculo de 48px sin borde, con fondo gris al pasar el mouse. Mes anterior, siguiente y cerrar.
- **Link:** texto azul apretado y subrayado, alineado a la izquierda, sin relleno lateral.
- **Hover / Focus / Disabled:** el hover oscurece o tiñe el fondo; el foco usa el anillo azul; deshabilitado baja a 45% de opacidad.
- En el panel los botones principales ocupan todo el ancho y se apilan.

### Chips
- **Style:** la elección de piso (1 a 7) y departamento (A a D) es una fila de opciones de igual ancho y 48px de alto, con borde de control, separadas 5px. Por debajo de 375px de ancho, Piso se acomoda en dos filas (4 y 3). Por debajo son radios nativos.
- **State:** marcada, fondo azul, texto blanco en 700. Con error, borde rojo en todo el grupo.
- **Badge:** "Datos de prueba" es una píldora gris, informativa y no interactiva.

### Cards / Containers
No hay tarjetas. Los turnos son filas separadas por una línea. El panel es una hoja blanca de hasta 480px y 92dvh con desplazamiento propio, sobre un velo de tinta al 55%. Mientras está abierto, la página de atrás no se desplaza.

La cabecera del panel (título y cerrar) queda fija arriba, con 12px de espacio superior (16px desde 760px). El pie del formulario de reserva (error, "Recordar mis datos" y confirmación) queda fijo al fondo del panel, con una línea arriba.

### Inputs / Fields
- **Style:** rótulo arriba en 600, campo de 52px con borde de control y esquinas de 10px, texto de 1.125rem.
- **Focus:** anillo azul de 3px.
- **Error:** borde rojo en el campo y un mensaje sobre fondo rojo tenue que nombra lo que falta. La marca se va al corregir.
- **Checkbox:** nativa, de 24px, en una fila tocable de 48px.

### Navigation
No hay menú. La navegación es la cabecera del mes: título a la izquierda, "Hoy" y dos flechas a la derecha. La flecha anterior se deshabilita en el mes actual. El encabezado de la app es el nombre con una línea debajo.

### Calendario
- Hoy: número en azul apretado y en 700, con aro azul.
- Elegido: círculo azul relleno con número blanco y la celda teñida.
- Pasado: número en gris `borde` sin opacidad, deshabilitado y sin marcas.
- Ocupación: solo se marcan los turnos ocupados. Un día sin marcas, con el mes confirmado, está libre.
- Sin confirmar (cargando o error): una raya gris donde irían las marcas, y la referencia se reemplaza por una frase.
- Cada día tiene una etiqueta accesible con la fecha y el estado de los dos turnos.

### Fila de turno
Ícono de 28px, nombre del turno, estado en palabras ("Libre", "Ocupado" con piso y departamento, "Fecha pasada" o "Consultando…") y a la derecha una sola acción de al menos 112px de ancho. Las fechas pasadas no tienen acción. Cargando muestra un esqueleto del tamaño del botón.

## Do's and Don'ts

### Do:
- **Do** mantener los dos turnos del día elegido a la vista, debajo del mes o al lado en pantallas anchas.
- **Do** dar a cada control tocable al menos 48px de alto.
- **Do** decir el estado con palabras, además de color o ícono.
- **Do** reservar el azul para acciones, hoy, selección y foco.
- **Do** usar el sol para mediodía y la luna para noche, siempre en ese orden.
- **Do** separar con líneas de 1px y espacio.
- **Do** escribir los textos en español rioplatense, con tono de vecinos.
- **Do** apagar el movimiento cuando se pide reducirlo.

### Don't:
- **Don't** mostrar un turno o un mes como libre sin respuesta confirmada del backend.
- **Don't** usar rojo fuera de cancelaciones y errores.
- **Don't** mostrar a otros vecinos más que piso y departamento de un turno ocupado.
- **Don't** agregar sombras, tarjetas ni un segundo color de acento para jerarquizar.
- **Don't** sumar tipografías web, librerías de íconos ni otras dependencias en tiempo de ejecución.
- **Don't** reemplazar controles estándar por gestos o vistas que haya que descubrir.
