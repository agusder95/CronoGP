# Plan técnico — SPEC-004

- **Estado** Implementado conforme al plan aprobado el 2026-12-20
- **Riesgo** Medio por la combinación de dos conjuntos externos, la semántica de estados y las respuestas obsoletas durante cambios de temporada.

## Fuentes y verificación de acceso

- Reutilizar `getCalendar(season, { signal })` de SPEC-002, con el transporte, la paginación y la validación existentes. El calendario conserva el día publicado de cada GP y expone el instante de inicio de carrera cuando se conoce.
- Proponer una operación de evidencia con `https://api.jolpi.ca/ergast/f1/{season}/results/1.json?limit=100`, que solicita el primer puesto de cada carrera. Validar la temporada, la ronda positiva, la identidad de circuito y la presencia de una fila de resultados de carrera con posición 1 antes de acreditar una finalización. Reutilizar la cuota, la deduplicación, la cancelación y los controles de paginación del cliente aprobado. Mantener los DTO de Jolpica en el adaptador. [Resultados de Jolpica](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/results.md) · [Cuotas](https://github.com/jolpica/jolpica-f1/blob/main/docs/rate_limits.md)
- El 2026-12-20, dos GET exploratorios desde Node con identificación de CronoGP, sin credenciales y con un encabezado `Origin` local, devolvieron HTTP 200, JSON y `Access-Control-Allow-Origin: *`. Se observaron 22 GP en 2023 y 23 en 2026. Cada GP trajo exactamente una fila de posición 1 y la temporada solicitada. T01 amplió la prueba para verificar el acceso directo desde Chromium. El origen HTTPS de publicación queda sujeto a la comprobación de SPEC-008.

### Resultado de T01

El 2026-12-20 Chromium leyó ambas rutas desde `http://127.0.0.1:5185` con `fetch` y `credentials: 'omit'`. Los seis GET devolvieron HTTP 200, JSON y respuesta de tipo `cors`. Las páginas completas reprodujeron los 22 y 23 GP, respectivamente, con temporada, ronda e identificador de circuito válidos y un resultado de posición 1 por GP. La página con `limit=3&offset=3` devolvió las rondas 4–6 y el total de su temporada en ambos años. No se registraron errores de consola.

## Regla de estado

| Evidencia | Estado visible |
|---|---|
| Primer puesto de la carrera publicado para la misma temporada, ronda y circuito, sin un inicio de carrera futuro que lo contradiga | Finalizado |
| Inicio de carrera válido en el futuro y sin evidencia de resultado incompatible | Programado |
| Inicio pasado o igual al reloj, fecha sin hora, consulta de resultados ausente o fallida para un GP sin señal programada válida, o evidencia contradictoria | Sin confirmar |
| Señal explícita y válida de una fuente aprobada | En curso, Aplazado o Cancelado, cuando esté disponible |

El adaptador actual no aporta las tres últimas señales explícitas. Una fila ausente del calendario no se convierte en un GP cancelado ni aplazado. Un resultado de clasificación, sprint o campeonato queda fuera de la evidencia de finalización. El reloj solo compara el instante programado con el presente. La evaluación se actualiza al recibir datos y al volver a la vista o al recuperar el foco, sin sondeo. El estado de una fila con evidencia válida se mantiene distinguible de la advertencia global por un conjunto de resultados parcial.

## Organización y contratos

| Ubicación | Responsabilidad |
|---|---|
| `src/app/App.tsx` | Componer la ruta Carreras, inyectar idioma, traductor y operaciones del calendario. Exponer el parámetro de temporada mediante el router. Mantener el contrato aprobado de rutas. |
| `src/features/races/domain/calendar.ts` | Validación de temporada, orden cronológico y decisión de estado con entradas tipadas y reloj explícito. Identidad de GP por `RaceId` de SPEC-002 y comprobación de circuito para cotejar evidencia. |
| `src/features/races/application/loadCalendar.ts` | Coordinar el calendario y la evidencia mediante un contrato de consulta, mapear disponibilidad y conservar los GP válidos y las confirmaciones válidas. |
| `src/features/races/ui/` e `index.ts` | Selector, lista y estados; ciclo de solicitud ligado a temporada y reintento, cancelación y descarte de respuestas obsoletas. La entrada pública recibe las operaciones por composición y deja el detalle existente como destino. |
| `src/shared/api/jolpica/raceCompletion.ts`, apoyo puntual en `pagination.ts` si es necesario | Adaptador de evidencia por temporada. Reusar la paginación y el transporte de Jolpica. Exponer únicamente identidad de GP y circuito como evidencia, con las variantes existentes de `DataResult`. Fijar el contrato interno en T01 antes de implementar. |
| `src/shared/i18n/catalog.ts` | Extensión simétrica del catálogo ES/EN. Usar `Intl.DateTimeFormat` para el día del calendario con referencia UTC y `<time dateTime="YYYY-MM-DD">` en la UI. Preservar el día de calendario del proveedor incluso al cambiar la zona elegida para las sesiones. [Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat) |

La composición pertenece a `app`, la funcionalidad a `features/races` y el acceso externo a `shared/api`. El módulo Carreras recibe las preferencias efectivas desde la composición y no importa Ajustes. El dominio compartido de SPEC-002 conserva sus modelos y operaciones públicas. No se requieren dependencias nuevas.

## Carga, límites y verificación

- Consultar primero el calendario. Tras una respuesta disponible con GP válidos, mostrar las filas y solicitar evidencia de finalización. Cada consulta paga solo las páginas que indica `MRData`; una temporada típica de una página por recurso implica dos peticiones. Una respuesta `partial` permite continuar con las filas válidas. Si falla o no hay GP, no ejecutar la consulta de evidencia.
- Cada cambio manual de temporada genera una entrada de historial. Un parámetro inválido o duplicado se elimina con reemplazo de la entrada actual, preservando el resto de parámetros y aplicando el año vigente.
- Reutilizar el manejo de `retryAt` de SPEC-002. El error de la evidencia no sustituye al calendario. Ofrecer reintento manual del recurso afectado cuando sea posible, con espera para cuotas. Un cambio de temporada o desmontaje aborta la operación; evitar que una respuesta tardía actualice la vista de otro año. La selección, aviso y estado pertenecen a la temporada activa.
- Probar con respuestas sintéticas en Vitest el join por identidad, la fecha sin hora, los límites de año, la paginación de resultados, los fallos parciales, la carrera de solicitudes y el reintento. Chromium verifica el selector, historial, recarga, enlaces, navegación por teclado y las dos consultas reales. Los estados de error y cuota se simulan; no se provocan errores ni se automatizan reintentos contra el proveedor.
- Mantener las páginas posteriores sin datos deportivos nuevos. Completar `typecheck`, `lint`, `test` y `build`. Registrar el criterio de evidencia aprobado en un ADR después del gate técnico de T01.
