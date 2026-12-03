# Arquitectura

App casera para reservar la terraza del edificio. Uso interno de un grupo de WhatsApp de vecinos.
No requiere usuarios, seguridad fuerte ni escalabilidad: se prioriza la simplicidad.
El único control es al cancelar (nombre y apellido, o PIN del admin).

```
web/ (GitHub Pages)  ──HTTP──▶  apps-script/ (Google Apps Script)  ──▶  Google Sheet
```

## Estructura

- `web/`: frontend estático. HTML + CSS + JS plano, **sin frameworks, sin paso de build y sin dependencias en runtime**.
  - `api.js` es el único archivo que conoce la URL del backend.
  - `mock-api.js` simula el backend para desarrollo y pruebas locales.
- `apps-script/`: backend en Google Apps Script, desplegado con `clasp`.
  - `logic.js`: funciones puras (validaciones, detección de conflictos). Sin APIs de Google.
  - `sheet.js`: adaptador fino; único archivo que usa `SpreadsheetApp`. Convierte filas en reservas y maneja el bloqueo de escritura.
  - `main.js`: `doGet` / `doPost`, enruta hacia `logic` usando `sheet`.
- `tests/`: tests en Node (Vitest) de `apps-script/logic.js`.
- `docs/`: documentación del proyecto.

Los archivos de `apps-script/` son scripts globales de Apps Script. Para poder testearlos en Node, terminan con:

```js
if (typeof module !== 'undefined') module.exports = { ... };
```

## Estado actual

El frontend funciona contra `mock-api.js`. El backend (`apps-script/`) está implementado y `logic.js` tiene tests; falta configurarlo y redesplegarlo (ver [DESARROLLO.md](DESARROLLO.md)) y probarlo contra la planilla real.
