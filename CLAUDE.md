# CLAUDE.md

Contexto para agentes que trabajen en este repo.

## Qué es

App casera para reservar la terraza del edificio. Uso interno de un grupo de WhatsApp de vecinos.
No requiere usuarios, seguridad fuerte ni escalabilidad: priorizar simplicidad.
El único control es al cancelar (nombre y apellido, o PIN del admin). El contexto de producto está en `PRODUCT.md`.

## Arquitectura

- `web/`: frontend estático en GitHub Pages. HTML + CSS + JS plano, **sin frameworks y sin paso de build**.
  - `api.js` es el único archivo que conoce la URL del backend.
  - `mock-api.js` simula el backend para desarrollo y pruebas locales.
- `apps-script/`: backend en Google Apps Script, desplegado con `clasp`.
  - `logic.js`: funciones puras (validaciones, detección de conflictos). Sin APIs de Google.
  - `sheet.js`: adaptador fino; único archivo que usa `SpreadsheetApp`.
  - `main.js`: `doGet` / `doPost`, enruta hacia `logic` usando `sheet`.
- `tests/`: tests en Node (Vitest) de `apps-script/logic.js`.

## Contrato de la API

Todas las respuestas son JSON con `{ ok: boolean, data?, error? }`.

- `GET ?action=listar&desde=YYYY-MM-DD&hasta=YYYY-MM-DD` → reservas activas en el rango, cada una solo con `{ id, fecha, turno, piso, depto }`. Nunca devuelve nombre, apellido ni teléfono.
- `POST` con cuerpo `{ action: "reservar", fecha, turno, piso, depto, nombre, apellido, telefono? }` → `{ id }`.
- `POST` con cuerpo `{ action: "cancelar", id, nombre, apellido }` (quien reservó) o `{ action: "cancelar", id, pin }` (admin).

`turno` ∈ `"mediodia" | "noche"`. Los POST se envían con `Content-Type: text/plain` para evitar el preflight de CORS, que Apps Script no maneja.

`error` es un código: `turno_ocupado`, `fecha_pasada`, `no_coincide`, `pin_incorrecto`, `no_existe` o `datos_invalidos`. El frontend lo traduce a un mensaje.

### Reglas de negocio (se validan en el backend)

- `piso` va de `1` a `7` y `depto` de `"A"` a `"D"`.
- No se puede reservar ni cancelar fechas pasadas; hoy y las futuras sí. Se compara por día, no por hora del turno.
- "Hoy" se calcula en el backend con la hora de Buenos Aires.
- Al cancelar, nombre y apellido se comparan ignorando mayúsculas, tildes, espacios, apóstrofos (rectos y tipográficos) y guiones; la "ñ" equivale a "n".
- El PIN del admin se guarda en las propiedades del script de Apps Script (`PropertiesService`), nunca en el repo ni en `web/`.

## Datos (Google Sheet)

Pestaña `Reservas`: `Id | Fecha | Turno | Piso | Depto | Nombre | Apellido | Telefono | CreadoEl | CanceladoEl`.
Cancelar no borra la fila: completa `CanceladoEl` con fecha y hora, y el turno vuelve a estar libre.
Una sola reserva **activa** (sin `CanceladoEl`) por combinación `Fecha + Turno`. La escritura usa `LockService` para evitar reservas duplicadas.

## Reglas

- Mobile-first. Probar en un viewport de unos 375px de ancho.
- Textos de la UI en español rioplatense.
- Nada de dependencias en runtime para `web/`.
- Los archivos de `apps-script/` son scripts globales de Apps Script. Para poder testearlos en Node, terminan con:
  `if (typeof module !== 'undefined') module.exports = { ... };`
- Nunca commitear `.clasprc.json` ni credenciales.

## Cómo probar

- Lógica del backend: `npm test`.
- Frontend: servir `web/` en local (por ejemplo, `npx serve web`) usando `mock-api.js`.
  Para probar contra el backend real desde local, abrir con `?api=real`.

## Backend desplegado

- La URL de la aplicación web (termina en `/exec`) está en la constante `URL_API` de `web/api.js`. Es el único lugar donde vive; no duplicarla ni moverla a un `.env` (no hay paso de build que lo lea).
- El despliegue es "Ejecutar como: Yo" y "Acceso: Cualquier usuario". Lo hace Esteban a mano.
- Cada cambio en `apps-script/` requiere redesplegar con **Administrar implementaciones → editar → Versión: Nueva versión**. Así la URL se mantiene. Una "Nueva implementación" genera otra URL y obliga a actualizar `URL_API`.
- Apps Script siempre responde HTTP 200 (después de un redirect 302 que `fetch` sigue solo): los errores se detectan por `ok: false` en el cuerpo, no por el status. No usar `mode: 'no-cors'` ni headers custom en los pedidos: rompen la lectura de la respuesta o disparan el preflight.
