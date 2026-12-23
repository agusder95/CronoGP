# ADR 0006 — Logos locales e identidad de escuderías en tablas

- **Estado** Aprobado · 2026-12-22
- **Referencia** [SPEC-011](../../specs/SPEC-011-team-logos/spec.md)

## Decisión

- Usar un catálogo local por `constructorId` y temporada. Registrar equivalencias y cobertura histórica con evidencia deportiva y gráfica.
- Incorporar los PNG monocromos aportados por el usuario en `src/assets/logos-f1/white/` para el MVP en localhost. Verificar procedencia, titularidad y permisos de distribución antes de publicar. Priorizar las seis escuderías de SPEC-009. Usar `generic.png` cuando falte el logo específico o falle su carga. Mostrar el nombre publicado y usar la etiqueta localizada cuando falte la identidad.
- En Pilotos, conservar todos los constructores válidos publicados para el corte, en el orden del proveedor y deduplicados por ID. En Constructores y Detalle, usar el constructor de la fila. En Puntos, ubicar el distintivo debajo del piloto.
- Usar el logo como elemento decorativo junto al nombre visible y un acento del equipo. Servir el PNG desde el mismo origen e incluirlo en el precache de la PWA. Mantener la consulta deportiva directa a Jolpica Ergast desde el frontend.

El inventario de T01 determina la cobertura de la entrega. [Evidencia T01](../../specs/SPEC-011-team-logos/asset-inventory.md)
