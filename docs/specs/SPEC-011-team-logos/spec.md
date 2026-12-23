# SPEC-011 — Logos monocromos de escuderías en tablas

- **Estado** Validated en localhost · licencia pendiente antes de publicar
- **Requisito** RF-09. Conserva los resultados, puntos, posiciones y cortes de RF-04 y RF-05.
- **Dependencias** SPEC-002, SPEC-006, SPEC-007, SPEC-009 y SPEC-010. La verificación de assets instalados usa la PWA local de SPEC-008. Puede avanzar con T06 y Cloudflare pendientes.
- **Referencia** [Diseño móvil](../../design/mobile-reference.md) y [SDD](../../SDD.md).

## Alcance

Mostrar el logo monocromo local de la escudería junto a su nombre y color de equipo en Campeonato (Pilotos y Constructores) y en Detalle (Carrera, Q, Sprint, parrilla de QS y Puntos de Carrera y Sprint). Un logo representa la escudería publicada para esa fila y su contexto deportivo. Los logos de Ajustes, las paletas, la navegación y el despliegue quedan fuera de la entrega. El MVP sigue ejecutándose en `localhost` y las tablas consultan Jolpica Ergast directamente desde el frontend.

## Criterios de aceptación

| ID | Criterio | Evidencia esperada |
|---|---|---|
| CA-01 | Las filas de las tablas indicadas muestran, cuando hay un logo aprobado para el equipo y la temporada, el asset monocromo local junto al nombre visible y su acento de equipo. El distintivo tabular carece de iniciales. | Caso por tabla, con GP normal y GP sprint. Trazas de los assets al mismo origen. |
| CA-02 | Constructores usa el constructor de la fila. Detalle usa el constructor publicado para esa sesión y QS conserva el constructor de la respuesta de Sprint. Pilotos muestra las escuderías que Jolpica publica para el piloto en el corte consultado, conservando el orden de la respuesta y eliminando duplicados por ID. | Temporadas distintas, piloto con varios equipos, registros duplicados y datos de constructor ausentes o incompletos. |
| CA-03 | Si el logo específico falta, es ambiguo o falla al cargar, se usa `generic.png` junto al nombre publicado. Si faltan los datos del equipo, se usa el texto localizado «Escudería sin confirmar». Se conservan la fila, los puntos y la clasificación. | Casos de error y de equipo sin cobertura. Verificar que el logo específico corresponde al constructor de la fila y a la temporada. |
| CA-04 | El logo se reconoce en claro y oscuro y el acento pertenece a la escudería de la fila. El nombre identifica al equipo por sí mismo y se anuncia una sola vez. A 360 y 1280 px los nombres largos y las listas de equipos se ajustan sin desbordar la página. | Validación de contraste, nombres accesibles ES/EN y tablas con varios constructores. |
| CA-05 | El build local sirve los PNG del inventario desde el mismo origen y los incluye en el precache. Antes de publicar se verifica la procedencia, titularidad y permiso de distribución de cada archivo. | Inventario, build local y permisos documentados para publicación. El precache contiene únicamente recursos propios. |
| CA-06 | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. La implementación reutiliza las consultas existentes y conserva los valores deportivos. | Pruebas de normalización y presentación, inspección del build y trazas locales. |

## Decisiones aprobadas

1. **Procedencia y cobertura.** Usar en localhost los PNG aportados por el usuario. Verificar procedencia y licencia antes de publicar. Empezar por las seis escuderías de SPEC-009 y ampliar por cobertura documentada. Usar `generic.png` si falta el logo específico y conservar el nombre visible.
2. **Alcance y pilotos con varios equipos.** Aplicar los distintivos en ambas tablas de Campeonato y todas las tablas deportivas de Detalle. Mostrar todos los constructores válidos publicados en la fila de Pilotos. En Puntos, ubicar el distintivo bajo el nombre del piloto para conservar la estructura de columnas.
3. **Identidad y fallos.** Resolver mediante `constructorId` y temporada. Autorizar equivalencias o variantes solo con evidencia del proveedor y del inventario gráfico. Usar texto visible cuando la identidad o el logo sean inciertos.
4. **Formato y presentación.** Usar PNG monocromos locales desde `src/assets/logos-f1/white/`, con el tono ajustado al tema claro u oscuro y un acento separado para el logo específico. Mantener visible el nombre y tratar el dibujo como decorativo para lectores de pantalla.

## Aprobación

El usuario aprobó las cuatro decisiones y luego autorizó usar los PNG aportados para implementar sólo SPEC-011 en localhost. La licencia se verifica antes de publicar. [ADR 0006](../../architecture/adr/0006-logos-locales-escuderias.md) · [Inventario y evidencia](asset-inventory.md)
