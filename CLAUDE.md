# CLAUDE.md

Contexto para agentes que trabajen en este repo.

## Qué es

App casera para reservar la terraza del edificio. Uso interno de un grupo de WhatsApp de vecinos.
No requiere usuarios, seguridad fuerte ni escalabilidad: priorizar simplicidad.

## Documentación

Toda la documentación del proyecto está en [`docs/`](docs/README.md) y es la fuente de verdad. Leé lo que corresponda antes de trabajar:

- [`docs/PRODUCT.md`](docs/PRODUCT.md): producto, usuarios y alcance.
- [`docs/DESIGN.md`](docs/DESIGN.md): sistema de diseño.
- [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md): estructura del repo.
- [`docs/API.md`](docs/API.md): contrato de la API y reglas de negocio.
- [`docs/DATOS.md`](docs/DATOS.md): estructura de la Google Sheet.
- [`docs/DESARROLLO.md`](docs/DESARROLLO.md): cómo probar y desplegar.

La documentación nueva va en `docs/` y se suma a su índice. No crear `PRODUCT.md` ni `DESIGN.md` en la raíz.
Si un cambio afecta algo documentado, actualizar `docs/` en el mismo commit.

## Escritura de código

**Todo el código se escribe con el agente `terraza-dev`** (`.claude/agents/terraza-dev.md`). Esto incluye funcionalidades, correcciones, tests y UI en `web/`, `apps-script/` y `tests/`, también los cambios chicos. La sesión principal le delega la tarea y revisa el resultado; no edita el código por su cuenta.
Si sos `terraza-dev`, escribí el código directamente, sin volver a delegar.

## Reglas

- Mobile-first. Probar en un viewport de unos 375px de ancho.
- Textos de la UI en español rioplatense.
- Sin frameworks, sin paso de build y sin dependencias en runtime para `web/`.
- Nunca commitear `.clasprc.json` ni credenciales. El PIN del admin no va en el repo ni en `web/`.
