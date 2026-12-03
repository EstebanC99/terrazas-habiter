# Desarrollo y despliegue

## Cómo probar

- Lógica del backend: `npm test`.
- Frontend: servir `web/` en local (por ejemplo, `npx serve web`). En local usa `mock-api.js`.
  Para probar contra el backend real desde local, abrir con `?api=real`.
- Probar en un viewport de unos 375px de ancho.

### API simulada

- Guarda las reservas en `localStorage`.
- PIN de admin de prueba: `1234`.
- Para probar estados: `?falla=listar | reservar | cancelar` y `?demora=2000`.

## Frontend publicado

GitHub Actions (`.github/workflows/pages.yml`) publica `web/` en GitHub Pages con cada push a `main` que toque `web/`.

## Backend desplegado

- La URL de la aplicación web (termina en `/exec`) está en la constante `URL_API` de `web/api.js`. Es el único lugar donde vive; no duplicarla ni moverla a un `.env` (no hay paso de build que lo lea).
- El despliegue es "Ejecutar como: Yo" y "Acceso: Cualquier usuario". Lo hace Esteban a mano.
- Cada cambio en `apps-script/` requiere redesplegar con **Administrar implementaciones → editar → Versión: Nueva versión**. Así la URL se mantiene. Una "Nueva implementación" genera otra URL y obliga a actualizar `URL_API`.
- Nunca commitear `.clasprc.json` ni credenciales.
