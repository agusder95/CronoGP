# Tareas — SPEC-009

**Aprobación** El usuario autorizó el alcance el 2026-12-21, sujeto a completar T01.

| ID | Objetivo | Responsable propuesto | Depende de | CA | Archivos permitidos | Estado |
|---|---|---|---|---|---|---|
| T01 | Registrar Ajustes actual en claro y oscuro, inventariar roles y consumidores reales, fijar objetivo de la vista previa y matriz de contraste. | Orquestador | Aprobación | 01, 02, 04, 05 | `plan.md`, `tasks.md` y evidencia visual local | Done |
| T02 | Definir las variantes y ampliar pruebas de contraste, separación de superficies y compatibilidad de la base. | Orquestador | T01 | 01, 03, 04 | `src/shared/theme/palettes.ts`, `src/shared/theme/palettes.test.ts` | Done |
| T03 | Integrar la vista previa, mensajes y estados de selección y corregir los usos de color necesarios en consumidores. | Orquestador o frontend | T02 | 02–05 | Ajustes, provider, catálogo y los estilos consumidores enumerados en el plan | Done |
| T04 | Verificar las 14 combinaciones, teclado, Sistema, persistencia, fallo de almacenamiento y ausencia de consultas adicionales. Revisar 360 y 1280 px y guardar evidencia. | Orquestador o QA | T03 | 01–06 | Pruebas adyacentes a tema, Ajustes y composición; capturas y recibo local | Done |
| T05 | Ejecutar los cuatro controles, revisar el diff y actualizar el estado y la evidencia. | Orquestador | T04 | 01–06 | Documentos SPEC-009 y fila 009 de `docs/ROADMAP.md` | Done |

## Evidencia

Registrar por tarea comando, resultado y criterios cubiertos. La matriz contrasta todas las combinaciones de tema y el recibo describe cuáles se vieron en las pantallas completas. Los casos de almacenamiento inaccesible y cambio de apariencia del dispositivo usan un entorno controlado si el sistema anfitrión no permite reproducirlos de forma aislada.

### T01 · 2026-12-21

Se inspeccionó Ajustes en Chromium, Ferrari en claro y oscuro, y McLaren en claro. En claro se observaron los mismos valores de fondo `#f7f6f2`, panel `#ffffff`, control `#f1efeb` y borde `#777079` para ambas escuderías. Se guardaron las capturas `spec009-baseline-light.jpg` y `spec009-baseline-dark.jpg`. No había una muestra independiente en Apariencia.

Se inspeccionó `spec009-target.png` y se fijó la muestra bajo los radios, con nombre, modo efectivo, marco de fondo, panel y selección, usando la composición habitual de CronoGP. La auditoría distinguió bordes identificadores y separadores decorativos. La matriz cubrirá texto sobre fondo, panel, control y selección, texto sobre acento y borde/foco sobre sus superficies, incluidos los encabezados con mezcla real y bordes de controles.

### T02–T03 · 2026-12-21

Se definieron superficies, bordes y selección para las seis escuderías en ambos modos. Las pruebas preservan los valores de CronoGP base y comprueban combinaciones de texto, acento, borde y encabezados con mezcla sRGB. La muestra de Ajustes usa las mismas variables que la app y no incorpora controles interactivos. Se reforzaron los bordes de controles que antes dependían de un separador translúcido.

### T04 · 2026-12-21

- **CA-01, CA-04.** La matriz de Chromium mostró las 14 combinaciones. En la matriz se observaron mínimos de 9,40:1 para texto de la selección y 4,27:1 para el borde contra el fondo. En los radios reales de las 14 combinaciones, con foco obtenido por teclado, se midieron mínimos de 6,20:1 para el contorno contra el panel y 5,01:1 para el borde activo contra su relleno. Los rácios se indican redondeados para el registro.
- **CA-02, CA-03.** Ferrari oscuro en ES y McLaren claro en EN mostraron fondo, panel y selección acordes a los tokens, actualizados al operar los radios. Recargar conservó McLaren claro. En un entorno controlado, una preferencia de versión 1 para Mercedes se conservó mientras Sistema pasó de Claro a Oscuro con la vista montada. Con almacenamiento bloqueado, Alpine oscuro se aplicó durante la sesión y apareció el aviso existente. La muestra tuvo cero elementos enfocables.
- **CA-05.** Ajustes, Carreras, Detalle y Campeonato se probaron en Chromium a 360 y 1280 px con variantes representativas. En el viewport interno de 360 px, el ancho disponible y el desplazable de la página coincidieron. En escritorio, alternar un modo de sistema inyectado mantuvo la temporada, el GP, la sesión y la categoría que correspondían a cada vista. Los conteos de peticiones a Jolpica se mantuvieron antes y después de alternar el modo en cada vista deportiva.
- **CA-06.** Se guardaron capturas de la matriz, Ajustes en ambos modos y tamaños, Carreras, Detalle, Campeonato, Sistema y almacenamiento bloqueado en `spec009-visual-evidence.json`.

### Corrección posterior de las paletas

Se tomaron los HEX de las muestras visibles de la conversación original. Ajustes muestra sus franjas de color y el distintivo usa el color de su propia escudería en cualquier tema. Los neutros y acentos funcionales se revisaron con las pruebas de contraste en las 14 combinaciones. Chromium comprobó los 14 radios por teclado, la persistencia tras recarga y el ancho a 360 px. La matriz revisada se guardó como `spec009-paletas-revisadas.jpg`. Pasaron typecheck, lint, 95 pruebas y build.

### T05 · 2026-12-21

`pnpm typecheck`, `pnpm lint`, `pnpm test` (94 pruebas, 17 archivos) y `pnpm build` salieron con código 0 bajo pnpm 11.25.0. El verificador del recibo visual leyó 19 archivos y salió con código 0. La matriz y los radios cubren las 14 combinaciones. La revisión de pantallas completas se hizo en Chromium con variantes representativas.
