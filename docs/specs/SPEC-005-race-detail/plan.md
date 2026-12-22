# Plan técnico — SPEC-005

- **Estado** Validated · 2026-12-21
- **Riesgo** Medio por cambio de día, horario estacional y respuestas que llegan tras cambiar de GP.

## Contratos y flujo

- Reusar `getGrandPrix(season, round, { signal })`, que usa `/{season}/{round}/races.json` en el transporte de Jolpica. El contrato ya normaliza las variantes `SprintShootout` y `SprintQualifying` y diferencia `ScheduledSession.date` de `startsAt`. Confirmar muestras del adaptador desde navegador en T01. [Campos documentados por Jolpica](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/races.md)
- Validar temporada y ronda en composición antes de solicitar datos y reutilizar el intervalo de temporadas de Carreras. La carga depende solo de la identidad del GP, la operación inyectada y el intento. Al cambiar identidad se muestra carga para el GP nuevo y se cancela la petición anterior.
- Resolver `available`, `partial`, `empty` y `error` sin reinterpretar códigos o DTO del proveedor. `empty` para una ruta válida dice que no hay datos publicados para ese GP. Las señales de cancelación de una ruta anterior se descartan. Mantener contenido válido cuando un reintento falla y comunicar que sigue parcial. El botón de reintento respeta el plazo del transporte.
- Mantener **Volver a Carreras** como enlace a la temporada, independiente del historial. El acceso a Ajustes usa la ruta existente. Regresar tras desmontar el detalle es una nueva entrada a la pantalla y sigue su flujo normal de carga.

## Conversión y orden

- Pasar zona IANA efectiva e idioma desde `app`. Crear formateadores por combinación de idioma y zona para el detalle. Usar `Intl.DateTimeFormat` con `formatToParts` para obtener un día civil estable usando calendario gregoriano y dígitos latinos en la clave, y formato localizado en los encabezados. Obtener el desfase con `timeZoneName: 'shortOffset'`. [Componentes del formato](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts) · [Opciones de zona y desfase](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#timezonename)
- Para `startsAt` presente, usar el instante original en `<time dateTime>`. Ordenar las filas con hora por instante dentro del día. Para `startsAt: null`, usar `date` como clave y fecha de salida, sin convertirla como instante. Añadir «Fecha publicada» y «Hora por confirmar» y ubicarla al final del grupo. El desempate usa el tipo de sesión de forma estable.
- Casos de prueba. `2026-07-03T16:30:00Z` pasa al 4 de julio a la 01:30 en Tokio. En Nueva York, el 8 de marzo de 2026 de `06:59Z` a `07:00Z` salta de 01:59 a 03:00. El 1 de noviembre de 2026, `05:30Z` y `06:30Z` corresponden a 01:30 con desfases UTC−04:00 y UTC−05:00. Comparar día, partes de la hora, desfase y orden y conservar una prueba de fecha sola con dos zonas opuestas.

## Dirección visual y skills

- **frontend-design.** Primera lectura: nombre del GP y circuito. Segunda: zona activa y próximo bloque de horarios en orden cronológico. Usar el mismo sistema tipográfico del calendario, cifras tabulares para las horas y los tokens existentes de fondo, superficie, texto, línea y acento. En móvil, título y zona se apilan con la agenda debajo. En escritorio, zona y acción de Ajustes comparten la cabecera de Horarios y las horas alinean a la derecha como una columna de datos.
- **ui-taste.** Usar el calendario existente como referencia visual de CronoGP. De la [agenda pública del GP británico](https://www.formula1.com/en/racing/2026/great-britain) se toma la agrupación de sesiones por día y el orden de lectura. Las sesiones de soporte, los recursos y la composición visual del sitio de referencia quedan fuera del diseño de CronoGP. Tras aprobar el alcance, T01 fija un objetivo visual para la nueva vista con los tokens del proyecto antes de escribir la UI. T05 conserva capturas de móvil y escritorio y contrasta entrada, agenda, fallo y recuperación con ese objetivo.
- **ponytail.** Reusar el adaptador aprobado, el shell, el catálogo ES/EN y `Intl`. Usar secciones semánticas para los tres bloques y el enlace existente a Ajustes. No se requieren dependencias nuevas.
- **vercel-react-best-practices.** Evitar solicitudes en cascada para datos que aún no se muestran, regeneración de formateadores por fila y refetch al cambiar solo preferencias. Reusar deduplicación, cuota y cancelación de SPEC-002. Registrar conteo de solicitudes observado.

## Módulos y verificación

| Ruta | Responsabilidad |
|---|---|
| `src/app/App.tsx`, `src/app/routes.ts` | Validar parámetros, componer la ruta y pasar idioma, zona, enlaces y la consulta de detalle. |
| `src/features/races/application/loadRaceDetail.ts` | Coordinar resultado, cancelación e intentos del GP mediante una operación tipada. |
| `src/features/races/ui/RaceDetailPage.tsx`, `sessionSchedule.ts` y `raceDetail.css` | Vista, agrupación y formato de presentación de sesiones, estados accesibles y estilos propios del detalle. `RacePages.tsx` retira el detalle provisional y el módulo expone la vista en `index.ts`. |
| `src/shared/i18n/catalog.ts` | Mensajes y nombres de sesión ES/EN. Los nombres de GP y circuito vienen del dominio. |

La dirección de dependencias es `app → features → shared`. Carreras recibe preferencias efectivas por composición. Las pruebas sintéticas viven junto al código y los controles locales se complementan con Chromium a 360 y 1280 px. Se ejecuta un GP normal y uno con sprint, recarga y regreso a Carreras, carga parcial, cambio de GP pendiente, error y reintento. El contrato externo y los campos de dominio existentes se reutilizan.

T01 confirmó un HTTP 200 con CORS para Baréin y otro para Azerbaiyán usando el adaptador existente. La referencia visual interna `spec005-target.png` fijó una cabecera de lectura rápida, filas de sesión compactas y una columna de horas alineada. Las capturas finales conservan la navegación y los temas propios de CronoGP. Ver [evidencia de ejecución](tasks.md#evidencia).
