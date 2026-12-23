# Plan — SPEC-011

- **Estado** Validated en localhost
- **Riesgo** Medio por la procedencia de los logos y la identidad histórica de escuderías.

## Datos e integración

- `ResultRow.constructor` ya transporta el equipo para Carrera, Q, Sprint, QS y Puntos. Constructores dispone de la entidad en `StandingRow.competitor`. En Pilotos el adaptador descarta el arreglo `Constructors` que Jolpica devuelve para el corte. Conservarlo, validarlo y deduplicarlo por ID sin descartar una clasificación válida por un constructor ausente o inválido. El dominio mantiene entidades con ID y nombre. [Jolpica · clasificación de Pilotos](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/driverStandings.md)
- Registrar correspondencias de `constructorId` y temporada con un catálogo tipado de rutas locales y colores. Usar rangos o alias solo cuando hagan falta y exista evidencia. Mantener el nombre publicado intacto. Los identificadores desconocidos desembocan en texto, sin construir URLs a partir de entradas externas.
- Reutilizar la composición del distintivo compartido de `src/shared/ui/` en las dos funcionalidades. Usar un elemento decorativo para el logo, con tamaño reservado y nombre visible adyacente. Reusar las paletas validadas para su rol de acento cuando exista correspondencia confirmada. Mantener las presentaciones de Ajustes.
- Importar los PNG aportados desde `src/assets/logos-f1/white/`. Ajustar el tono al tema y cargar `generic.png` cuando falte el logo específico o falle su carga. Verificar que Vite emita rutas con hash y que la PWA las incluya en el precache. Registrar la procedencia y verificar la licencia antes de publicar.

## Archivos previstos

| Área | Responsabilidad |
|---|---|
| `src/assets/logos-f1/white/` e inventario de SPEC-011 | Logos aportados y cobertura por equipo y temporada. |
| `src/shared/domain/f1.ts`, `src/shared/api/jolpica/standings.ts` y pruebas adyacentes | Conservar y validar el equipo en Pilotos. |
| `src/shared/ui/`, `src/shared/i18n/catalog.ts` y catálogo estático de identidades en `shared` | Resolver, mostrar y etiquetar el distintivo. |
| `src/features/championship/ui/` y `src/features/races/ui/` | Incorporar el distintivo a las tablas según el contexto de la fila. |

## Verificación y skills

`better-icons` orienta la búsqueda de formatos reutilizables y la revisión de procedencia en T01. Los recursos de una biblioteca también deben documentar el permiso aplicable al logo concreto. `frontend-design` y `ui-taste` orientan el tamaño y la jerarquía en las tablas existentes y los casos de contraste. Usar pruebas de componentes, del adaptador y del build. Registrar evidencia visual local disponible sin control remoto de la computadora.

El inventario registra la cobertura local y los permisos pendientes de publicación. [Inventario T01](asset-inventory.md)
