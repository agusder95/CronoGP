# ADR 0004 — Distribución centralizada de datos post-MVP

- **Estado** Propuesto para después del MVP · 2026-12-22
- **Referencia** [Roadmap](../../ROADMAP.md) y [proveedor del MVP](0001-proveedores-de-datos.md)

## Contexto

La PWA versionada consume Jolpica Ergast directamente durante el MVP. Para mostrar un GP en vivo, la siguiente fase centralizará la conexión al proveedor y distribuirá el estado a los usuarios conectados (fan-out).

## Diseño propuesto

- **Históricos.** El backend consulta Jolpica Ergast para calendario, resultados y campeonatos. Comparte caché y revalidación entre clientes. El mantenedor estima que los datos suelen estar disponibles dentro de las 24 horas posteriores a cada sesión. Comprobar la publicación real antes de promover resultados a históricos y conservar la procedencia del dato. [Respuesta del mantenedor de Jolpica](https://github.com/jolpica/jolpica-f1/discussions/267)
- **GP en vivo.** El backend mantiene una conexión de ingesta WebSocket autenticada a OpenF1 y recibe eventos, tiempos y telemetría. Valida y normaliza los mensajes por GP, sesión y piloto y mantiene el estado actual de la carrera. OpenF1 requiere suscripción para datos en tiempo real. La aplicación recibe datos normalizados del backend y las credenciales de OpenF1 se gestionan del lado servidor. [Autenticación y streaming de OpenF1](https://openf1.org/auth.html)
- **Distribución y recuperación.** Enviar a cada cliente una instantánea del estado y luego actualizaciones con secuencia propia. Si el cliente detecta un salto o se reconecta, puede pedir una nueva instantánea. Ante una desconexión de OpenF1, marcar el estado como desactualizado, reconectar con espera progresiva y recuperar por REST lo que la fuente permita. Reconciliar mensajes duplicados o fuera de orden y conservar un estado de datos parciales cuando haya huecos.
- **Traspaso a histórico.** Al terminar una sesión, mantener el último estado de OpenF1 identificado como provisional mientras se verifica la publicación en Jolpica. Cuando el histórico esté disponible, usarlo como referencia para los resultados y puntos publicados.

## Pendientes para la SPEC post-MVP

Verificar licencia y condiciones de redistribución, plan y cuotas de OpenF1, cobertura de recuperación por REST, correspondencia de IDs entre proveedores, transporte hacia la PWA, persistencia, capacidad y costos. Fijar criterios para reconexión, saltos de secuencia, conciliación y cambio de fuente.
