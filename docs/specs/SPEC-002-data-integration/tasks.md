# Tareas — SPEC-002

**Aprobación** El usuario autorizó el alcance el 2026-12-20.

| ID | Objetivo | Responsable propuesto | Depende de | CA | Archivos asignados | Estado |
|---|---|---|---|---|---|---|
| T01 | Repetir el diagnóstico desde navegador para todas las rutas requeridas. Registrar HTTP, lectura CORS, cobertura, requisitos de identificación y estado de los términos. Comunicar bloqueos. | Orquestador | Aprobación | 01 | `plan.md` y evidencia T01 en este archivo | Done |
| T02 | Fijar contratos, tipos por sesión y evidencias válidas para estados. Registrar la elección aprobada de proveedores y condiciones de uso. | Orquestador | T01 viable | 02–05, 07 | `src/shared/domain/f1.ts`, `docs/architecture/adr/0001-proveedores-de-datos.md` | Done |
| T03 | Implementar transporte anónimo, cancelación, timeout, deduplicación, manejo de cuota y errores. | Orquestador | T02 | 06, 07 | `src/shared/api/http.ts` | Done |
| T04 | Integrar calendario y horarios, validar identidad, normalizar UTC y reconocer variantes de sprint. | Orquestador | T02, T03 | 02, 03, 06 | `src/shared/api/jolpica/calendar.ts`, `decode.ts`, `pagination.ts` | Done |
| T05 | Integrar resultados y campeonatos, validar filas y conservar puntos, tiempos y posición. | Orquestador | T02, T03, T04 | 04–06 | `src/shared/api/jolpica/results.ts`, `src/shared/api/jolpica/standings.ts` | Done |
| T06 | Comprobar contratos con respuestas sintéticas, incluyendo paginación de filas internas, ceros, empates, datos parciales, variantes de sesión, fallos y cancelación de consumidores concurrentes. | Orquestador | T04, T05 | 02–07 | `src/shared/api/http.test.ts`, `src/shared/api/jolpica/*.test.ts` | Done |
| T07 | Ejecutar los cuatro controles locales, revisar el diff, verificar ausencia de credenciales y cerrar evidencia y limitaciones. | Orquestador | T01, T06 | 01–07 | `spec.md`, `tasks.md`, fila 002 de `docs/ROADMAP.md` | Done |

## Evidencia

Las consultas del Draft son evidencia exploratoria, detallada en [plan.md](plan.md). Registrar por tarea fecha, archivos, comandos, códigos de salida, resultado por CA y limitaciones. T01 debe probar al menos el calendario 2023 y de la última temporada disponible, un GP normal, un GP con sprint, resultados de carrera, clasificación y sprint y ambos campeonatos. La verificación de origen HTTPS se retoma antes de publicar en SPEC-008.

- **T01, 2026-12-20, CA-01.** Los 16 GET de la matriz en [plan.md](plan.md) devolvieron 200 y JSON legible mediante CORS en Chromium, con temporadas 2023 y 2026. El User-Agent del navegador y el acceso sin credenciales funcionaron en la muestra. Queda pendiente el origen HTTPS público.
- **T02, 2026-12-20, CA-02–05 y CA-07.** Contratos de dominio TypeScript independientes de React y HTTP. Decisión registrada en [ADR 0001](../../architecture/adr/0001-proveedores-de-datos.md).
- **T03, 2026-12-20, CA-06 y CA-07.** Transporte anónimo con deduplicación y cancelación separada por consumidor, ventanas locales de cuota, pausa por 429 y timeout. La cabecera `Retry-After` se verificó con respuestas sintéticas.
- **T04 y T05, 2026-12-20, CA-02–06.** Los adaptadores reales ejecutados en Chromium devolvieron `available` en las 16 consultas de 2023 y 2026, sin errores de consola. Se verificaron 22 y 23 GP, un fin de semana normal y uno con sprint por año, resultados de carrera, clasificación y sprint, y ambos campeonatos con su ronda de corte. La pantalla inicial queda como punto de entrada de SPEC-001. La prueba en vivo importó los adaptadores desde una página local temporal.
- **T06 y T07, 2026-12-20, CA-01–07.** `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` devolvieron código 0. Vitest ejecutó 26 pruebas en 4 archivos, incluidas 25 de SPEC-002. El build generó `dist/index.html`. La revisión del transporte, adaptador y manifiesto confirmó acceso anónimo directo, sin proxy ni dependencias nuevas. El siguiente alcance del roadmap se prepara en su propia SPEC.
