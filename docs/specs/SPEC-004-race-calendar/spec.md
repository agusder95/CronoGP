# SPEC-004 — Calendario y estados de GP

- **Estado** Validated
- **Dependencias** SPEC-002 y SPEC-003, ambas Validated
- **Requisitos** RF-01 y enlace de entrada a RF-02. Accesibilidad, diseño mobile first, internacionalización y fiabilidad del SDD.

## Objetivo

Consultar el calendario de Fórmula 1 por temporada en Carreras y abrir el detalle de cada GP. Mostrar el estado que pueda sostenerse con los datos disponibles, con explicaciones claras cuando falten calendario o evidencia de resultados.

## Alcance

- Selector de temporadas desde 2023 hasta el año actual en UTC, con la selección representada en la URL.
- Lista cronológica de GP reales de Jolpica con fecha publicada, nombre, circuito, etiqueta de estado y enlace al detalle existente. Los nombres propios se conservan y la fecha se formatea según el idioma de CronoGP.
- Consultar, por temporada, resultados publicados suficientes para acreditar que se corrió un GP. La evidencia se usa para resolver estados y no se muestra como clasificación.
- Carga, vacío, disponibilidad parcial, error y reintento manual. Compatibilidad con las paletas, el idioma y la navegación de SPEC-003.

## Fuera de alcance

Horarios de sesiones y conversión a la zona elegida, contenido real del detalle, clasificaciones deportivas, filtros por circuito o estado, datos en directo, temporadas futuras, OpenF1 como fuente de ejecución, caché persistente, PWA y despliegue.

## Criterios de aceptación

| ID | Requisito | Evidencia esperada |
|---|---|---|
| CA-01 | RF-01, temporada | `/races` carga el año UTC vigente y el selector ofrece de 2023 a ese año. Una selección válida queda en `?season=YYYY` y se recupera al recargar o usar atrás/adelante. Para valores inválidos o fuera del intervalo se usa el año vigente y se corrige el parámetro sin consultar el año inválido. Se comprueba el cambio de año con un reloj controlado. |
| CA-02 | RF-01, calendario | Cada GP válido se muestra una vez, ordenado por fecha y, si coincide la fecha, por ronda. Cada fila muestra fecha, nombre, circuito y estado, en una lista usable a 360 px y en escritorio. ES/EN localiza fechas, etiquetas y mensajes. Cambiar de zona en Ajustes conserva el día publicado de cada GP. Dos GP en el mismo circuito permanecen diferenciados por temporada y ronda. |
| CA-03 | RF-01, estados | «Finalizado» exige un resultado de carrera publicado que corresponda al GP. «Programado» exige un inicio de carrera en el futuro con fecha y hora válidas. En cada evaluación, si ya llegó la hora programada, falta evidencia o las señales son incompatibles, se muestra «Sin confirmar» cuando no hay un resultado válido que confirme el final. En curso, Aplazado y Cancelado requieren una señal explícita de una fuente aprobada. Se prueban resultado válido, fecha sola, hora vencida, resultado de otra temporada/ronda/circuito y contradicción con un inicio futuro. |
| CA-04 | RF-01, disponibilidad | Carga, temporada vacía, error de calendario y datos parciales tienen mensajes y controles diferenciados. Si faltan resultados o su consulta falla, el calendario válido sigue visible con los estados sustentados y un aviso de cobertura cuando corresponda. Si un resultado parcial confirma algunos GP, se conservan esas confirmaciones. Un reintento respeta el plazo de cuota y conserva la temporada seleccionada. |
| CA-05 | RF-01, eficiencia | Con una página por recurso, cargar una temporada necesita a lo sumo dos solicitudes, una de calendario y una de evidencia de resultados. Si el calendario está vacío o falla por completo, termina tras la primera. Los cambios rápidos de temporada cancelan o ignoran respuestas obsoletas y un error 429 no inicia reintentos automáticos. Se mide el número de solicitudes y se revisa el flujo en Chromium. |
| CA-06 | Entrada a RF-02, accesibilidad | El nombre del GP es un enlace operable por teclado a `/races/:season/:round`. Abrirlo muestra el detalle provisional de SPEC-003 y volver conserva la temporada anterior. Los estados se identifican mediante texto, además de cualquier color. El selector tiene etiqueta y el cambio de resultados, la carga y los errores se anuncian sin mover el foco del selector. |
| CA-07 | Calidad | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. Se registra la verificación de ambas consultas en Chromium, la matriz de estados, fechas, errores y concurrencia en pruebas, y la inspección de las vistas en móvil y escritorio. |

## Decisiones aprobadas

1. **Temporadas.** Mostrar de 2023 al año actual UTC, abrir ese año por defecto y conservar la elección en `?season=YYYY`. Si la temporada vigente aún viene vacía, mostrar ese estado y permitir cambiar a una anterior.
2. **Evidencia de finalización.** Usar el resultado ganador publicado por Jolpica como evidencia acotada por temporada. Validar calendario y resultados en Chromium antes de habilitar la integración. Cuando falte evidencia, usar «Sin confirmar» y reservar En curso, Aplazado y Cancelado para señales explícitas. Si falla la verificación inicial de resultados, pausar el trabajo dependiente y presentar la limitación.
3. **Presentación del calendario.** Lista cronológica con fecha de calendario localizada que conserva el día publicado. Cada nombre enlaza al detalle provisional. Horas locales y contenido del detalle corresponden a SPEC-005.
4. **Carga y fallos.** Consultar bajo demanda, con cancelación al cambiar temporada, sin sondeo ni peticiones por GP. Mantener disponibles las filas válidas ante fallos parciales y permitir reintentar manualmente respetando las cuotas existentes.

## Aprobación y verificación

El usuario aprobó las cuatro decisiones el 2026-12-20 y autorizó implementar únicamente SPEC-004 tras verificar ambas rutas en Chromium. Los siete criterios se verificaron el mismo día. El [plan](plan.md) documenta los contratos y las [tareas](tasks.md) registran la evidencia.
