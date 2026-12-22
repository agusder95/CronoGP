# SPEC-005 — Detalle del GP y horarios locales

- **Estado** Validated
- **Dependencias** SPEC-002, SPEC-003 y SPEC-004, todas Validated
- **Requisitos** RF-02 para la entrada y la estructura del detalle. RF-03 para horarios locales. Accesibilidad, internacionalización, fiabilidad y diseño mobile first del SDD.

## Objetivo

Abrir un Gran Premio desde Carreras o mediante un enlace directo y consultar cuándo comienza cada sesión en la zona horaria elegida en CronoGP. Distinguir claramente una hora publicada, una fecha sin hora y un dato que todavía falta.

## Alcance

- Detalle en `/races/:season/:round` con nombre del GP, circuito, temporada y ronda. Enlace a Carreras con esa temporada seleccionada.
- Agenda de entrenamientos libres, clasificación, clasificación sprint, sprint y carrera según las sesiones publicadas. Horarios organizados por día local, con zona visible y desfase UTC de cada inicio.
- Tres secciones de detalle. Horarios usa datos reales. Tiempos y Puntos explican que sus datos estarán disponibles en una entrega posterior, correspondiente a SPEC-006.
- Estados de carga, GP sin datos, respuesta parcial, error y reintento manual. Compatibilidad con el shell, ES/EN y los temas aprobados.

## Fuera de alcance

Tiempos, resultados y puntos reales, nuevos estados del GP, horarios en directo, cálculo de finales de sesión, fuentes adicionales, una preferencia de zona exclusiva del detalle, caché persistente y publicación.

## Criterios de aceptación

| ID | Requisito | Evidencia esperada |
|---|---|---|
| CA-01 | RF-02, entrada y salida | Desde Carreras, carga directa o recarga, un enlace válido muestra el GP correspondiente a temporada y ronda. La selección Carreras se mantiene activa. El enlace explícito de vuelta lleva a `/races?season=YYYY` y Atrás conserva el historial del navegador. Una temporada fuera de 2023–año UTC vigente o una ronda inválida no disparan consulta. |
| CA-02 | RF-02, respuesta | Carga, GP sin datos publicados y error son distinguibles. Si la respuesta es parcial, se conserva la identidad y los horarios válidos con un aviso localizado. El reintento respeta `retryAt`. Una navegación a otro GP cancela la petición anterior o ignora su resolución tardía. |
| CA-03 | RF-02, agenda | Un GP normal y uno con sprint muestran las sesiones publicadas con nombres localizados y sin duplicados. Los inicios con hora se ordenan por instante y se agrupan por su día en la zona efectiva. Las sesiones con fecha sola conservan el día publicado, indican «Hora por confirmar» y quedan después de los inicios confirmados del mismo día. Si no hay sesiones utilizables, Horarios muestra un estado vacío. |
| CA-04 | RF-03, zona e integridad | La zona efectiva aparece junto a Horarios. Una hora publicada incluye su desfase UTC para ese instante y su `dateTime` conserva el instante UTC original. Cambiar la zona mientras el detalle está montado actualiza horas, días y grupos sin otra solicitud de datos. Se verifica un cambio de día, el salto de primavera y dos horas locales iguales con desfases distintos al terminar el horario estacional. |
| CA-05 | RF-02, disponibilidad | Horarios, Tiempos y Puntos son secciones semánticas. Tiempos y Puntos presentan un estado de disponibilidad explícito. Abrir el detalle no dispara peticiones de resultados ni presenta tiempos o puntos inventados. |
| CA-06 | Accesibilidad y visual | A 360 px y en escritorio son legibles título, zona, horas, estados y enlaces, en claro y oscuro. Se conserva foco visible y navegación por teclado. Los avisos usan una región de estado estable, y el reintento deja un destino de foco utilizable. Las fechas, textos y etiquetas se verifican en ES/EN y se mantienen los nombres propios. |
| CA-07 | Calidad | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. Chromium verifica un GP normal, otro con sprint, una navegación rápida y un escenario de horario incompleto. En las muestras de una página se registra una consulta por carga de GP. Se conservan las capturas, estados probados y límites de cobertura. |

## Decisiones aprobadas

1. **Ruta y fuente.** Conservar `/races/:season/:round` y usar el adaptador de detalle de Jolpica validado en SPEC-002. Alinear las temporadas con Carreras y volver mediante un enlace a la misma temporada, incluso al abrir directamente un GP.
2. **Zona, fechas y orden.** Usar la zona de Ajustes como única preferencia. Mostrar día y hora locales, además del desfase UTC del inicio. Conservar las fechas sin hora como días publicados, con «Hora por confirmar». Mantener el acceso a Ajustes junto a la zona activa.
3. **Jerarquía y secciones.** Dar prioridad a la agenda con encabezados por día. Mostrar Tiempos y Puntos como secciones de disponibilidad para SPEC-006. La cabecera identifica el GP con nombre, circuito, temporada y ronda usando el sistema visual existente.
4. **Recuperación y presupuesto.** Consultar bajo demanda, conservar los datos válidos ante respuestas parciales y ofrecer reintento manual sujeto a cuota. Aplicar la zona en presentación y evitar peticiones adicionales por cambio de idioma o zona con la vista montada.

## Aprobación y verificación

El usuario aprobó las cuatro decisiones el 2026-12-21 y autorizó implementar exclusivamente SPEC-005 si T01 confirma un GP normal y uno con sprint en Chromium. El [plan](plan.md) y las [tareas](tasks.md) registran la ejecución.

Validada el 2026-12-21. Los controles locales pasaron con pnpm 11.25.0 y Chromium confirmó el detalle de Baréin y Azerbaiyán 2023, la navegación y la recuperación. Los casos de horario incompleto, cancelación y cuota se comprobaron con datos de prueba. Tiempos y Puntos quedan pendientes de SPEC-006.
