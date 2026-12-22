# Plan técnico — SPEC-009

- **Estado** Validated
- **Riesgo** Medio por el alcance transversal de los tokens y el contraste de estados sobre superficies teñidas.

## Contrato y alcance del cambio

- Mantener `themeColors(palette, mode)` como fuente de verdad y `paletteAccent` como entrada compatible para distintivos. Resolver fondo, panel, control, texto, texto secundario, borde, acento, texto sobre acento y tratamiento de selección desde esa paleta clara u oscura. Reusar los roles existentes antes de añadir uno. Un separador decorativo puede usar un valor distinto de un borde que define un control.
- Mantener `PaletteId`, la resolución de Sistema y el contrato de persistencia vigentes. La aplicación y la vista previa consumen la misma combinación efectiva mediante las variables CSS. Aprovechar la aplicación de tokens en `PreferencesProvider` y modificar la composición solo si hace falta publicar un rol adicional. Evitar estado de preview separado y dependencias nuevas.
- Auditar usos de `--theme-*`, `--line` y mezclas de colores. Ajustar solo las declaraciones necesarias para contraste o selección. Mantener estados y nombres visibles y distinguir el acento de marca de los estados deportivos y de error. Medir contra el fondo adyacente efectivo cuando haya transparencias. [Contraste de texto](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Contraste no textual](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- Los modos y las paletas conservan su comportamiento por teclado y el sistema de preferencias de SPEC-003. La comunicación entre `features/settings` y los consumidores del tema ocurre mediante `shared/theme` y CSS Variables, sin acoplar entre sí las funcionalidades.

## Archivos previstos

| Módulo | Responsabilidad |
|---|---|
| `src/shared/theme/palettes.ts` y `palettes.test.ts` | Contrato de tokens, variantes claro/oscuro, valores base y matriz de contraste. |
| `src/features/settings/ui/SettingsPage.tsx`, `settings.css`, `PreferencesProvider.tsx` | Vista previa, estado seleccionado, distribución responsive y, si procede, publicación de roles adicionales. |
| `src/shared/i18n/catalog.ts` | Rótulos ES/EN de la muestra y del modo efectivo. |
| `src/app/styles.css`, `src/features/races/ui/calendar.css`, `raceDetail.css`, `raceResults.css`, `src/features/championship/ui/championship.css` | Consumidores a revisar. Los cambios se limitan a usos de color que la auditoría justifique. |

## Dirección visual y skills

- **frontend-design.** Mantener la tipografía y la densidad vigentes. La vista previa, debajo de las opciones, reúne un marco con el fondo real, una tarjeta corta y una selección visible con texto. Los tintes parten del acento de cada escudería. A 360 px el panel ocupa el ancho disponible y sus rótulos pueden saltar de línea.
- **ui-taste.** Usar Ajustes actual y la página 12 de la [referencia móvil](../../design/mobile-reference.md) para jerarquía y ubicación. Después de la aprobación, T01 registra el punto de partida y fija el aspecto de la tarjeta de muestra. T04 conserva capturas, estados revisados y hashes. La matriz no sustituye la comprobación de las pantallas.
- **imagegen** puede ayudar a comparar una referencia raster en T01 si el contraste visual entre variantes lo justifica. La implementación de las paletas y su preview usa CSS. **better-icons** solo se aplica si surge una necesidad de iconografía dentro del alcance; el distintivo vigente cubre la propuesta.
- **ponytail** y **vercel-react-best-practices.** Un contrato de color, una fuente de preferencias y una única vista previa. Reusar radios y distintivos. Un cambio de paleta o modo actualiza variables y presentación sin solicitudes de datos ni lógica de almacenamiento adicional.

**Ejecución.** Se añadió `selected` al contrato CSS para la muestra y los radios seleccionados. Se reutilizó la publicación de variables del proveedor y se conservaron formato e identificadores de preferencias. Los bordes identificadores de controles de Carreras, Detalle y Campeonato usan el color de borde opaco. Ver [evidencia](tasks.md#evidencia).
