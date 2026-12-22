# SPEC-002 — Contratos de datos e integración

- **Estado** Validated
- **Dependencia** SPEC-001, Validated
- **Requisitos** RF-01 a RF-05 y requisitos no funcionales de fiabilidad, rendimiento y seguridad del SDD.

## Objetivo

Entregar contratos TypeScript y un adaptador de navegador que permitan a SPEC-004–007 consumir calendario, horarios, resultados y campeonatos desde la temporada 2023. Las vistas, la conversión a la zona elegida y los mensajes de interfaz se definen en sus propias especificaciones.

## Alcance

- Usar los endpoints compatibles con Ergast de Jolpica como fuente principal para calendario, horarios, carrera, clasificación, sprint y campeonato de pilotos y constructores.
- Evaluar OpenF1 histórico para futuras ampliaciones de cobertura de prácticas y clasificación sprint. Registrar sus resultados y límites sin añadirlo como dependencia de ejecución en esta SPEC.
- Validar respuestas externas, normalizar su contenido y distinguir resultados disponibles, vacíos, parciales, no disponibles y errores. Mantener los modelos de dominio independientes de React y HTTP.
- Usar acceso HTTPS directo, anónimo y bajo demanda. El alcance excluye credenciales, proxy, backend, base remota, datos en directo, telemetría, vistas, caché persistente, despliegue y distribución de datos en el repositorio.

## Criterios de aceptación

| ID | Requisito | Evidencia esperada |
|---|---|---|
| CA-01 | RF-01–05, viabilidad | Matriz por proveedor, operación y año con estado HTTP, CORS, acceso anónimo, cobertura, cuotas y términos. Desde un origen de desarrollo en Chromium se lee JSON para cada operación requerida a Jolpica con `fetch` normal. Se verifican al menos 2023, la última temporada disponible y un fin de semana con sprint. Si falla una operación requerida, se registra el bloqueo y se consulta antes de cambiar de fuente o arquitectura. OpenF1 queda evaluado con muestras históricas, aunque existan huecos. |
| CA-02 | RF-01, RF-02 | El calendario normalizado usa una clave estable de temporada y ronda. Incluye nombre, circuito, fecha y estado con evidencia. Una temporada admitida sin filas devuelve vacío y una temporada anterior a 2023 se rechaza antes de consultar. Una hora pasada, un calendario incompleto o la ausencia de una fila no convierten un GP en finalizado, aplazado o cancelado. |
| CA-03 | RF-02, RF-03 | Una sesión con fecha y hora válidas conserva un instante UTC. Una sesión con fecha sola conserva esa fecha sin fabricar un instante. Las pruebas cubren medianoche UTC, marcas a ambos lados de un cambio de horario estacional, valores inválidos y los campos `SprintShootout` y `SprintQualifying`. SPEC-005 validará la presentación en la zona seleccionada. |
| CA-04 | RF-02, RF-04, RF-05 | Carrera, clasificación y sprint publicados producen filas con posición. El estado, los tiempos del tipo correspondiente y los puntos del evento conservan el valor publicado cuando constan. Un cero real, un tiempo ausente, una sesión sin resultados y una fila inválida se distinguen en pruebas. Los resultados de prácticas y clasificación sprint muestran disponibilidad explícita en el contrato cuando no haya una fuente adoptada para ellos. |
| CA-05 | RF-05 | Las clasificaciones de pilotos y constructores incluyen temporada y ronda de corte cuando la fuente la informa. Conservan posición y orden publicados, incluidos empates dados por la fuente. Los puntos acumulados tienen un campo distinto de los puntos de una sesión. |
| CA-06 | Fiabilidad y rendimiento | Pruebas deterministas cubren envoltura inválida, respuesta parcial conservando filas válidas, cero filas válidas en una respuesta corrupta, paginación sin duplicados ni bucles, cancelación, timeout, red/CORS, 403, 429 y 5xx. Las consultas idénticas en curso se comparten, el aborto de un consumidor no anula a otro y un 429 pausa envíos al proveedor sin reintento automático. |
| CA-07 | Seguridad y verificación | Dependencias y bundle sin credenciales ni proxy. `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` salen con código cero. Se entregan evidencias de CA-01–06, fuente y licencia de los datos, limitaciones y contratos que usarán SPEC-004–007. |

## Decisiones aprobadas

1. **Fuente principal y publicación.** Jolpica se consulta de forma directa y se usa con atribución, bajo CC BY-NC-SA 4.0 para los datos y MIT para el código. Antes de publicar queda por confirmar cómo aplica su política de identificación a la SPA pública y verificar el acceso desde su origen HTTPS.
2. **Papel de OpenF1.** Se evaluó el acceso histórico. Incorporarlo para el producto requiere acordar cobertura, emparejamiento de eventos y alcance de uso público con el proveedor cuando corresponda.
3. **Cobertura de resultados y estados.** Carrera, clasificación y sprint son los resultados base. Prácticas y clasificación sprint se declaran no disponibles cuando falte una fuente adoptada. El GP tiene estado desconocido cuando falte evidencia. Los estados en curso, aplazado y cancelado requieren señales explícitas de una fuente admitida.
4. **Respuesta ante bloqueo.** Una operación obligatoria sin acceso directo detiene la integración dependiente y vuelve a revisión. Entre las posibles alternativas están una fuente verificada o datos estáticos con licencia y actualización acordadas. Cualquier proxy requeriría aprobación y un cambio de arquitectura.

## Aprobación y verificación

El usuario aprobó las cuatro decisiones el 2026-12-20 y autorizó implementar únicamente SPEC-002 si T01 confirmaba el acceso directo. Los siete criterios se verificaron el mismo día. Las comprobaciones de proveedores constan en el [plan](plan.md) y las evidencias por criterio en [tareas](tasks.md).
