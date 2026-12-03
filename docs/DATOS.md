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
- El backend escribe `piso` como número y todo lo demás como texto literal (con el apóstrofo inicial de Sheets, que no se ve en la celda). Así las fechas y los teléfonos no se convierten, y lo que escribe un vecino nunca se interpreta como fórmula.
- `fechaRegistro` y `fechaCancelacion` se guardan como `YYYY-MM-DD HH:mm:ss`, hora de Buenos Aires. `id` es un UUID.
- Sheets puede convertir en tipo fecha una `fecha` escrita a mano. El adaptador (`sheet.js`) la entrega siempre como texto `YYYY-MM-DD`.

## Edición a mano

- El backend lee las columnas por posición (A–J): no reordenar ni insertar columnas.
- Cualquier contenido en `fechaCancelacion` cuenta como cancelada.
- Una fila cargada a mano necesita `fecha`, `turno` (`mediodia` o `noche`, tal cual), `piso`, `departamento` en mayúscula e `id` único. Sin `id` ocupa el turno pero no se puede cancelar desde la app; sin nombre y apellido solo la puede cancelar el administrador.
