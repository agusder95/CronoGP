# SPEC-006 — Resultados, tiempos y puntos por GP

- **Estado** Validated
- **Dependencias** SPEC-002 y SPEC-005, ambas Validated
- **Requisitos** RF-02, RF-04 y RF-05 para los puntos de cada sesión. Accesibilidad, internacionalización y fiabilidad del SDD.

## Objetivo y alcance

Consultar la clasificación de una sesión, sus tiempos publicados y los puntos de cada piloto desde el detalle del Gran Premio. Conservar la identidad del GP, los horarios locales y el enlace de vuelta a Carreras.

- **Tiempos** muestra la clasificación de carrera, clasificación o sprint. Incluye posición, piloto y escudería. Carrera y sprint muestran vueltas, tiempo total, diferencia, estado y mejor vuelta del piloto cuando estén publicados. Clasificación muestra Q1, Q2 y Q3.
- **Puntos** muestra los puntos publicados por piloto para la carrera o sprint seleccionada. La clasificación indica que esa sesión no otorga puntos. Se conserva el orden de clasificación de la sesión.
- Las prácticas y la clasificación sprint siguen visibles en Horarios cuando estén publicadas. Su disponibilidad de resultados se explica junto al selector.

Quedan fuera la cobertura de resultados de prácticas y clasificación sprint, el cronometraje en vivo, las vueltas individuales, el cálculo de puntos, el total combinado del fin de semana, los puntos por constructor y los acumulados de campeonato de SPEC-007. Se reutiliza Jolpica como proveedor adoptado.

## Criterios de aceptación

| ID | Criterio | Evidencia esperada |
|---|---|---|
| CA-01 | Desde `/races/:season/:round`, Horarios y la navegación de SPEC-005 siguen operables. Tras pedir resultados, Carrera es la selección inicial. El mismo selector controla Tiempos y Puntos. Sprint se ofrece si Horarios publica sprint o clasificación sprint. Un GP sin evidencia de sprint no dispara esa consulta. | GP normal y sprint, entrada directa y regreso al calendario. |
| CA-02 | Tiempos muestra filas por posición publicada, con desempate por orden de origen. Conserva los códigos y estados de clasificación informados. Diferencia tiempo total, diferencia y mejor vuelta. Clasificación muestra Q1, Q2 y Q3 publicadas con precisión de milisegundos. Los campos ausentes se distinguen de cero. | Muestras reales y pruebas de empate, Q3 ausente, piloto doblado, retiro y descalificación. |
| CA-03 | Puntos identifica la sesión activa y muestra `eventPoints` por piloto, incluidos cero y fracciones cuando existan. Los campos sin dato muestran «Sin dato». En clasificación, muestra «Esta sesión no otorga puntos» sin tabla de ceros. | Carrera y sprint con datos reales. Fracciones, cero y ausencia con datos controlados. |
| CA-04 | La carga, la ausencia de publicación, la cobertura fuera de alcance y el error se distinguen. En una respuesta parcial se conservan las filas utilizables y se advierte que están incompletas. El reintento es manual, respeta `retryAt` y conserva las últimas filas válidas si falla. Una respuesta pendiente de otro GP o sesión no se publica en la vista activa. | Pruebas controladas de carga, vacío, parcial, cuota, fallo, reintento y navegación rápida. |
| CA-05 | Abrir el GP sin pedir resultados genera cero consultas de resultados. Activar una sesión con una sola página genera una consulta para ambos bloques. Volver a una sesión completa en la misma visita o cambiar preferencias con la vista montada genera cero solicitudes adicionales. Una actualización manual consulta solo la sesión activa y respeta la cuota. | Traza en Chromium y pruebas del flujo. Para respuestas paginadas se registra una consulta por página necesaria. |
| CA-06 | Selector y recuperación funcionan por teclado. Las tablas tienen título, encabezados y foco visible. A 360 px y en escritorio se pueden leer todas las columnas en ES/EN y claro/oscuro sin desbordar la página. El desplazamiento horizontal, si hace falta, queda dentro de cada tabla. Horarios conserva el foco y la navegación existentes. | Capturas y comprobación de teclado y estados en Chromium. |
| CA-07 | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. Se registran trazas, capturas y límites de cobertura, distinguiendo consultas reales y pruebas controladas. | Trazabilidad en `tasks.md` y recibo visual local. |

## Decisiones aprobadas

1. **Cobertura y proveedor.** Usar el adaptador Jolpica existente para Carrera, Clasificación y Sprint. Informar la disponibilidad para prácticas y clasificación sprint junto al selector. Ofrecer Sprint cuando la agenda tenga evidencia de ese formato. OpenF1 queda como fuente evaluada.
2. **Tiempos y orden.** Mostrar posición, piloto y escudería en orden de clasificación. Carrera y Sprint añaden vueltas, tiempo total, diferencia, estado y mejor vuelta publicada. Clasificación usa Q1, Q2 y Q3. Conservar los códigos publicados y el orden de origen en empates, sin inferir una posición, motivo o tiempo.
3. **Puntos.** Mostrar puntos por piloto de la sesión seleccionada, con cero real y fracciones. Mostrar ausencia como «Sin dato» y explicar que Clasificación no otorga puntos. Reservar acumulados y constructores para SPEC-007.
4. **Interacción y carga.** Mantener las tres secciones del detalle. Activar con «Ver resultados», arrancar en Carrera y compartir un selector nativo y una carga entre Tiempos y Puntos. Reutilizar resultados completos en memoria durante la visita y ofrecer actualización o reintento manual. Presentar tablas con desplazamiento interno en móvil.

## Aprobación

El usuario aprobó las cuatro decisiones el 2026-12-21 y autorizó implementar exclusivamente SPEC-006 si T01 confirma las cuatro consultas en Chromium. El [plan](plan.md) y las [tareas](tasks.md) registran la ejecución.

Validada el 2026-12-21. Las cuatro consultas reales de T01 respondieron con datos. Se completó la verificación de Tiempos y Puntos en Chromium y pasaron los cuatro controles locales. El campeonato acumulado sigue en SPEC-007.
