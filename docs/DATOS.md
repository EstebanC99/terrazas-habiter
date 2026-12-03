# Datos (Google Sheet)

Planilla **Reservas Terraza Habiter 4**, pestaña `Reservas`. La fila 1 tiene los encabezados y cada fila siguiente es una reserva.

## Columnas

| Col. | Encabezado | Obligatorio | Campo en la API | Contenido |
|---|---|---|---|---|
| A | `id` | Sí | `id` | Identificador de la reserva |
| B | `fecha` | Sí | `fecha` | Día reservado (`YYYY-MM-DD`, hora de Buenos Aires) |
| C | `turno` | Sí | `turno` | `mediodia` o `noche` |
| D | `piso` | Sí | `piso` | `1` a `7` |
| E | `departamento` | Sí | `depto` | `A` a `D` |
| F | `nombre` | Sí | `nombre` | Nombre de quien reserva |
| G | `apellido` | Sí | `apellido` | Apellido de quien reserva |
| H | `telefono` | No | `telefono` | Teléfono de contacto |
| I | `fechaRegistro` | Sí | — | Fecha y hora en que se creó la reserva; la completa el backend |
| J | `fechaCancelacion` | No | — | Fecha y hora de la cancelación; vacía mientras la reserva está activa |

En la planilla, los encabezados verdes marcan las columnas obligatorias y los amarillos las opcionales.

## Reglas

- Los encabezados se escriben tal cual figuran en la tabla (sin tildes, en camelCase).
- Cancelar no borra la fila: completa `fechaCancelacion`, y el turno vuelve a estar libre.
- Una sola reserva **activa** (sin `fechaCancelacion`) por combinación `fecha` + `turno`.
- Toda escritura usa `LockService` para evitar reservas duplicadas.
- Sheets puede convertir `fecha` en un valor de tipo fecha. El adaptador (`sheet.js`) tiene que entregarla siempre como texto `YYYY-MM-DD`.
