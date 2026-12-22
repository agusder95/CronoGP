# Plan técnico — SPEC-007

- **Estado** Validated · 2026-12-21
- **Riesgo** Medio por restauración de filtros, respuestas fuera de orden y cortes que pueden diferir entre categorías.

## Contratos y flujo

- Reusar `getChampionship(season, kind, { signal })`, `Championship`, `StandingRow` y `DataResult` de SPEC-002. El adaptador traduce pilotos al endpoint `driverstandings.json` y constructores a `constructorstandings.json`, ambos por temporada. T01 comprueba el contrato real antes de escribir producción. [Pilotos en Jolpica](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/driverStandings.md) · [Constructores en Jolpica](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/constructorStandings.md)
- Resolver `season` en composición con los helpers del calendario ya disponibles en `app`. Resolver `kind` con el conjunto cerrado `drivers | constructors`. Eliminar de la URL solo filtros propios inválidos o duplicados mediante `replace`. Preservar otros parámetros, resolver los valores por defecto antes de emitir la consulta y escribir ambos filtros en cambios del usuario. El módulo de Campeonato recibe selección y destinos ya resueltos. No importa de `features/races`.
- Cargar por temporada y categoría, validar la identidad devuelta y abortar la operación al cambiar la selección o salir de la vista. Una respuesta fuera de su selección no puede publicarse. La vista reutiliza resultados completos mientras está montada. Actualizar conserva las filas de esa combinación durante la espera y las marca con un aviso si falla. Un vacío válido permite comprobar de nuevo. El plazo de cuota viene del transporte. Los cambios de idioma, zona y tema se aplican en presentación.
- Ordenar establemente por `position` y mostrar `positionText` cuando exista. Honrar la clasificación deportiva publicada aun si dos filas tienen los mismos puntos. Formatear `championshipPoints` mediante `Intl.NumberFormat`. Usar el `throughRound` de la respuesta visible incluso si es parcial. Evitar una consulta al calendario para inferir el corte o si terminó la temporada.
- Los endpoints documentan códigos especiales. El adaptador vigente exige posición numérica y puntos válidos. Si T01 muestra en el intervalo aprobado una fila publicada que el adaptador descarta por ese requisito, registrar el caso como límite del contrato y consultar antes de modificar el modelo compartido. Una ronda ausente por sí misma es válida.

## Arquitectura y archivos

| Ruta | Responsabilidad |
|---|---|
| `src/app/App.tsx`, `src/app/championshipSearch.ts` | Resolver URL, componer adaptador y preferencias; usar las reglas de temporada existentes sin duplicarlas. |
| `src/features/championship/application/loadChampionship.ts` | Operación tipada, identidad, conservación de resultados y contrato de cancelación. |
| `src/features/championship/ui/useChampionship.ts` | Carga seleccionada, reutilización durante la visita y recuperación manual. |
| `src/features/championship/ui/ChampionshipPage.tsx`, `championship.css`, `src/features/championship/index.ts` | Controles, contexto visible, tablas accesibles y entrada pública del módulo. |
| `src/shared/i18n/catalog.ts`, `src/shared/ui/TeamBadge.tsx` | Etiquetas ES/EN y, si hace falta, opción compatible para mostrar el nombre de la fuente junto al distintivo existente. Los ajustes conservan su uso actual de TeamBadge. |

Dirección `app → features → shared`, con pruebas junto a cada módulo. Las convenciones del ADR de proveedores y del shell cubren la propuesta. La pantalla no necesita nuevas dependencias ni una capa de datos propia.

## Dirección visual y skills

- **frontend-design.** Cabecera de Campeonato, enlaces Pilotos y Constructores con una selección visible, selector de temporada, corte y tabla. Usar la identidad y los tokens de CronoGP. En móvil, apilar controles cuando sea necesario y permitir que el nombre ocupe varias líneas. Posición y puntos usan cifras tabulares, nombre a la izquierda y puntos alineados a la derecha.
- **ui-taste.** La tabla de SPEC-006 aporta tipografía y densidad. Las referencias públicas confirman el orden de lectura posición, nombre y puntos y la separación de las dos clasificaciones. T01 prepara e inspecciona el objetivo visual a partir de una muestra real. T05 compara la vista ejecutada a 360 y 1280 px y guarda capturas, estados y hashes. [Clasificación pública de pilotos](https://www.formula1.com/en/results/2023/drivers) · [Clasificación pública de constructores](https://www.formula1.com/en/results/2023/team)
- **ponytail.** Un adaptador compartido, una tabla visible y un rango de temporadas ya existente. Reutilizar distintivos, catálogo y shell.
- **vercel-react-best-practices.** Clave de consulta por temporada y categoría; una sola operación para la vista activa, sin precarga de la categoría alternativa. La selección queda en la URL y los formateadores se calculan por idioma. Registrar conteos en ejecución.

T01 confirmó los cortes publicados en ambas categorías para 2023 y 2026. El adaptador y sus tipos se reutilizaron sin cambios. La opción de nombre publicado de TeamBadge mantiene sus llamadas existentes. Ver [evidencia](tasks.md#evidencia).
