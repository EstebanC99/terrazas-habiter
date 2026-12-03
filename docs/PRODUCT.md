# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Vecinos del edificio, de todas las edades, incluida gente mayor o poco ducha con apps. Entran desde el celular por un link compartido en el grupo de WhatsApp. Vienen a ver qué turnos de la terraza están libres, reservar uno o cancelar el propio.

El administrador del edificio puede además cancelar cualquier turno.

## Product Purpose

Reservar la terraza del edificio por fecha y turno (mediodía o noche), reemplazando las reservas por mensajes de WhatsApp. Funciona si cualquier vecino puede saber si un turno está libre y reservarlo sin ayuda, y si no hay dos reservas para la misma fecha y turno.

## Positioning

Una app casera de un solo edificio: se entra por el link y se usa, sin crear usuarios ni claves.

## Operating Context

- El link circula por el grupo de WhatsApp de vecinos y se usa principalmente desde el celular.
- Las reservas quedan registradas en una Google Sheet.

## Capabilities and Constraints

### Reservas

- Turnos: mediodía y noche. Una sola reserva activa por combinación de fecha y turno.
- El edificio tiene pisos del 1 al 7, con departamentos A a D en cada uno.
- Datos que quedan registrados: fecha, turno, piso, departamento, nombre, apellido y teléfono (opcional).
- En el calendario, un turno ocupado muestra a los demás vecinos solo piso y departamento. Nombre, apellido y teléfono no se muestran.
- No se puede reservar fechas pasadas. Sí se puede reservar desde el mismo día en adelante.
- No se definieron topes de anticipación ni límites de reservas por departamento.

### Cancelación

- Solo puede cancelar quien reservó o el administrador del edificio.
- Quien reservó cancela ingresando nombre y apellido, que se comparan con los de la reserva ignorando mayúsculas, tildes, espacios, apóstrofos (rectos y tipográficos) y guiones; la "ñ" equivale a "n". Es un control básico, no una prueba de identidad.
- El administrador cancela con una palabra o PIN clave, guardado en las propiedades del script de Apps Script, fuera del repo.
- No se puede cancelar turnos de fechas pasadas. Un turno de hoy se puede cancelar el mismo día.
- Cada cancelación queda registrada con la fecha y el momento en que se hizo. El turno cancelado vuelve a estar libre.

### Aviso al grupo

- Después de reservar o cancelar, la app ofrece abrir WhatsApp con el mensaje ya escrito. El vecino elige el grupo a mano (WhatsApp no permite abrir un grupo por nombre con texto cargado) y la app le dice cuál.
- El nombre del grupo se configura en las propiedades del script de Apps Script. No se usan ni se publican links de invitación.

### Restricciones técnicas

- No se crean usuarios.
- Frontend estático en `web/` (GitHub Pages), HTML, CSS y JS plano, sin frameworks, sin build y sin dependencias en runtime.
- Backend en Google Apps Script (`apps-script/`).
- Uso interno de un grupo de vecinos: se prioriza la simplicidad sobre la seguridad fuerte y la escalabilidad.
- Como el frontend es público, la comparación de nombre y apellido y la validación del PIN tienen que hacerse en el backend, y la clave no puede quedar en el repo.

## Brand Commitments

- Nombre: Terrazas Habiter.
- Textos en español rioplatense, con tono de vecinos.
- No hay logo ni colores obligatorios.
- Preferencia visual elegida: el estándar de la categoría (app de calendario convencional), con Google Calendar como referencia de nivel de terminación.

## Evidence on Hand

No hay logo, fotos de la terraza ni datos reales de reservas en el repo. No inventarlos como si fueran reales; los datos de prueba van en `web/mock-api.js`.

## Product Principles

1. Sin cuentas: ningún paso puede exigir registrarse o recordar una clave propia.
2. Se tiene que entender a la primera, también para quien casi no usa apps.
3. Ver qué está libre es lo primero que resuelve la app.
4. Mostrar a los vecinos solo los datos personales necesarios.
5. Ante la duda, la opción más simple de construir y mantener.

## Accessibility & Inclusion

Público de todas las edades: texto legible y flujos cortos, pensados primero para un celular (viewport de unos 375px). No se fijó un estándar formal de accesibilidad.
