# Roadmap SDD

Estado general: Draft. Orden recomendado, no fechas comprometidas. Cada especificación se completa y aprueba antes de implementarla. Las posteriores son un backlog, no instrucciones de implementación.

| SPEC | Alcance | Depende de | Requisitos | Estado |
|---|---|---|---|---|
| 001 | Setup de repo, toolchain, app mínima y controles locales | — | Base NFR | Validated |
| 002 | Contratos de datos, adaptadores y prueba de proveedores/CORS | 001 | RF-01 a RF-05 | Validated ([SPEC-002](specs/SPEC-002-data-integration/spec.md)) |
| 003 | Shell, navegación responsive, i18n, temas y preferencias | 001 | RF-06, RF-07, RF-09 | Validated ([SPEC-003](specs/SPEC-003-app-shell/spec.md)) |
| 004 | Calendario y estados de GP | 002, 003 | RF-01 | Validated ([SPEC-004](specs/SPEC-004-race-calendar/spec.md)) |
| 005 | Detalle GP y horarios locales | 002, 003, 004 | RF-02, RF-03 | Validated ([SPEC-005](specs/SPEC-005-race-detail/spec.md)) |
| 006 | Resultados, tiempos y puntos por GP | 002, 005 | RF-02, RF-04, RF-05 | Validated ([SPEC-006](specs/SPEC-006-race-results/spec.md)) |
| 007 | Campeonato pilotos y constructores | 002, 003, 006 | RF-05 | Validated ([SPEC-007](specs/SPEC-007-championship/spec.md)) |
| 009 | Paletas de escudería y vista previa en Ajustes | 003 | RF-06, RF-09 | Validated ([SPEC-009](specs/SPEC-009-team-themes/spec.md)) |
| 010 | Rediseño móvil de Carreras y Detalle | 003–006, 009 | RF-01 a RF-05, RF-07 | Validated ([SPEC-010](specs/SPEC-010-mobile-races/spec.md)) |
| 008 | PWA versionada, instalación y actualización en localhost | 001–007, 009, 010 | RF-08, NFR | Implemented · pruebas locales completas · T06 diferida ([SPEC-008](specs/SPEC-008-versioned-pwa/spec.md)) |
| 011 | Logos monocromos de escuderías como assets locales en tablas | 002, 006, 007, 009, 010 | RF-09 | Validated en localhost · licencia pendiente antes de publicar ([SPEC-011](specs/SPEC-011-team-logos/spec.md)) |

El MVP se ejecuta y se prueba en `localhost`, con Jolpica Ergast consultada directamente desde el frontend. Al final se retoman Cloudflare Pages y T06 para validar la PWA desde un mismo origen HTTPS externo. T07 de publicación requiere autorización explícita.

**Post-MVP.** [Backend de distribución centralizada](architecture/adr/0004-distribucion-de-datos-post-mvp.md) para históricos de Jolpica Ergast y GP en vivo de OpenF1. Requiere su propia SPEC.

SPEC-009 va primero en el orden de trabajo por la prioridad acordada. SPEC-008 conserva su identificador.

SPEC-011 usa 11 PNG de equipo y uno genérico para el MVP local. La verificación de procedencia y permisos de distribución queda para antes de publicar. [Inventario T01](specs/SPEC-011-team-logos/asset-inventory.md)

SPEC-002 y SPEC-003 podrían planificarse de manera independiente tras SPEC-001, pero compartirán contratos y puntos de integración acordados previamente. No deben editar archivos compartidos simultáneamente.

Antes de un release: comprobar criterios, navegación móvil/escritorio, accesibilidad, temporadas, datos incompletos, zonas horarias, idiomas, cambios de tema, actualización y fallback ante fallo de API; revisar licencias y secretos; aprobar publicación.
