# Plan técnico — SPEC-002

**Estado** Approved (2026-12-20). La implementación depende de la verificación de acceso directo de T01.

## Viabilidad preliminar

Comprobaciones de lectura realizadas el 2026-12-20. Se resumieron estados, cabeceras, estructura y recuentos. Las consultas de diagnóstico se hicieron sin credenciales.

| Proveedor | Acceso y cobertura observados | Cuota anónima y condiciones publicadas |
|---|---|---|
| Jolpica | Chromium desde `http://127.0.0.1:5181` pudo leer por CORS `2023/races.json?limit=1` con HTTP 200 y el User-Agent normal del navegador. En Node, siete consultas genéricas devolvieron 403 sin cabecera CORS. Al identificar la aplicación según la documentación, las siete devolvieron 200 y `Access-Control-Allow-Origin: *`. Se observaron 22 GP en 2023 y 23 en 2026, una carrera, una clasificación y un sprint de 2023 con 20 filas cada uno, y clasificaciones de pilotos y constructores de 2026 con 25 y 11 filas. Se observaron `SprintShootout` en 2023 y `SprintQualifying` en 2026. | 4 peticiones por segundo y 500 por hora. El proveedor documenta un User-Agent que identifique a la aplicación. Chromium puede descartar el encabezado personalizado de `fetch`, así que el adaptador se valida con el comportamiento normal del navegador. Los datos se publican bajo CC BY-NC-SA 4.0 para uso no comercial. [Documentación](https://github.com/jolpica/jolpica-f1/blob/main/docs/README.md) · [Cuotas](https://github.com/jolpica/jolpica-f1/blob/main/docs/rate_limits.md) · [Términos](https://github.com/jolpica/jolpica-f1/blob/main/TERMS.md) · [MDN](https://developer.mozilla.org/en-US/docs/Glossary/Forbidden_request_header) |
| OpenF1 | Chromium obtuvo 20 filas de `session_result?session_key=9140` por CORS con HTTP 200. En Node, `meetings`, `sessions` y `session_result` devolvieron 200 y `Access-Control-Allow-Origin: *` en las muestras. El GP de Bélgica 2023 (`meeting_key=1216`) devolvió cinco sesiones, incluida clasificación sprint. La consulta de sesiones de Baréin por país y año también incluyó días de pruebas. Hay endpoints de campeonato marcados beta. Estas muestras acreditan acceso y algunos tipos de datos. | Histórico desde 2023 sin autenticación, 3 peticiones por segundo y 30 por minuto. El proveedor describe el plan comunitario como histórico de uso personal y contempla la participación no comercial de aficionados. La franja que considera en directo abarca 30 minutos antes y después de la sesión. El acceso a esa franja requiere autenticación de pago. [Endpoints](https://openf1.org/docs/) · [Acceso y usos](https://openf1.org/#faq) |

La prueba inicial de Chromium abarcó un endpoint de cada proveedor, con lectura real del JSON desde otro origen y sin errores en consola. La matriz T01 amplía esa muestra. Las respuestas 200 de Node no expusieron cabeceras adicionales por CORS. La exposición real de `Retry-After` en un 429 queda sin comprobar. Las pruebas automatizadas simulan los fallos. La verificación en vivo usa consultas secuenciales y acotadas.

## Verificación T01 tras la aprobación

Chromium leyó JSON con HTTP 200 y tipo de respuesta `cors` en los 16 GET de la matriz, desde `http://127.0.0.1:5181`, con `credentials: 'omit'` y el User-Agent normal del navegador. La consola quedó sin errores.

| Ruta relativa a `/ergast/f1/` | Muestra 2023 | Muestra 2026 |
|---|---|---|
| `{season}/races.json?limit=100` | 22 GP | 23 GP |
| `{season}/{round}/races.json` | Ronda 1 normal y 4 sprint | Ronda 1 normal y 2 sprint |
| `{season}/{round}/results.json?limit=5&offset=5` | 5 de 20 filas | 5 de 22 filas |
| `{season}/{round}/qualifying.json` | 20 filas | 19 filas |
| `{season}/{round}/sprint.json` | 20 filas | 22 filas |
| `{season}/driverstandings.json?limit=5&offset=5` | 5 de 22, corte ronda 22 | 5 de 25, corte ronda 23 |
| `{season}/constructorstandings.json` | 10, corte ronda 22 | 11, corte ronda 23 |

T01 acredita el acceso directo para desarrollo; las condiciones de identificación y la prueba desde el origen definitivo siguen en el alcance previo a publicación.

El pie del sitio de OpenF1 indica CC BY-NC-SA 4.0 y describe los datos agregados como destinados al análisis no comercial y a aficionados. Para una adopción posterior, confirmar con el proveedor el encaje del uso concreto y la atribución. [Licencia y alcance publicados](https://openf1.org/)

## Endpoints y contratos

Base Jolpica `https://api.jolpi.ca/ergast/f1/`. Usar año explícito y rutas documentadas. Las páginas se procesan según `MRData.limit`, `offset` y `total` validados. En resultados y campeonatos, el total corresponde a filas internas y no se cuenta por GP o por bloque de clasificación. Comprobar el avance y la pertenencia de cada fila a la temporada y ronda solicitadas. [Índice de endpoints](https://github.com/jolpica/jolpica-f1/blob/main/docs/README.md) · [Campos del calendario](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/races.md)

| Operación | Ruta relativa | Contrato de dominio |
|---|---|---|
| Calendario y sesiones | `{season}/races.json` y `{season}/{round}/races.json` | GP identificado por temporada y ronda, nombre y circuito. Una sesión se identifica por GP y tipo. Carrera, FP1–FP3, clasificación, sprint y clasificación sprint. Se conserva la fecha de calendario y, si está disponible, el inicio UTC. `SprintShootout` y `SprintQualifying` corresponden al mismo tipo de dominio. |
| Resultados | `{season}/{round}/results.json`, `qualifying.json` y `sprint.json` bajo la misma ronda | Clasificación por sesión con identidad de piloto y escudería cuando consten, posición y estado publicados, tiempo total o diferencia según el campo y parciales Q1–Q3 donde existan. Conservar duración, diferencia, vueltas y estado en sus propios campos. Puntos de carrera o sprint en `eventPoints`, con valor ausente si no consta. |
| Campeonatos | `{season}/driverstandings.json`, `{season}/constructorstandings.json` | Clasificación publicada hasta la ronda informada, con identidad, posición y `championshipPoints`. Las reglas de desempate quedan en el orden publicado. |
| Evidencia histórica OpenF1 | `/v1/meetings`, `/v1/sessions`, `/v1/session_result` desde `https://api.openf1.org` | En diagnóstico, filtrar reuniones y sesiones por identidad explícita y año. `meeting_key` y `session_key` pertenecen a OpenF1. Si se adopta en otra SPEC, verificar por temporada, circuito y fecha, excluir pruebas, y dejar sin unir las coincidencias ambiguas. |

- Los modelos viven en `shared/domain`. Los DTO nacen como `unknown` y se validan dentro de `shared/api`. La API devuelve resultados discriminados disponibles, vacíos, parciales, no disponibles o con error. Una envoltura inválida o una lista corrupta sin filas válidas produce error de datos. Una ausencia válida en una sesión planificada se distingue de una cobertura no admitida. La cancelación se distingue de fallo de red y se respeta antes de publicar resultados al consumidor.
- Un GP con una fecha y hora futuras válidas se puede marcar programado. Solo evidencia de resultados publicados de carrera permite marcarlo finalizado. Si falta evidencia, el estado es desconocido. Los estados aplazado, cancelado y en curso requieren señales explícitas de la fuente. El calendario usa una consulta paginable por temporada y reutiliza evidencia ya disponible, evitando una consulta de resultados por GP.
- El transporte usa `fetch`, `credentials: 'omit'` y `AbortSignal`, con timeout finito y sin dependencias nuevas. Comparte consultas activas por ruta y filtros normalizados. El transporte limita envíos conforme a la cuota publicada dentro de la instancia local. Frente a 429 respeta `Retry-After` si es legible, sea en segundos o fecha HTTP. Como valor propuesto para una cabecera ausente o inválida, aplica una pausa local de 60 segundos. El usuario puede reintentar después. Un fallo que el navegador no deja inspeccionar se clasifica como red/acceso, sin atribuirle un código HTTP.
- La prueba de horarios verifica normalización y ausencia de horas inventadas. El formateo y los casos de cambio de día en zona local se consumen en SPEC-005. La UI de resultados y clasificación se integra en SPEC-006 y SPEC-007 con las disponibilidades probadas.

Los puntos de entrada son `getCalendar(season)`, `getGrandPrix(season, round)`, `getSessionResults(season, round, kind)` y `getChampionship(season, kind)`. Todos aceptan opciones con `signal`. Calendario y detalle aceptan también un conjunto `completedRaces` de identificadores de GP con resultados de carrera publicados. Si se agota la cuota local, el transporte devuelve el instante desde el cual se puede reintentar. SPEC-002 no añade consumidores de estos puntos de entrada a la pantalla inicial.

## Ejecución y revisión

T01 confirma los accesos en Chromium con solicitudes simples y registra respuestas y limitaciones. Si alguna ruta obligatoria requiere cambios de autorización, arquitectura o alcance, detener las tareas dependientes y presentar alternativas. T02 registra la decisión aprobada de provisión y alcance en un ADR. Los modelos, el transporte y los adaptadores tienen rutas asignadas en [tareas](tasks.md). Los adaptadores se integran después de fijar el contrato y el transporte. La verificación final usa muestras sintéticas en Vitest, sin datos externos copiados al repositorio, y comandos locales de SPEC-001. Las consultas reales forman parte de una comprobación manual separada de la suite.

El orquestador mantiene la propiedad del contrato y el ADR. El especialista de datos es candidato para T03–T05 si se justifica delegar tras aprobar. QA puede revisar T06 tras la implementación y el orquestador integra T07. SPEC-003 puede planificarse en paralelo con su propio alcance. Coordinar cualquier archivo compartido antes de editarlo.
