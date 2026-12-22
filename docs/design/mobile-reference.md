# Referencia móvil y paletas de escudería

**Estado** Referencia de diseño. Fuente visual `Blank phone.pdf`, 12 páginas, entregado por el usuario. Los rótulos, números y controles del PDF ilustran el diseño. La [conversación original de diseño](https://chatgpt.com/share/6b29d339-0a50-83b1-94ef-be2ac7679831) documenta también la intención de los temas, los distintivos, la navegación y el flujo SDD.

| Páginas | Qué muestra la referencia | Propuesta para CronoGP |
|---|---|---|
| 1–2 | Próximo o actual GP destacado sobre el calendario, selector de temporada y navegación inferior. | Evaluar una tarjeta compacta con GP, circuito, hora local y estado. Mantener el calendario debajo con la temporada a la vista. |
| 3–4, 7–9 | Cabecera y regreso del GP, galería y metadatos; acceso a Horarios, Tiempos y Puntos; filas compactas. | Dar acceso visible a las tres secciones desde el encabezado móvil. Conservar la agenda local y apilar las sesiones en Tiempos con los campos publicados. |
| 10–11 | Campeonato con temporada, alternancia Pilotos/Constructores y puntos alineados a la derecha. | Adaptar la densidad y jerarquía a la tabla existente, con temporada, categoría y ronda de corte visibles. |
| 5–6, 12 | Centro y configuración de notificaciones, tema, formato horario, zona y borrado de datos. | Dar más claridad y una vista previa a Apariencia. Definir por separado notificaciones, formato 12/24 h y borrado. |

Las imágenes de GP, la galería, los recordatorios, los incidentes, las victorias y los totales combinados requieren decisiones de producto y, según el caso, de datos y licencia. Las pantallas de ejemplo mantienen el valor de referencia aunque sus horarios, rondas y resultados difieran de los publicados por Jolpica.

## Paletas de escudería

Antes de SPEC-009, `themeColors` partía de las mismas superficies claras u oscuras para todas las escuderías y solo cambiaba `accent`. SPEC-009 amplió los roles cromáticos y añadió una vista previa en Ajustes.

- Conservar los seis identificadores de escudería y la paleta base. Dar a cada escudería un fondo de tinte suave, una superficie de tarjeta, un color para controles activos, bordes y un acento reconocible. Preparar la combinación para los dos modos.
- Conservar texto principal y secundario legibles y ajustar el texto sobre acento según la superficie. Los estados de carrera, error y foco mantienen etiquetas y contraste independientes de la identidad de la escudería.
- Mostrar en Ajustes una vista previa de fondo, tarjeta y selección activa por escudería. Validar contraste de texto, controles y foco, y revisar combinaciones representativas en Carreras, Detalle, Campeonato y Ajustes a 360 px y en escritorio.

## Secuencia acordada

El usuario priorizó las paletas como ajuste transversal. [SPEC-009](../specs/SPEC-009-team-themes/spec.md) registra el alcance validado. [SPEC-010](../specs/SPEC-010-mobile-races/spec.md) recoge el rediseño móvil aprobado de Carreras y Detalle.

## Intención de la conversación original y estado actual

- **Temas.** Base CronoGP y seis escuderías, con variantes clara y oscura. El tema cambia las superficies de la interfaz. El distintivo deportivo conserva el color de su propia escudería para el modo efectivo, independientemente de la paleta seleccionada. Los nombres y las etiquetas siguen identificando equipos y estados.
- **Tablas.** El distintivo final es el logo monocromo de la escudería, almacenado como asset local del proyecto. Se muestra junto a su color de equipo y una identificación textual accesible. Las iniciales que hoy aparecen en Constructores son provisionales. Para Pilotos y resultados se debe confirmar la escudería de cada fila según la temporada o sesión. El plan debe registrar procedencia y permiso de distribución de cada logo antes de incorporarlo. Los valores HEX de las maquetas son referenciales.
- **Navegación.** La barra inferior móvil y la cabecera compacta de escritorio se ocultan al bajar y reaparecen al subir. El shell actual implementa ese comportamiento con protección del foco y movimiento reducido. Los ajustes de composición propuestos para Carreras y Detalle se revisarán en su SPEC.
- **Forma de trabajo.** Rigen el SDD y `AGENTS.md` del repo. La sesión principal orquesta, activa especialistas solo cuando la tarea lo justifica, asigna archivos y corre controles deterministas. Los ocho roles están configurados en `.codex/agents`, incluida Integración de Datos para la SPA.
- **Versión de la PWA.** Ajustes debe mostrar la versión de la app que está ejecutándose. SPEC-008 cubre instalación y verificación de la transición entre dos versiones publicadas.

### Colores de la referencia aplicada

| Identidad | Colores de muestra |
|---|---|
| CronoGP | Rojo `#E10600`, negro azulado `#15151B`, blanco `#FFFFFF` |
| Ferrari | Escarlata `#E8002D`, amarillo `#FFF200` |
| Mercedes | Turquesa `#27F4D2`, plata `#C0C0C0`, negro `#000000` |
| McLaren | Papaya `#FF8000`, carbón `#222222` |
| Red Bull | Azul marino `#15213F`, rojo `#E30118`, amarillo `#FDD900` |
| Aston Martin | Verde racing `#00665E`, lima `#CEDC00` |
| Alpine | Azul `#0090FF`, rosa `#FF87BC`, azul profundo `#061A4D` |

Estos HEX corresponden a las muestras visibles de la conversación compartida. `paletteIdentity` contiene los colores de identidad y `themeColors` devuelve los roles de interfaz accesibles. La base usa fondo/panel `#F2F2F4`/`#FFFFFF` en claro y `#15151B`/`#292930` en oscuro. El tema de equipo tiñe esas superficies con su color principal.
