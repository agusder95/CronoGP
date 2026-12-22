# SPEC-009 — Paletas de escudería y vista previa

- **Estado** Validated
- **Dependencias** SPEC-003 Validated. Carreras, Detalle y Campeonato son superficies de regresión.
- **Requisitos** RF-06 y RF-09. Accesibilidad visual, navegación por teclado e internacionalización del SDD.

## Objetivo y alcance

Que cada escudería tenga un tema reconocible en claro y oscuro y que Ajustes permita ver cómo se aplica antes de salir de la pantalla.

- Ampliar Ferrari, Mercedes, McLaren, Red Bull, Aston Martin y Alpine. Cada combinación cambia fondo, paneles y controles respecto de CronoGP base. Bordes, acento, selección activa y texto sobre acento se ajustan a cada combinación. La identidad se expresa también mediante nombre y distintivo local.
- Añadir en **Ajustes → Apariencia** una vista previa compacta de la combinación activa con fondo, una tarjeta de muestra y un estado seleccionado. La muestra indica el modo efectivo y, cuando corresponda, que lo controla el sistema. Conserva los controles actuales de modo y paleta.
- Aplicar la paleta a través de los tokens CSS del proyecto. El diseño móvil de Carreras y Detalle, rutas, datos deportivos, nuevos equipos, logos, notificaciones y tema de instalación PWA quedan fuera de esta entrega.

## Criterios de aceptación

| ID | Criterio | Evidencia esperada |
|---|---|---|
| CA-01 | Las seis escuderías tienen variantes claro y oscuro. En cada modo las combinaciones de fondo, panel y control son distinguibles entre escuderías y frente a la base. Cada variante aporta tratamiento coherente de borde, acento, selección y texto sobre acento. CronoGP base conserva sus valores visuales actuales. | Matriz de siete paletas por dos modos y revisión comparativa de los roles. |
| CA-02 | La vista previa de Ajustes muestra nombre, modo efectivo, fondo, panel, texto principal y secundario, borde y estado seleccionado. Usa los mismos tokens que la aplicación y se actualiza en la misma interacción que los radios. La muestra carece de controles ficticios que puedan recibir foco. | Verificación DOM y visual de las transiciones entre paletas, modos y Sistema. |
| CA-03 | Claro y Oscuro aplican inmediatamente y persisten al recargar. Sistema sigue el modo del dispositivo, incluso si cambia con la vista montada. Los datos de preferencias anteriores se leen con los mismos IDs. Si falla el almacenamiento, los cambios se aplican durante la sesión y se conserva el aviso existente. | Pruebas controladas de preferencias y recorrido en Chromium con recarga y cambio de modo del sistema. |
| CA-04 | En las 14 combinaciones, el texto normal alcanza 4,5:1 sobre los fondos donde se usa. Bordes necesarios, selección y foco visible alcanzan 3:1 contra los colores adyacentes. Los estados del GP, el foco y la selección se distinguen mediante etiquetas o indicadores además del color. | Pruebas de contraste sobre tokens y comprobaciones en navegador sobre colores CSS compuestos en controles y estados reales. |
| CA-05 | En Carreras, Detalle, Campeonato y Ajustes, botones, navegación, tablas y avisos conservan jerarquía y legibilidad a 360 y 1280 px. La vista previa y los radios son legibles en ES/EN. Cambiar apariencia no altera la ruta, las selecciones deportivas ni el conteo de solicitudes de una vista que sigue montada. | Capturas y recorrido con teclado y temas representativos. Trazas de red mientras cambian las preferencias. |
| CA-06 | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. Se conservan la matriz de contraste, la evidencia visual y los límites verificados. | Resultados en `tasks.md` y recibo visual local. |

## Decisiones aprobadas

1. **Cobertura.** Ampliar las seis escuderías actuales en claro y oscuro, con CronoGP base como referencia estable, sin sumar escuderías ni cambiar sus IDs.
2. **Intensidad.** Usar tintes moderados en fondo, tarjetas y controles, con más presencia en selección y acentos. Reservar la legibilidad del texto, foco y avisos para sus propios roles semánticos.
3. **Vista previa.** Mostrar una única muestra viva de la combinación activa, debajo de los selectores existentes. La selección se sigue aplicando al instante. En Sistema, indicar si la apariencia efectiva es clara u oscura.
4. **Verificación.** Medir contraste para las 14 combinaciones, revisar visualmente una matriz de las seis escuderías en ambos modos y comprobar pantallas reales a 360 y 1280 px con variantes representativas.

## Aprobación

El usuario aprobó las cuatro decisiones el 2026-12-21 y autorizó implementar exclusivamente SPEC-009 tras completar T01. Ver [plan](plan.md) y [tareas](tasks.md).

Validada el 2026-12-21. Se verificaron las 14 combinaciones de paleta y modo, la vista previa, la persistencia y las cuatro pantallas consumidoras. Sistema y el bloqueo de almacenamiento se comprobaron con servicios inyectados.

## Corrección cromática posterior

El usuario pidió rehacer los colores tras compartir la guía visual. Para esta revisión, la base de CronoGP adopta los neutros fríos y el rojo de la referencia. Se mantienen las siete identidades y las dos apariencias. Los colores de la referencia se conservan en las muestras de Ajustes y en la identificación del equipo. Los roles de texto, foco y selección usan variaciones con contraste comprobado.
