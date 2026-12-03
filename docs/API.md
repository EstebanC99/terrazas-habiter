# Contrato de la API

Todas las respuestas son JSON con `{ ok: boolean, data?, error? }`.

## Operaciones

- `GET ?action=listar&desde=YYYY-MM-DD&hasta=YYYY-MM-DD` → reservas activas en el rango, cada una solo con `{ id, fecha, turno, piso, depto }`. Nunca devuelve nombre, apellido ni teléfono.
- `GET ?action=configuracion` → `{ grupoWhatsapp }`: el nombre del grupo de WhatsApp al que avisar, tomado de la propiedad del script `GRUPO_WHATSAPP` y sin los espacios de los extremos. Es `""` si la propiedad no está cargada. No lee la planilla. El frontend la pide al abrir y no la espera: con `""`, sin respuesta o con `datos_invalidos` (backend sin esta operación) muestra un texto genérico.
- `POST` con cuerpo `{ action: "reservar", fecha, turno, piso, depto, nombre, apellido, telefono? }` → `{ id }`.
- `POST` con cuerpo `{ action: "cancelar", id, nombre, apellido }` (quien reservó) o `{ action: "cancelar", id, pin }` (admin) → `{ id }`. Si viene `pin`, se evalúa solo el PIN.

`turno` ∈ `"mediodia" | "noche"`.

Los nombres de campo de la API no son iguales a los de las columnas de la Sheet; la equivalencia está en [DATOS.md](DATOS.md).

## Transporte

- Los POST se envían con `Content-Type: text/plain` para evitar el preflight de CORS, que Apps Script no maneja.
- Un fallo inesperado (backend mal configurado, planilla inaccesible, bloqueo ocupado por más de 10 segundos) no devuelve este JSON sino la página de error de Apps Script. El frontend lo trata como falta de respuesta.
- Apps Script siempre responde HTTP 200 (después de un redirect 302 que `fetch` sigue solo): los errores se detectan por `ok: false` en el cuerpo, no por el status.
- No usar `mode: 'no-cors'` ni headers custom en los pedidos: rompen la lectura de la respuesta o disparan el preflight.

## Errores

`error` es un código que el frontend traduce a un mensaje: `turno_ocupado`, `fecha_pasada`, `no_coincide`, `pin_incorrecto`, `no_existe` o `datos_invalidos`.

Se responde `datos_invalidos` ante una `action` desconocida, un cuerpo que no es JSON, un `desde` / `hasta` ausente o inválido, o una reserva con datos que no cumplen las reglas.

Si una cancelación tiene varios problemas, se informa en este orden: `no_existe` (también si ya estaba cancelada), `fecha_pasada`, y por último `no_coincide` o `pin_incorrecto`.

## Reglas de negocio (se validan en el backend)

- `piso` va de `1` a `7` y `depto` de `"A"` a `"D"`.
- `fecha`, `desde` y `hasta` son fechas reales en formato `YYYY-MM-DD`.
- `nombre` y `apellido` son obligatorios y tienen que tener algo más que espacios, apóstrofos o guiones. `telefono` es texto opcional. A los tres se les recortan los espacios de los extremos. Ya recortados, `nombre` y `apellido` admiten hasta 40 caracteres cada uno y `telefono` hasta 30.
- Una sola reserva activa por combinación de fecha y turno.
- No se puede reservar ni cancelar fechas pasadas; hoy y las futuras sí. Se compara por día, no por hora del turno.
- "Hoy" se calcula en el backend con la hora de Buenos Aires.
- Al cancelar, nombre y apellido se comparan ignorando mayúsculas, tildes, espacios, apóstrofos (rectos y tipográficos) y guiones; la "ñ" equivale a "n".
- El PIN del admin se guarda en las propiedades del script de Apps Script (`PropertiesService`), nunca en el repo ni en `web/`. Si no está configurado, ningún PIN es válido.
