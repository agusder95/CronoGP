# Plan técnico — SPEC-006

- **Estado** Validated · 2026-12-21
- **Riesgo** Medio por datos heterogéneos, cambio rápido de sesión y densidad de tablas en móvil.

## Contratos y datos

- Componer en `app` una operación inyectable para `getSessionResults(season, round, kind, { signal })`. El adaptador ya usa `results.json`, `qualifying.json` y `sprint.json` por temporada y ronda. T01 confirma las respuestas reales desde Chromium a través del adaptador. [Carrera](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/results.md) · [Clasificación](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/qualifying.md) · [Sprint](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/sprint.md)
- Reutilizar `SessionResults`, `ResultRow`, `DataResult` y transporte de SPEC-002. Usar `position` para ordenar y `positionText` como referencia visible cuando exista. Separar `elapsedMs`, `gapMs`, `fastestLapMs` y `qualifyingMs`. Conservar códigos del proveedor y traducir estados conocidos con equivalencia comprobada. Los demás estados se presentan tal como se publican. Los tiempos transcurridos se formatean como duraciones, con tres decimales para milisegundos, sin usar la zona horaria.
- `eventPoints` viene de la misma fila que la clasificación. El formato numérico respeta ES/EN, incluidos cero y fracciones. Los nulos de escudería, puntos y tiempos se rotulan como dato ausente con texto accesible. El aviso de cobertura de prácticas y clasificación sprint describe resultados. La agenda de SPEC-005 sigue siendo la fuente de horarios.
- Si el detalle del GP es parcial y no informa una sprint, el selector no deduce que el fin de semana careció de sprint. Se mantiene el aviso de agenda incompleta de SPEC-005. Un GP cuya identidad no se pudo cargar conserva el flujo de recuperación de SPEC-005 antes de activar resultados.

## Flujo y límites

- La petición empieza tras una acción explícita. Carrera es el valor inicial y cada selección consulta solo la sesión activa. Antes de publicar se verifica que coincidan GP, sesión y petición vigente. El cambio de GP o sesión cancela la carga anterior. Las consultas completas pueden reutilizarse por sesión mientras el GP está montado.
- Actualizar consulta la sesión activa y mantiene sus filas durante la carga. Respuesta vacía muestra ausencia de publicación y permite comprobar nuevamente. Parcial o error permite reintento manual. Al fallar una actualización se conserva el resultado útil de esa sesión con aviso. Una espera por cuota respeta el plazo informado por el transporte. No hay refresco automático, precarga ni almacenamiento persistente.
- Las opciones de tema, idioma y zona solo afectan presentación. Tiempos y Puntos derivan de una respuesta compartida. El flujo de Horarios y sus estados operan de forma independiente. No se anticipa un cambio de contrato en `shared`. Si T01 detecta una discrepancia de cobertura, identidad o significado de campos, se documenta y se consulta antes de modificar el contrato o incorporar otra fuente.

## Arquitectura y archivos

| Módulo | Responsabilidad |
|---|---|
| `src/features/races/application/loadRaceResults.ts` | Operación tipada, identidad de respuesta, cancelación y conservación de datos de la sesión al fallar un intento. |
| `src/features/races/ui/useRaceResults.ts` | Ciclo de la vista, selector, recuperación y reutilización en memoria por visita. |
| `src/features/races/ui/RaceResults.tsx`, `raceResults.css`, `resultPresentation.ts` | Bloques Tiempos y Puntos, tablas, estados, formato de duraciones y orden visible sin mutar las filas recibidas. |
| `src/features/races/ui/RaceDetailPage.tsx`, `src/features/races/index.ts`, `src/app/App.tsx` | Integración con el detalle y composición del adaptador. |
| `src/shared/i18n/catalog.ts` | Etiquetas, estados y mensajes ES/EN. |

`app → features → shared`. Las pruebas viven junto al módulo y la composición. No hace falta una capa de datos nueva, backend, ajustes de rutas ni dependencias. Los ADR vigentes cubren proveedor y navegación. La selección y la reutilización local de una vista se documentan en la SPEC.

## Dirección visual y skills

- **frontend-design.** Priorizar posición y nombre del piloto. Alinear a la derecha vueltas, tiempos y puntos con cifras tabulares. Mantener tipografía y tokens de CronoGP y un selector nativo etiquetado. Usar una tabla semántica por bloque, con desplazamiento interno enfocable y nombrado cuando desborde, sin ocultar columnas en móvil.
- **ui-taste.** Tomar la vista de GP de SPEC-005 como base visual. La referencia pública aporta el orden de lectura de una clasificación y la separación de estado, tiempo y puntos. T01 fija e inspecciona una referencia visual del nuevo bloque antes de escribir la UI. T05 contrasta la ejecución en 360 y 1280 px y conserva evidencia de carga, filas publicadas, fallo y recuperación. [Clasificación pública de Azerbaiyán 2023](https://www.formula1.com/en/results/2023/races/1207/azerbaijan/race-result)
- **ponytail.** Una operación, un selector y un resultado compartido. Reutilizar la agenda, los modelos, el transporte y el catálogo de mensajes.
- **vercel-react-best-practices.** Activar con intención, evitar cascadas y consultas duplicadas, y medir en Chromium por sesión. Mantener formateadores por idioma y cálculos de filas fuera del render repetido de cada celda.

T01 confirmó las cuatro rutas con HTTP 200, CORS y 20 filas cada una. No hizo falta alterar los contratos del adaptador. En T05 se observaron cero consultas de resultados antes de la activación, una por sesión nueva de una página y cero al volver a Carrera en la misma visita. Ver [evidencia](tasks.md#evidencia).
