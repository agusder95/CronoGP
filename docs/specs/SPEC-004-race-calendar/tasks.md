# Tareas — SPEC-004

**Aprobación** El usuario autorizó el alcance el 2026-12-20, sujeto a verificar ambas rutas en T01.

| ID | Objetivo | Responsable propuesto | Depende de | CA | Archivos asignados | Estado |
|---|---|---|---|---|---|---|
| T01 | Verificar ambas rutas en Chromium para 2023 y 2026, confirmar CORS, estructura, identidad y paginación, y registrar el criterio aprobado de evidencia. Escalar cualquier bloqueo de la consulta nueva. | Orquestador | Aprobación | 03, 05, 07 | `plan.md`, `docs/architecture/adr/0003-evidencia-estados-gp.md`, evidencia T01 en este archivo | Done |
| T02 | Añadir la operación normalizada de resultado publicado por temporada, reusando validación, paginación y transporte existentes. | Orquestador | T01 | 03–05 | `src/shared/api/jolpica/raceCompletion.ts`, únicamente producción | Done |
| T03 | Definir rango de temporadas, orden y regla de estado. Coordinar calendario y evidencia parcial mediante un contrato de consulta. | Orquestador | T02 | 01–05 | `src/features/races/domain/calendar.ts`, `src/features/races/application/loadCalendar.ts`, únicamente producción | Done |
| T04 | Implementar lista, selector y estados de la vista; agregar traducciones, fecha localizada y enlaces accesibles al detalle. | Orquestador | T03 | 02–06 | `src/features/races/ui/`, `src/features/races/index.ts`, `src/shared/i18n/catalog.ts`, únicamente producción | Done |
| T05 | Conectar Carreras al shell, parámetro de temporada y servicios aprobados. Verificar que el detalle provisional sigue siendo accesible por enlace. | Orquestador | T04 | 01, 05, 06 | `src/app/App.tsx`, únicamente producción | Done |
| T06 | Verificar contratos y transiciones con datos sintéticos. Ejecutar la validación de navegador, casos responsivos, accesibilidad y ambas consultas. | Orquestador | T02–T05 | 01–07 | Solo pruebas junto al módulo Carreras, el adaptador de evidencia y la composición en `src/app/` | Done |
| T07 | Ejecutar controles, revisar límites de alcance y revisar evidencias de los siete criterios. Actualizar la SPEC y el roadmap. | Orquestador | T06 | 01–07 | Documentos de SPEC-004 y fila 004 de `docs/ROADMAP.md` | Done |

## Evidencia

La prueba exploratoria de la ruta nueva quedó documentada en [plan.md](plan.md). Por tarea, registrar fecha, archivos, códigos de salida, evidencia por CA y limitaciones. T01 debe distinguir el resultado HTTP observado desde Node del acceso verificado desde una página de desarrollo en Chromium.

- **T01, 2026-12-20.** Chromium obtuvo HTTP 200 y leyó JSON mediante CORS en seis GET. Calendario y resultados aportaron 22 GP en 2023 y 23 GP en 2026. La consulta de resultados paginada devolvió tres filas y el offset solicitado en ambos años. Se comprobó temporada, ronda, circuito y posición del ganador. Decisión registrada en el [ADR 0003](../../architecture/adr/0003-evidencia-estados-gp.md).
- **T02 y T03, CA-03–05.** Se comprobaron paginación por filas internas, identidad por temporada, ronda y circuito, resultados parciales, conflictos de evidencia e inicio programado. El calendario se publica antes de la segunda consulta. Cambiar de temporada aborta la anterior y descarta su respuesta tardía.
- **T04 y T05, CA-01/02/05/06.** El calendario real mostró 22 GP en 2023 y 23 en 2026, todos con evidencia de finalización en la muestra del 2026-12-20. La traza registró exactamente dos GET por temporada. Chromium verificó 360 y 1280 px sin desbordamiento horizontal, cambio de temporada con foco conservado, enlace al detalle por teclado, historial, restauración tras recarga y respaldo al abrir `?season=2022`. Con Honolulu seleccionado, cambiar de inglés a español pasó de «Mar 8» a «8 mar» y conservó `2026-03-08` como día.
- **T06, CA-04/05/07.** Las páginas de diagnóstico simularon temporada vacía, fallo total, calendario parcial, cuota y respuesta antigua. Vacío y fallo total omitieron la consulta de evidencia. El reintento tras cuota hizo una sola consulta adicional de resultados y conservó las filas del calendario. Una respuesta retrasada de 2023 no reemplazó la vista de 2026.
- **T07, CA-07.** `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` salieron con código 0. Vitest ejecutó 69 pruebas en 11 archivos, 14 nuevas en esta SPEC. Revisión local y prueba de vista previa del build sin errores de consola. La comprobación del origen HTTPS público sigue en SPEC-008.
