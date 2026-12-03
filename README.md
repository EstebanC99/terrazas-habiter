# Terrazas Habiter

App web mobile-first para que los vecinos del edificio reserven la terraza por fecha y turno (mediodía o noche), reemplazando las reservas por WhatsApp.

## Arquitectura

- **web/**: frontend estático (HTML + CSS + JS, sin frameworks ni build) publicado en GitHub Pages.
- **apps-script/**: backend en Google Apps Script, publicado como aplicación web. Lee y escribe las reservas en una Google Sheet.
- **tests/**: tests en Node de la lógica pura del backend.

## Documentación

Toda la documentación del proyecto está en [docs/](docs/README.md): producto, diseño, arquitectura, API, datos y despliegue.
