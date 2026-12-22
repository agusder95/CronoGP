# SPEC-007 — Campeonato de pilotos y constructores

- **Estado** Validated
- **Dependencias** SPEC-002, SPEC-003 y SPEC-006, todas Validated
- **Requisitos** RF-05 para clasificación acumulada, RF-07 para navegación y RF-09 para distintivos locales. Accesibilidad, internacionalización y fiabilidad del SDD.

## Objetivo y alcance

Consultar en Campeonato la clasificación acumulada de pilotos o constructores para una temporada, con el último corte que publica Jolpica para la categoría elegida. Mantener la temporada y categoría al compartir un enlace, recargar o usar la navegación del navegador.

Cada tabla muestra posición, nombre y puntos acumulados. Los constructores conocidos usan el distintivo local de CronoGP junto al nombre publicado. Los constructores sin distintivo tienen una marca neutra y conservan su nombre. Quedan fuera el filtro por ronda, las gráficas, los perfiles, las victorias, la escudería por piloto, el cálculo propio de puntos y desempates, el refresco automático, OpenF1 y la caché persistente.

## Criterios de aceptación

| ID | Criterio | Evidencia esperada |
|---|---|---|
| CA-01 | `/championship` abre Pilotos del año UTC vigente. Se puede elegir una temporada desde 2023 y cambiar entre Pilotos y Constructores conservando el año. `/championship?season=2023&kind=constructors` restaura ambos filtros al entrar o recargar. Atrás y Adelante recuperan la selección previa. Los filtros inválidos o duplicados se corrigen con `replace` y solo se consulta la selección resuelta. | Navegación desde el shell, enlace directo, recarga, historial y pruebas de parámetros. |
| CA-02 | La tabla identifica categoría, temporada y corte de su propia respuesta. Con `throughRound > 0` muestra «Hasta la ronda N». Con 0 muestra «Corte publicado: ronda 0». Con `null` muestra «Ronda de corte no informada». La ausencia de filas se distingue del corte desconocido. | Ambas categorías en dos temporadas y pruebas con corte distinto entre categorías, 0, null y vacío. |
| CA-03 | Se muestran todas las filas válidas por posición publicada y el orden de origen se conserva cuando la posición coincide. Los códigos publicados se mantienen junto a una descripción localizada cuando se conoce su significado. Los puntos acumulados preservan cero y fracciones. Los nombres y los puntos se toman de la clasificación de Jolpica. | Clasificaciones reales y casos de empate en puntos, posición repetida, códigos y fracciones. |
| CA-04 | Carga, vacío, parcial y error son distinguibles. Los datos parciales se muestran con aviso. Si falla una actualización, solo se conservan filas y corte de la misma temporada y categoría, con aviso. El reintento respeta `retryAt`. Cambiar selección aborta o descarta la respuesta anterior. | Respuesta fuera de orden, error tras datos válidos, cuota y recuperación con una fuente controlada. |
| CA-05 | Una selección nueva de una página genera una sola consulta de clasificación. Las páginas adicionales se piden solo si el adaptador las necesita. Volver a una respuesta completa durante la visita y cambiar preferencias con la vista montada genera cero consultas adicionales. Actualizar consulta solo la categoría y temporada activas. | Conteos en Chromium y contraste con las solicitudes observadas. |
| CA-06 | Temporada, categoría, corte, filas y estados se leen a 360 y 1280 px, en ES/EN y claro/oscuro. El selector, los enlaces y el reintento se manejan por teclado y la región de estado conserva un destino de foco estable. La tabla tiene título y encabezados. El nombre del constructor queda visible con marca local o neutra, independiente del color. Sin desplazamiento horizontal de página. | Capturas y verificación de teclado, etiquetas y distintivos conocidos y desconocidos. |
| CA-07 | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. Se registran consultas reales, casos controlados, capturas y límites de cobertura. | Evidencia en `tasks.md` y recibo visual local. |

## Decisiones aprobadas

1. **Ruta y controles.** Mantener `/championship` con `season` y `kind` en la URL. Abrir Pilotos del año UTC vigente por defecto. Reusar el intervalo de Carreras, selector nativo de temporada y enlaces Pilotos/Constructores. Los cambios explícitos de filtro agregan una entrada de historial.
2. **Fuente y corte.** Reusar Jolpica para ambas clasificaciones y mostrar el corte publicado de cada una. Conservar el 0 como corte explícito y etiquetar la ronda ausente. Excluir el selector por ronda y las inferencias de temporada finalizada.
3. **Tabla y orden.** Mostrar posición, nombre y puntos acumulados. Preservar el orden del proveedor al empatar posición y mantener sus códigos. En Constructores, usar marcas locales para IDs conocidos y una marca neutra con el nombre publicado para los demás.
4. **Carga y actualización.** Consultar solo temporada y categoría activas. Reusar respuestas completas en memoria durante la visita y ofrecer actualización o reintento manual. Mantener filas válidas de esa selección ante fallos y respetar la cuota del transporte.

## Aprobación

El usuario aprobó las cuatro decisiones el 2026-12-21 y autorizó implementar exclusivamente SPEC-007 si T01 confirma las cuatro consultas en Chromium. Ver [plan](plan.md) y [tareas](tasks.md).

Validada el 2026-12-21. Se comprobaron las cuatro clasificaciones reales, los filtros en la URL y la recuperación con escenarios controlados. Pasaron los cuatro controles locales. La caché persistente y publicación corresponden a SPEC-008.
