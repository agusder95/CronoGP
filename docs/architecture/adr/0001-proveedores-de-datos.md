# ADR 0001 — Proveedores de datos de Fórmula 1

- **Estado** Aprobado
- **Fecha** 2026-12-20
- **Referencia** [SPEC-002](../../specs/SPEC-002-data-integration/spec.md)

## Contexto

La SPA estática necesita calendario, horarios, resultados y campeonatos desde 2023. La verificación T01 confirmó en Chromium el acceso anónimo y directo a Jolpica para las rutas requeridas de 2023 y 2026. OpenF1 confirmó acceso histórico y aporta cobertura potencial de prácticas y clasificación sprint.

## Decisión

Usar las rutas compatibles con Ergast de Jolpica para el calendario y horarios, los resultados de carrera, clasificación y sprint y las clasificaciones de pilotos y constructores. El adaptador del navegador valida los DTO y entrega modelos de dominio. Se preservan los puntos del evento, los puntos acumulados y los campos ausentes como conceptos distintos.

El 2026-12-22 el usuario confirmó `https://api.jolpi.ca/ergast/` como única fuente deportiva del MVP, con acceso directo desde el frontend, y designó a SectorTres como referencia. Ergast entrega horarios de clasificación sprint y la parrilla del Sprint mediante `SprintResults[].grid`. SectorTres usa esa parrilla como vista de QS. Las fases y los tiempos de QS que ofrece Jolpica se verificaron en su ruta Alpha, fuera de la decisión de rutas del MVP. La integración de OpenF1 corresponde a la [fase post-MVP](0004-distribucion-de-datos-post-mvp.md). [Detalle en SectorTres](https://github.com/agusder95/SectorTres/blob/7bd3dd9e2de74727bc661891aac4a50ec179ca10/src/pages/GPDetailsPage.jsx) · [Contrato Ergast de Sprint](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/sprint.md)

## Alternativas

Un cambio de proveedor o una fuente estática con licencia podría resolver una interrupción de acceso. Si una operación obligatoria deja de funcionar, la integración afectada se detiene para revisar esas opciones. Un proxy requiere un cambio de arquitectura aprobado.

## Consecuencias

El código conserva MIT. Los datos de Jolpica se usan de forma no comercial con atribución bajo CC BY-NC-SA 4.0. Antes de publicar se verificará el origen HTTPS definitivo y la política de identificación del cliente para la SPA pública. Se mantienen visibles el estado desconocido del GP y los huecos de sesiones sin fuente adoptada.
