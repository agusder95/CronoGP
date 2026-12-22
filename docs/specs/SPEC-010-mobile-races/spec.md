# SPEC-010 — Rediseño móvil de Carreras y Detalle

- **Estado** Validated · 2026-12-22
- **Dependencias** SPEC-003, SPEC-004, SPEC-005, SPEC-006 y SPEC-009, todas Validated
- **Requisitos** RF-01 a RF-04 y RF-07. Conserva la presentación de puntos de sesión de RF-05 y las preferencias de idioma, zona y tema.
- **Referencia** [SectorTres](https://github.com/agusder95/SectorTres) para el flujo del MVP, páginas 1–2, 3–4 y 7–9 de `Blank phone.pdf` y [conversación original](https://chatgpt.com/share/6b29d339-0a50-83b1-94ef-be2ac7679831). Los números, imágenes y estados de las maquetas son ilustrativos. Ver [referencia visual registrada](../../design/mobile-reference.md).

## Objetivo y alcance

Hacer más rápido encontrar el GP relevante y pasar de su identidad a Horarios, Tiempos o Puntos desde el teléfono. Reutilizar calendario, detalle, resultados y navegación vigentes.

- **Carreras.** En móvil, destacar el GP actual o próximo de la temporada elegida cuando los datos lo permiten. Debajo, calendario completo en tarjetas compactas, con temporada, nombre, circuito, ronda, fecha y estado visible. La tarjeta destacada suma la hora local de carrera cuando está publicada.
- **Detalle.** Encabezado compacto con regreso, GP, circuito, temporada y ronda. Tres pestañas móviles. Horarios abre por defecto y conserva QS cuando Jolpica Ergast publica la sesión. Tiempos muestra directamente Carrera → Q → Sprint → QS cuando corresponda. El bloque de QS muestra la parrilla de salida del Sprint, siguiendo la consulta que usa SectorTres. Q muestra los cortes de sus dos primeras fases con líneas rojas cuando pueden verificarse.
- **Navegación.** Mantener la barra inferior móvil y cabecera de escritorio vigentes. Recuperar temporada, posición y foco al regresar desde un GP abierto en Carreras. La ruta directa conserva una vuelta explícita a esa temporada.
- **Recursos.** Cabeceras tipográficas con tokens de CronoGP. Galería, fotos de circuitos, campanas, notificaciones, telemetría y logos oficiales quedan fuera de esta entrega. Los logos monocromos locales en tablas siguen como requisito separado de RF-09. SPEC-008 conserva la instalación, actualización y versión de la PWA.

## Criterios de aceptación

| ID | Criterio | Evidencia esperada |
|---|---|---|
| CA-01 | En móvil aparece un destacado cuando la temporada seleccionada contiene un GP en curso según el estado publicado, o un GP próximo con inicio de carrera futuro confirmado. Se prioriza el GP en curso; si falta, se elige el inicio futuro más cercano. Sin candidato válido, el calendario ocupa el primer bloque. Se excluyen GP aplazados, cancelados y finalizados. | Casos controlados con varios candidatos, temporada pasada, inicio desconocido y estado en curso. |
| CA-02 | El selector de temporada mantiene `/races?season=YYYY`, las tarjetas usan los datos publicados y el calendario completo conserva el orden existente, incluida la fila del GP destacado. La hora del destacado usa la zona efectiva; las fechas sin hora conservan el día publicado. Los estados de carga, datos parciales, vacío, error y cuota siguen distinguibles. | Temporadas real y controlada, cambio de zona y día, error y aspecto del estado parcial. |
| CA-03 | Una ruta válida ofrece pestañas Horarios, Tiempos y Puntos en móvil. `?section=timing` y `?section=points` abren la sección al compartir o recargar. Sin sección válida abre Horarios. La selección es operable con teclado, muestra foco visible y anuncia los estados. En escritorio las tres secciones siguen disponibles en secuencia. | Entrada directa, recarga, parámetros inválidos y recorrido con Tab, flechas y activación manual. |
| CA-04 | Horarios conserva agrupación por día local, zona, desfase y «Hora por confirmar», incluida QS cuando está publicada. Al entrar a Tiempos aparecen directamente Carrera → Q → Sprint → QS según el formato del GP. El bloque «QS · Parrilla del Sprint» comparte la consulta de Sprint y muestra las posiciones de salida publicadas. En Puntos se consultan Carrera y Sprint y se indica que Q y QS no otorgan puntos. En un GP sin sprint se muestran Carrera y Q. Ambas pestañas comparten datos por sesión. Una sesión con error o sin publicación no bloquea las demás. | GP real normal y con sprint, orden de parrilla distinto al de llegada, solicitudes solo a Ergast, datos parciales y reintento. |
| CA-05 | Entrar desde Carreras y volver mediante el navegador o el enlace devuelve a la misma temporada y al mismo enlace cuando sigue disponible, restaurando el desplazamiento una vez cargadas las filas. Una entrada directa vuelve a `/races?season=YYYY`. El retorno mantiene foco utilizable aunque haya desaparecido el GP de origen. | Ida y vuelta desde tarjeta destacada y tarjeta de lista, recarga directa y caso sin tarjeta de origen. |
| CA-06 | A 360 y 1280 px, en claro y oscuro y ES/EN, títulos, tarjetas, pestañas, controles y tablas son legibles. Las tablas anchas conservan desplazamiento interno. El shell mantiene su comportamiento al bajar/subir, acceso por teclado y respeto de áreas seguras y movimiento reducido. | Capturas, teclado, desplazamiento, estados de carga/error y verificación de desbordamiento. |
| CA-07 | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. Se registran casos reales y simulados, trazas y evidencia visual. | Pruebas junto a la funcionalidad y registro en `tasks.md`. |
| CA-08 | En Tiempos de Q, líneas horizontales rojas y rotuladas marcan los cortes después de los grupos que avanzaron a Q2 y Q3 cuando cada límite está respaldado por datos fiables. Se conserva el orden publicado. Un tiempo ausente, una respuesta parcial o una fase suspendida no se convierte por sí sola en un corte. Si falta evidencia, se informa qué corte no está confirmado. | Q con límites comprobables, filas sin tiempo, reclasificaciones, cortes no confirmados y contraste en ambos modos. |

## Decisiones de diseño

1. **GP destacado.** Tomar solo la temporada elegida. Priorizar un GP informado en curso y, en su ausencia, el próximo inicio confirmado de carrera. Mantener ese GP también en el calendario completo para conservar el orden y la navegación de la temporada.
2. **Detalle por pestañas.** Horarios por defecto y acceso directo a Tiempos y Puntos desde la URL. Cambiar de pestaña reemplaza la sección de la entrada actual para que Atrás vuelva al calendario. Quitar «Ver resultados» y cargar el contenido al entrar en móvil o al quedar visible en escritorio.
3. **Regreso.** Restaurar temporada, posición y foco del enlace de origen al volver desde un GP abierto en Carreras. Usar un enlace a la temporada como respaldo para enlaces directos o cuando la entrada de origen ya no está disponible.
4. **Tratamiento visual.** Tarjetas y encabezados tipográficos usando los temas ya validados. Para esta etapa, dejar galería, imágenes, campanas y logos para sus respectivos alcances. Mantener la navegación inferior móvil existente.
5. **Presentación de QS aprobada.** Mostrar «QS · Parrilla del Sprint» a partir de `SprintResults[].grid`. Mantener los tiempos de llegada en la tabla de Sprint. La parrilla puede reflejar sanciones y cambios posteriores a QS y carece de datos de fase. Los cortes SQ1/SQ2 quedan pendientes de una fuente de fases aprobada. [Detalle de GP en SectorTres](https://github.com/agusder95/SectorTres/blob/7bd3dd9e2de74727bc661891aac4a50ec179ca10/src/pages/GPDetailsPage.jsx)

## Aprobación

El usuario aprobó el alcance y los cambios de Detalle el 2026-12-22. Autorizó completar T01 y pidió revisar la recomendación de fuente y la regla de cortes antes de iniciar la implementación. Ver [plan](plan.md) y [tareas](tasks.md).

El usuario confirmó a Jolpica Ergast como única fuente directa del MVP, indicó usar SectorTres como referencia y ubicó el backend con OpenF1 en la fase posterior. Aprobó mostrar QS como parrilla del Sprint y dibujar las líneas rojas en Q solo cuando se puedan verificar los cortes. Autorizó implementar únicamente SPEC-010.
