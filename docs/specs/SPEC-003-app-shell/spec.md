# SPEC-003 — Shell, navegación y preferencias

- **Estado** Validated
- **Dependencia** SPEC-001, Validated
- **Requisitos** RF-06, RF-07 y RF-09. Accesibilidad, diseño mobile first e internacionalización del SDD.

## Objetivo

Dar a CronoGP una estructura común de navegación y un módulo de Ajustes que permita elegir idioma, zona horaria y apariencia. Dejar listas las rutas y los componentes compartidos que usarán las funcionalidades deportivas.

## Alcance

- Barra inferior en móvil y encabezado compacto en escritorio con Carreras, Campeonato y Ajustes. Navegación por URL, historial, enlaces profundos y estado de ruta activa.
- Páginas provisionales de Carreras, Campeonato y detalle de GP, con títulos y estados localizados. El detalle se abre por ruta y queda fuera de la navegación principal. Los enlaces desde un calendario real corresponden a SPEC-004/005.
- Ajustes funcionales para idioma español/inglés, zona horaria del dispositivo o zona elegida, paleta y modo de apariencia. Guardado local con degradación en memoria.
- Paleta base de CronoGP y seis paletas de escudería (Ferrari, Mercedes, McLaren, Red Bull, Aston Martin y Alpine), cada una con apariencia clara y oscura. Distintivo monocromo original generado localmente para cada escudería, con nombre visible y acento de color separado. La vista previa de Ajustes sirve para verificar el componente que usarán las futuras tablas.

## Fuera de alcance

Calendario, resultados, campeonatos y detalle deportivo con datos reales, cálculos de horarios de sesiones, cambios de contrato de SPEC-002, logotipos oficiales, publicación, instalación PWA, autenticación, sincronización y analítica.

## Criterios de aceptación

| ID | Requisito | Evidencia esperada |
|---|---|---|
| CA-01 | RF-07, rutas | Desde una carga directa, `/` abre Carreras. Navegar entre `/races`, `/championship` y `/settings` actualiza URL, título y sección activa. Atrás, adelante y recarga funcionan en desarrollo y en la vista previa del build. `/races/2023/1` abre el detalle provisional por enlace de prueba y mantiene Carreras como sección activa. Una URL desconocida o un detalle con parámetros inválidos muestran un estado localizado con regreso a Carreras. Las páginas provisionales comunican su disponibilidad sin mostrar datos simulados. |
| CA-02 | RF-07, responsive | A 360 px aparece la barra inferior y a 1280 px el encabezado superior compacto. A ambos lados del breakpoint aprobado sigue habiendo una sola navegación operable. Los tres destinos son visibles con texto, las áreas seguras se respetan y el contenido y los controles se pueden alcanzar sin quedar tapados ni producir desplazamiento horizontal involuntario. |
| CA-03 | RF-07, accesibilidad | La navegación se oculta al bajar y se muestra al subir según el umbral aprobado. Permanece visible al comienzo de la página, durante el foco dentro del menú y con movimiento reducido. Se puede tabular hasta la navegación oculta y recuperarla cuando obtiene foco. El enlace de salto, el foco visible, la sección activa y la navegación por teclado se verifican en ambos tamaños. |
| CA-04 | RF-06, idioma | En automático se resuelve el primer idioma compatible de la lista del navegador, con español como respaldo. Cambiar entre Español, English y Automático actualiza textos, etiquetas accesibles, títulos y `lang` sin recargar. Ambos catálogos tienen las mismas claves. La elección manual prevalece tras recargar. |
| CA-05 | RF-06, zona horaria | Automático usa una zona del dispositivo válida y recurre a UTC si falta. Ajustes permite elegir y volver a detectar una zona IANA o UTC; la selección manual persiste tras recargar. Una vista previa localizada identifica la zona elegida y formatea un mismo instante de forma distinta al cambiarla, sin alterar el instante original. SPEC-005 comprobará ese comportamiento sobre horarios deportivos. |
| CA-06 | RF-06, persistencia | Con almacenamiento disponible, recargar restaura idioma, zona, paleta y modo. Se prueban JSON corrupto, versión desconocida, un campo inválido junto a campos válidos y excepciones de lectura y escritura. La sesión sigue siendo operable en memoria y Ajustes informa cuando no puede guardar cambios para la próxima recarga. |
| CA-07 | RF-09, temas | Se pueden seleccionar las siete paletas y los modos Claro, Oscuro y Sistema. Sistema sigue la preferencia del dispositivo. Claro y Oscuro prevalecen sobre esa preferencia. Se prueban las 14 combinaciones efectivas con contraste WCAG AA para texto y elementos necesarios de controles y foco. La ruta activa es identificable también por un indicador distinto del color. |
| CA-08 | RF-09, distintivos | Una muestra reutilizable presenta las seis escuderías con identificador monocromo local, nombre visible y acento de equipo diferenciado. La identificación funciona sin color y sin peticiones externas de imágenes. Se comprueba una representación neutra con nombre visible para una escudería sin distintivo registrado. Las tablas reales reutilizarán este componente cuando se implementen. |
| CA-09 | Calidad | `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` salen con código cero. Se registran cantidad de pruebas, matriz visual y de contraste, navegación por teclado e historial, comportamiento de recarga y limitaciones de navegador. |

## Decisiones aprobadas

1. **Routing.** Añadir `react-router@8.5.5` en modo declarativo, con URLs estables en inglés independientemente del idioma visible. Aprobar `/races`, `/championship`, `/settings` y `/races/:season/:round`. Es la única dependencia directa nueva propuesta.
2. **Comportamiento del shell.** Usar un breakpoint de 768 px y cambiar la visibilidad al acumular 24 px de desplazamiento en la misma dirección. Mantener la navegación visible dentro de los primeros 24 px de la página, mientras contiene el foco y cuando se prefiera movimiento reducido.
3. **Preferencias e i18n.** Usar diccionarios tipados ES/EN, `Intl` del navegador y almacenamiento local. Idioma y zona arrancan en Automático con respaldos Español y UTC. Apariencia inicial con paleta base y modo Sistema. Aprobar el preview de hora en Ajustes y la conservación en memoria cuando el navegador impida guardar.
4. **Dirección visual.** Conservar CronoGP como nombre de trabajo para el shell y usar paletas originales con acentos de equipo, contrastes AA y distintivos tipográficos locales provisionales. La vista previa de Ajustes valida los distintivos en esta SPEC. La identidad final y los derechos de recursos oficiales quedan para su propia decisión.

## Aprobación y verificación

El usuario aprobó las cuatro decisiones el 2026-12-20 y autorizó implementar exclusivamente SPEC-003 tras verificar la instalación compatible. Los nueve criterios se verificaron el mismo día. El [plan](plan.md) define los límites de módulos y las [tareas](tasks.md) registran las evidencias.
