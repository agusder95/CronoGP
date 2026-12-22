# Plan técnico — SPEC-010

- **Estado** Validated · 2026-12-22.
- **Riesgo** Medio por restauración asíncrona del desplazamiento, navegación responsive y conservación del ciclo de resultados.

## Datos y flujo

- Reusar la salida de `useRaceCalendar`. Calcular el destacado con una función pura y un reloj inyectable. Excluir estados incompatibles. Ordenar futuros por el instante de comienzo de carrera y desempatar por ronda. Si hay más de un GP informado en curso, desempatar por orden del calendario. No inferir inicio ni finalización por la hora programada. Conservar el orden completo del calendario validado.
- Usar un solo componente de tarjeta con variantes de densidad. Reusar `Intl` y la zona efectiva. Conservar el ISO original en `dateTime`; una fecha sin hora queda como fecha civil. El destacado y la fila de calendario comparten destino, y el origen de retorno identifica cuál de los dos enlaces se activó.
- Resolver la sección de detalle en `app`: `schedule`, `timing`, `points`. El valor ausente o inválido vuelve a Horarios. Corregir entradas inválidas mediante reemplazo, conservando parámetros ajenos. En móvil usar una única barra de pestañas con activación manual por teclado, relaciones entre pestañas y paneles y solo el panel activo visible. En escritorio, mostrar los tres bloques en secuencia y activar resultados al quedar visible el primer bloque que los necesita. Un enlace directo a Tiempos o Puntos activa su carga automáticamente.
- Adaptar el estado de `useRaceResults` a varias sesiones por GP, compartido por Tiempos y Puntos. Tiempos solicita Carrera, Q y Sprint según el formato del GP. Puntos pide Carrera y Sprint. Mostrar los bloques inmediatamente en orden fijo y resolverlos de forma independiente. Reusar cargas completas o en curso, respetar la cuota y permitir reintento por sesión. Al cambiar de GP, abortar o descartar las respuestas anteriores.
- En Q, conservar el orden de la clasificación. Marcar el corte Q2 entre quienes avanzaron a Q3 y el resto, y el corte Q1 entre quienes avanzaron a Q2 y el resto cuando exista evidencia suficiente para cada límite. Añadir rótulos accesibles y usar una línea roja con contraste en ambos modos.
- **QS en el MVP.** Horarios conserva QS con los datos de calendario. En Tiempos, después de Sprint, proyectar la parrilla a partir de `SprintResults[].grid` en la misma respuesta de Sprint. Mantener un campo opcional de posición de salida en el resultado normalizado. Ordenar por posición de salida publicada y distinguir las filas sin posición válida. Si falta la parrilla, indicar su indisponibilidad. Mostrar piloto y equipo con el nombre «QS · Parrilla del Sprint». Los tiempos y estados de llegada pertenecen al bloque Sprint. La parrilla tampoco permite atribuir el avance de fase. El ejemplo oficial de China 2024 permite verificar que Verstappen salió cuarto y terminó primero, y que su `Time` pertenece al Sprint. [Servicio de SectorTres](https://github.com/agusder95/SectorTres/blob/7bd3dd9e2de74727bc661891aac4a50ec179ca10/src/api/f1Service.js) · [Contrato de Sprint](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/sprint.md)
- Guardar el origen y la posición de Carreras por entrada de historial dentro de la sesión del navegador. Tras volver al calendario, restaurar cuando la lista de la temporada esté disponible, con el foco en el enlace de origen y sin salto adicional por foco. El enlace de regreso puede volver por historial solo si reconoce la entrada de Carreras de ese GP; en otro caso usa el enlace explícito por temporada. Mantener un destino estable si la fila falta y aplicar el cambio de scroll solo en este flujo del shell. No persistir datos deportivos.

## Verificación de cortes de Q

Ergast publica tiempos por fase y carece de un campo de avance. Un tiempo válido acredita presencia en la fase. La ausencia de tiempo deja abierta la posibilidad de avance sin vuelta válida. Exigir evidencia suficiente de un límite entre grupos consecutivos en el orden final y omitir cada línea ambigua. Tratar las sanciones y los estados según los datos disponibles. La FIA sirve de referencia manual para las pruebas. La app solo consulta Ergast. [Contrato de clasificación Jolpica](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/qualifying.md)

El cálculo comprueba el tamaño completo del campo para el formato conocido (20 en 2023–2025, 22 en 2026), posiciones consecutivas, ausencia de estados de excepción y grupos consecutivos de tiempos válidos acordes al formato. Ante una clasificación parcial, sanción visible o formato sin regla verificada, conserva los datos y omite los cortes indeterminados. [Reglas de 2023](https://www.fia.com/sites/default/files/fia_2023_formula_1_sporting_regulations_-_issue_8_-_2023-12-06.pdf#page=45) · [Reglas de 2025](https://api.fia.com/system/files/documents/fia_2025_formula_1_sporting_regulations_-_issue_4_-_2025-02-26.pdf#page=48) · [Reglas de 2026](https://api.fia.com/system/files/documents/fia_2026_f1_regulations_-_section_b_sporting_-_iss_06_-_2026-04-28.pdf#page=21)

| Caso de verificación | Límites de la tabla final y condición que cubre |
|---|---|
| Bakú 2023 · Q | Q2 después de Piastri (P10) y Q1 después de Sargeant (P15). Verificado con Ergast en Chromium. [Clasificación FIA](https://www.fia.com/events/fia-formula-one-world-championship/season-2023/azerbaijan-grand-prix/qualifying) |
| Miami 2026 · Q | Caso de referencia de reclasificación. Hadjar había avanzado a Q3 y terminó descalificado. La política conservadora omite los cortes si el conjunto se vuelve ambiguo. [Clasificación final FIA](https://www.fia.com/system/files/decision-document/2026_miami_grand_prix_-_final_qualifying_classification.pdf) |

En T05 reproducir esas situaciones con datos controlados y comparar en Chromium la fila que precede a cada línea roja y su etiqueta accesible. Incluir un caso con 16 clasificados a la segunda fase sin reclasificaciones y otro con un límite indeterminado. En las pruebas unitarias usar datos sintéticos equivalentes para cubrir avances sin tiempo, sanciones, datos incompletos y cortes independientes.

## Arquitectura y archivos previstos

| Módulo | Responsabilidad |
|---|---|
| `src/features/races/domain/calendar.ts` | Selección pura del GP destacado con los estados publicados. |
| `src/features/races/ui/RacePages.tsx`, `calendar.css`, `src/features/races/index.ts` | Tarjetas, calendario, hora local y punto de restauración tras la carga. |
| `src/features/races/ui/RaceDetailPage.tsx`, `RaceResults.tsx`, `useRaceResults.ts`, `resultPresentation.ts`, `raceDetail.css`, `raceResults.css` | Encabezado, pestañas, carga al entrar, tablas apiladas, cortes de clasificación y estados por sesión. |
| `src/shared/api/jolpica/results.ts`, modelo compartido de resultados y prueba adyacente | Validar y conservar la posición de salida opcional de Sprint ya presente en el DTO Ergast. |
| `src/app/App.tsx`, `src/app/AppShell.tsx` | Composición, sección en URL y coordinación puntual del retorno. |
| `src/shared/i18n/catalog.ts` | Etiquetas móviles de las tarjetas, controles y mensajes ES/EN. |

Dirección `app → features → shared`. La funcionalidad agrupa presentación y reglas de calendario propias y reutiliza el adaptador Ergast existente.

## Diseño y skills

- **frontend-design.** En Carreras, el GP destacado abre la lectura y el selector queda con el Calendario. En Detalle, primero identidad y regreso, luego los tres accesos y el contenido. Usar el breakpoint vigente del shell de 768 px para el paso a escritorio, con tipografía, superficies y acentos de CronoGP. Alinear duración y hora con cifras tabulares y reservar espacio para que nombres propios puedan ocupar más de una línea.
- **ui-taste.** Referencias aprobables en T01 a partir de las páginas 1–2 para Carreras y 3–4, 7–9 para Detalle. Comparar con las pantallas actuales. Inspeccionar la composición y capturar el flujo entre pantallas después de implementarlo.
- **imagegen** puede servir para un objetivo visual interno antes de programar. Las imágenes genéricas del wireframe representan espacios de composición. Las cabeceras propuestas se implementan en CSS. **better-icons** solo se justifica para un control funcional que no esté ya representado por el sistema local, con licencia verificada.
- **ponytail** y **vercel-react-best-practices.** Reusar tarjetas, fuentes y controles. Una agenda y una carga por sesión necesaria, compartida entre paneles. Mantener estados accesibles, un único árbol de contenido por bloque y verificación de conteos en Chromium.
