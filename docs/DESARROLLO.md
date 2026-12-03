# Desarrollo y despliegue

## Cómo probar

- Lógica del backend: `npm test`.
- Frontend: servir `web/` en local (por ejemplo, `npx serve web`). En local usa `mock-api.js`.
  Para probar contra el backend real desde local, abrir con `?api=real`.
- Probar en un viewport de unos 375px de ancho.

### API simulada

- Guarda las reservas en `localStorage`.
- PIN de admin de prueba: `1234`.
- Para probar estados: `?falla=listar | reservar | cancelar | configuracion` y `?demora=2000`.

## Frontend publicado

GitHub Actions (`.github/workflows/pages.yml`) publica `web/` en GitHub Pages con cada push a `main` que toque `web/`.

## Configurar el backend

Se hace a mano, en el proyecto de Apps Script que tiene la implementación de `URL_API`.

### 1. Subir el código

Cualquiera de las dos formas:

- **Copiar y pegar** en el editor: un archivo por cada uno de `logic.js`, `sheet.js` y `main.js` (el editor los muestra como `.gs`). Borrar los demás archivos de código, como `Código.gs`. Para copiar `appsscript.json`, activar antes en **Configuración del proyecto** la opción para mostrar el archivo de manifiesto.
- **Con `clasp`**: crear en la raíz del repo un `.clasp.json` con `{ "scriptId": "<ID del script>", "rootDir": "apps-script" }`, y correr `clasp login` y `clasp push`. El `push` reemplaza los archivos del proyecto. `.clasp.json` está en `.gitignore`: no se commitea.

### 2. Cargar las propiedades del script

En **Configuración del proyecto → Propiedades de la secuencia de comandos**:

| Propiedad | Obligatoria | Valor |
|---|---|---|
| `PIN_ADMIN` | Para cancelar como administrador | La palabra o PIN clave. El endpoint es público y no limita intentos: conviene una palabra y no cuatro dígitos. |
| `GRUPO_WHATSAPP` | No | El nombre del grupo de WhatsApp tal como lo ven los vecinos. La app lo muestra para que sepan cuál elegir al avisar; sin él dice "el grupo de vecinos". Es público. No cargar links de invitación. Cambiarlo no requiere redesplegar. |
| `SPREADSHEET_ID` | Solo si el script **no** está vinculado a la planilla | El ID de la planilla: la parte de su URL entre `/d/` y `/edit`. |

Un script vinculado es el que se abre desde la planilla con **Extensiones → Apps Script**; usa esa planilla sin configurar nada.

### 3. Autorizar y desplegar

1. En el editor, elegir la función `leerReservas` y tocar **Ejecutar**. Aceptar los permisos. Si termina sin errores, el script encuentra la planilla y la pestaña `Reservas`.
2. Redesplegar con **Nueva versión** (ver abajo).

### 4. Probar

1. Abrir en el navegador `<URL_API>`, sin nada después de `/exec`: tiene que responder `{"ok":false,"error":"datos_invalidos"}`. Si responde otra cosa, la URL todavía no está ejecutando este código (falta publicar la versión nueva, quedó un archivo viejo en el proyecto o la URL es de otro proyecto).
2. Con la web local y `?api=real`, reservar un turno de prueba con nombre `=1+1` y teléfono `+54 9 11 5555-0000`. En la planilla, `fecha`, `nombre` y `telefono` tienen que verse tal cual se escribieron.
3. Cancelarlo con el PIN, comprobar que se completa `fechaCancelacion` y que el turno vuelve a estar libre, y borrar la fila de prueba.
4. Abrir `<URL_API>?action=configuracion`: tiene que responder `{"ok":true,"data":{"grupoWhatsapp":"..."}}` con el nombre cargado en `GRUPO_WHATSAPP`.

## Backend desplegado

- La URL de la aplicación web (termina en `/exec`) está en la constante `URL_API` de `web/api.js`. Es el único lugar donde vive; no duplicarla ni moverla a un `.env` (no hay paso de build que lo lea).
- El despliegue es "Ejecutar como: Yo" y "Acceso: Cualquier usuario". Lo hace Esteban a mano.
- Cada cambio en `apps-script/` requiere redesplegar con **Administrar implementaciones → editar → Versión: Nueva versión**. Así la URL se mantiene. Una "Nueva implementación" genera otra URL y obliga a actualizar `URL_API`.
- Nunca commitear `.clasp.json`, `.clasprc.json`, IDs de la planilla o del script, ni credenciales.
