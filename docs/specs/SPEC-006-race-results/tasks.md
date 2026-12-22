# Tareas — SPEC-006

**Aprobación** El usuario autorizó el alcance el 2026-12-21, sujeto a la verificación de T01.

| ID | Objetivo | Responsable propuesto | Depende de | CA | Archivos permitidos | Estado |
|---|---|---|---|---|---|---|
| T01 | Verificar en Chromium la carrera y clasificación de Baréin 2023 (ronda 1), y la carrera y sprint de Azerbaiyán 2023 (ronda 4), mediante el adaptador existente. Registrar CORS, estado, número de filas y campos presentes o ausentes. Preparar el objetivo visual usando muestras confirmadas. | Orquestador | Aprobación | 01–03, 06, 07 | `plan.md`, `tasks.md` y referencia visual local | Done |
| T02 | Implementar carga por identidad de GP y sesión, cancelación, conservación ante fallos, reintento y cuota. | Orquestador | T01 | 04, 05 | `src/features/races/application/loadRaceResults.ts`, `src/features/races/ui/useRaceResults.ts` | Done |
| T03 | Implementar tablas, estados, opciones de sesión, formato de tiempos y puntos en ES/EN. | Orquestador o frontend | T01, T02 | 01–06 | `RaceResults.tsx`, `raceResults.css`, `resultPresentation.ts` dentro de `src/features/races/ui/`, y `src/shared/i18n/catalog.ts` | Done |
| T04 | Integrar Tiempos y Puntos en el detalle y conectar Jolpica en composición. | Orquestador | T02, T03 | 01, 04–06 | `RaceDetailPage.tsx`, `src/features/races/index.ts`, `src/app/App.tsx` | Done |
| T05 | Pruebas de filas, nulos, cero, fracciones, orden, cancelación, cambio de sesión y reintento. Ejecutar en Chromium muestras reales, estados controlados, trazas de solicitudes y revisión visual. | Orquestador o QA | T04 | 01–07 | Pruebas junto al módulo y composición, capturas y recibo local | Done |
| T06 | Ejecutar los cuatro controles, revisar el diff y registrar evidencia y límites. Actualizar el estado de SPEC-006 según resultados. | Orquestador | T05 | 01–07 | Documentos SPEC-006 y fila 006 de `docs/ROADMAP.md` | Done |

## Evidencia

T01 registra ruta, temporada, ronda, sesión, HTTP/CORS y resultado normalizado. Si una operación obligatoria no ofrece datos válidos para la muestra publicada, se investiga con un caso representativo y se informa cualquier bloqueo antes de implementar lo afectado.

T05 registra los conteos en entrada, cambio, vuelta a una sesión completa y reintento, además de capturas, dimensiones, tema, idioma y pasos de teclado. Los casos simulados de cuota, cancelación, nulos y resultados parciales se identifican como tales. T06 registra comandos, códigos de salida y límites de cobertura.

### T01 · 2026-12-21

En Chromium, una petición por ruta con HTTP 200 y CORS. El adaptador normalizó las cuatro a `available`, con 20 pilotos cada una y la identidad del GP esperada.

| GP y ruta relativa a `/ergast/f1/` | Campos registrados |
|---|---|
| Baréin `2023/1/results.json` | 20 con vueltas, estado, puntos y mejor vuelta. 17 con tiempo total y 16 con diferencia. |
| Baréin `2023/1/qualifying.json` | 20 con Q1, 14 con Q2 y 9 con Q3. Sin puntos de sesión. |
| Azerbaiyán `2023/4/results.json` | 20 con vueltas, estado, puntos y mejor vuelta. 18 con tiempo total y 17 con diferencia. |
| Azerbaiyán `2023/4/sprint.json` | 20 con vueltas, estado y puntos. 18 con tiempo total y mejor vuelta, 17 con diferencia. |

Se inspeccionó `spec006-target.png` para jerarquía, densidad y alineación usando el inicio de la clasificación de carrera de Azerbaiyán como referencia interna. Las cuatro muestras son históricas.

### T02–T04 · 2026-12-21

Se integró el selector en el detalle validado de SPEC-005. Tiempos y Puntos derivan de una misma respuesta por sesión. Las duraciones, puntos y estados se formatean en la presentación. Se conserva por visita el último resultado completo de cada sesión y se verifica la identidad antes de publicar. El módulo reutiliza el adaptador y el transporte compartidos, sin nuevas dependencias.

### T05 · 2026-12-21

- **CA-01, CA-03, CA-05.** Entrada directa real en Azerbaiyán y Baréin. Desde Azerbaiyán, vuelta a `/races?season=2023`. Antes de activar resultados se observó una consulta de horarios y cero de resultados. En Azerbaiyán, Carrera y Sprint añadieron una consulta cada una. Volver a Carrera durante esa visita añadió cero. Sergio Pérez mostró 25 puntos en carrera y 8 en sprint. Baréin ofreció Carrera y Clasificación y emitió una consulta por cada sesión. Clasificación mostró el aviso de que no otorga puntos. No hubo peticiones de prácticas, clasificación sprint ni campeonato.
- **CA-02, CA-03.** La tabla real de carrera mostró columnas separadas de tiempo total, diferencia, estado y mejor vuelta. Clasificación mostró Q1, Q2 y Q3 y los huecos publicados. Las pruebas verifican orden estable en empate, milisegundos y estados conocidos. En el escenario controlado se distinguieron código de descalificación, 0,5 puntos, 0 real y ausencia.
- **CA-04, CA-05.** En Chromium con fuente inyectada se observaron carga, sesión vacía, fila parcial y cuota. Una respuesta tardía de Carrera no sustituyó Sprint. Navegar a otro GP abortó la carga pendiente y la resolución antigua no activó resultados en el GP nuevo. Cambiar idioma, tema y zona con Sprint montada no añadió consultas. Tras un plazo sintético de 12 segundos, un reintento falló conservando las filas y otro completó la sesión. Cada reintento consultó solo Sprint.
- **CA-06.** Chromium a 1280 y 360 px con temas claro y oscuro y etiquetas ES/EN. En 360 px el contenido y el ancho desplazable de la página coincidieron. La región de tabla tuvo foco visible y se desplazó con flechas. El selector y el reintento operaron con teclado. El recibo local `spec006-visual-evidence.json` contiene capturas de escritorio, móvil, carga, parcial y recuperación.

### T06 · 2026-12-21

`pnpm typecheck`, `pnpm lint`, `pnpm test` (83 pruebas, 15 archivos) y `pnpm build` salieron con código 0 con pnpm 11.25.0 y Node 26.13.1. El verificador de evidencia visual comprobó 16 archivos y salió con código 0. La validación de navegador se limita a Chromium y las consultas reales a dos GP históricos. Los escenarios de cuota, cancelación, fallo y fracciones usaron una fuente de prueba.
