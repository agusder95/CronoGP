# Tareas — SPEC-007

**Aprobación** El usuario autorizó el alcance el 2026-12-21, sujeto a la verificación de T01.

| ID | Objetivo | Responsable propuesto | Depende de | CA | Archivos permitidos | Estado |
|---|---|---|---|---|---|---|
| T01 | Verificar en Chromium pilotos y constructores de 2023 y del año UTC vigente, mediante el adaptador. Registrar rutas, HTTP/CORS, filas, corte y ejemplos de puntos. Preparar la referencia visual con datos confirmados. | Orquestador | Aprobación | 02, 03, 06, 07 | `plan.md`, `tasks.md` y referencia visual local | Done |
| T02 | Implementar operación y flujo de carga por combinación, cancelación, conservación de datos y reintento. | Orquestador | T01 | 04, 05 | `src/features/championship/application/loadChampionship.ts`, `src/features/championship/ui/useChampionship.ts` | Done |
| T03 | Implementar controles, tabla, corte, mensajes y marcas locales. | Orquestador o frontend | T01, T02 | 02–06 | `src/features/championship/ui/ChampionshipPage.tsx`, `championship.css` en ese directorio, `src/shared/i18n/catalog.ts`, `src/shared/ui/TeamBadge.tsx` | Done |
| T04 | Resolver filtros e historial, componer la pantalla y conectar el adaptador y las preferencias. | Orquestador | T02, T03 | 01, 04–06 | `src/app/App.tsx`, `src/app/championshipSearch.ts`, `src/features/championship/index.ts` | Done |
| T05 | Verificar datos, filtros, corte, orden, marcas, cuota, error, cancelación y conteos. Comprobar teclado, temas e idioma a 360 y 1280 px en Chromium. | Orquestador o QA | T04 | 01–07 | Pruebas junto a composición, Campeonato o TeamBadge, y evidencia local | Done |
| T06 | Ejecutar controles, revisar diff y actualizar el estado y la evidencia. | Orquestador | T05 | 01–07 | Documentos SPEC-007 y fila 007 de `docs/ROADMAP.md` | Done |

## Evidencia

T01 registra las cuatro consultas con el adaptador, incluida la ronda de corte si viene publicada. Un vacío del año vigente se considera válido si corresponde a ausencia de publicación corroborada. La temporada histórica debe devolver datos en ambas categorías. Si alguna clasificación publicada no se puede normalizar, documentar el hallazgo y resolver el bloqueo antes de implementar lo afectado.

T05 distingue consultas reales y escenarios controlados. Registrar filtros efectivos, corte y estado, peticiones por etapa, viewport, tema, foco y capturas. T06 registra códigos de salida y límites de cobertura.

### T01 · 2026-12-21

El adaptador existente devolvió `available` en las cuatro consultas de Chromium, con una respuesta HTTP 200 y CORS por ruta. Los cortes y líderes de la tabla reflejan la respuesta observada.

| Ruta relativa a `/ergast/f1/` | Filas | Ronda | Primera fila |
|---|---:|---:|---|
| `2023/driverstandings.json` | 22 | 22 | Max Verstappen · 575 |
| `2023/constructorstandings.json` | 10 | 22 | Red Bull · 860 |
| `2026/driverstandings.json` | 25 | 23 | Andrea Kimi Antonelli · 442 |
| `2026/constructorstandings.json` | 11 | 23 | Mercedes · 736 |

No se observaron códigos de posición especiales en las cuatro muestras. Se inspeccionó `spec007-target.png` con Constructores 2023 como referencia de jerarquía, controles y tabla. Cuota, vacío, cortes 0 y ausente y recuperación requieren escenarios controlados.

### T02–T04 · 2026-12-21

Campeonato quedó conectado al adaptador desde composición. La URL contiene los filtros y se normalizan los inválidos. La pantalla consulta y conserva filas por temporada y categoría, muestra el corte de la respuesta y usa las marcas locales junto al nombre publicado. Se reutilizaron los contratos de Jolpica, el selector de temporada y las preferencias existentes.

### T05 · 2026-12-21

- **CA-01, CA-05.** En Chromium, el acceso desde el shell abrió Pilotos 2026. Se comprobó enlace directo a Constructores 2023, recarga, selección de las cuatro combinaciones, Atrás y Adelante. Cambiar la categoría conservó el año. Cada combinación nueva de una página generó una consulta, con cero consultas adicionales al volver a combinaciones cargadas. La URL con temporada duplicada y categoría inválida se redujo a `/championship?via=audit` y generó solo la consulta de Pilotos 2026. La actualización añadió una consulta de esa misma selección.
- **CA-02, CA-03.** Las cuatro muestras mostraron los cortes y primeras filas de T01. En un escenario controlado, Constructores 2023 y Pilotos 2023 mostraron cortes distintos (7 y 5); otra selección mostró explícitamente ronda 0 y otra confirmó el estado vacío. Se verificó corte desconocido con filas válidas, posición repetida en orden de origen, código E con descripción localizada, 6,5 puntos y 0 real.
- **CA-04, CA-05.** La traza controlada mostró carga de Pilotos, aborto al pasar a Constructores y descarte de la primera devolución tardía. Constructores conservó datos parciales y corte durante el fallo del primer reintento. El control respetó una espera de cuota de 12 segundos, y el segundo intento restauró un resultado completo. Cambiar idioma, zona y tema con la vista montada no añadió consultas.
- **CA-06.** Chromium a 1280 y 360 px, ES/EN y claro/oscuro. Tras corregir el ancho de las columnas, se comprobó que la posición 10 queda en una línea y los encabezados no parten palabras. El viewport interno de 360 px tuvo el mismo ancho de contenido y de desplazamiento. Tab, Enter y el selector nativo permitieron operar los controles con foco visible. Se vieron marcas conocidas y neutras con los nombres de origen. El recibo `spec007-visual-evidence.json` contiene capturas de escritorio, móvil, carga, parcial y recuperación.

### T06 · 2026-12-21

`pnpm typecheck`, `pnpm lint`, `pnpm test` (89 pruebas, 17 archivos) y `pnpm build` salieron con código 0 con pnpm 11.25.0 y Node 26.13.1. El verificador de evidencia visual comprobó 17 archivos con código 0. Se probaron dos temporadas reales en Chromium y una fuente inyectada para cuota, fallo, cortes especiales, empate de posición y fracciones. No se amplió el alcance a publicación ni a caché persistente.
