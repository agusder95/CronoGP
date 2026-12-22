# SPEC-008 — PWA versionada del MVP

- **Estado** Implemented · 2026-12-22 · pendiente de validación HTTPS externa
- **Dependencias** SPEC-001 a SPEC-007, SPEC-009 y SPEC-010, todas Validated.
- **Requisitos** RF-08 y NFR de fiabilidad, accesibilidad, privacidad, i18n y rendimiento. Conserva RF-06.
- **Referencia** SectorTres en `7bd3dd9` para manifiesto, iconos, versión en Ajustes y flujo de actualización. [Configuración PWA](https://github.com/agusder95/SectorTres/blob/7bd3dd9e2de74727bc661891aac4a50ec179ca10/vite.config.js) · [Ajustes](https://github.com/agusder95/SectorTres/blob/7bd3dd9e2de74727bc661891aac4a50ec179ca10/src/pages/SettingsPage.jsx)

## Objetivo y alcance

Permitir instalar CronoGP, identificar la versión en ejecución y actualizar una instalación existente sin perder idioma, zona horaria ni tema. Preparar la distribución estática para Cloudflare Pages y comprobar un cambio de versión real en el mismo origen. Para el MVP, la interfaz y Ajustes pueden abrir sin conexión después de una carga inicial exitosa. Los datos deportivos siguen viniendo de Jolpica Ergast directamente desde el navegador.

Quedan fuera del alcance los históricos offline, las notificaciones, la sincronización en segundo plano, el backend en vivo, los cambios en features deportivas y los distintivos de escuderías.

## Criterios de aceptación

| ID | Criterio | Evidencia esperada |
|---|---|---|
| CA-01 | Desde HTTPS, Chromium instala CronoGP con nombre e icono propios y la abre como app independiente en Carreras. El ID y el alcance se conservan al cambiar de versión. | DevTools y apertura de la app instalada. Manifiesto válido, iconos PNG de 192 y 512 px, e icono adaptable verificado. |
| CA-02 | Ajustes muestra la versión de la compilación que está ejecutándose, incluso sin red. La versión coincide con el artefacto identificado para ese release. | Comparar Ajustes y artefacto de los builds A y B, también mientras B espera y al recargar offline. |
| CA-03 | Con B disponible, la instalación de A informa que hay una actualización y ofrece «Actualizar» y «Más tarde», en ES/EN y por teclado. Mientras B espera sigue ejecutándose A. Después de aceptar, las ventanas afectadas recargan una vez en la ruta y parámetros que tenían, muestran B y conservan las preferencias guardadas. | A → B en el mismo origen HTTPS sin limpiar datos, desde la versión instalada y con dos ventanas. Capturar estado de espera y comprobar versión, URL, preferencias y recargas. |
| CA-04 | Después de cargar e instalar con red, la interfaz y Ajustes se pueden abrir y recargar offline, incluso desde rutas válidas del calendario y Detalle. La app distingue la falta de conexión de una consulta sin resultados y puede reintentar al recuperar la red. | Arranque offline con worker activo, ruta profunda con parámetros, flujo de volver a conectar y control con navegador limpio sin carga previa. |
| CA-05 | El worker precachea recursos propios de la versión. La app consulta únicamente Jolpica Ergast para datos deportivos. Al fallar la API, los estados de error, cuota y respuesta vacía siguen siendo distintos. Un fallo instalando B conserva A operativa y las preferencias. | Cache Storage, Network y simulaciones de fallo de un asset de instalación, desconexión y respuesta 429. |
| CA-06 | El artefacto estático sirve rutas profundas, manifiesto, worker y recursos con HTTP, tipos y directivas de caché coherentes. El HTML, el worker y el manifiesto se revalidan. Un recurso de build inexistente devuelve HTTP 404. | Revisión local de `dist/` y del origen HTTPS autorizado. Prueba de dos publicaciones en el mismo origen y de CORS de Jolpica desde allí. |
| CA-07 | Pasan `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. Se documentan el artefacto, la versión, las pruebas de instalación y actualización, y los pasos de publicación y reversión. | Salidas de los comandos, matriz A/B y registro de la revisión previa al release. |

## Decisiones aprobadas

1. **Versión.** Empezar en `0.1.0` y tomar SemVer de `package.json` como única fuente. Incorporarla al build y mostrarla en Ajustes. El identificador del artefacto vincula la versión con la revisión publicada.
2. **Instalación e identidad.** Nombre e iconos propios de CronoGP, `id: '/'`, inicio en `/races`, alcance `/` e instalación nativa del navegador. Validar Chromium de escritorio y Android si hay dispositivo disponible. El dominio y la cobertura móvil real se registran antes de publicar.
3. **Worker y actualización.** Usar `vite-plugin-pwa@2.0.0` como dependencia de desarrollo, verificada en T01. Generar un solo worker y actualizar por aviso. Aceptar una actualización recarga una vez la app y sus otras ventanas abiertas. El aviso lo indica y se puede posponer.
4. **Offline.** Guardar la interfaz y recursos propios del build. Calendario, resultados y clasificaciones consultan la API por red. Una conexión caída muestra un aviso y permite reintentar, sin guardar respuestas deportivas en Cache Storage.
5. **Publicación.** Preparar Cloudflare Pages con `dist/`. Proponer integración Git con control de despliegues de producción y promoción bajo aprobación explícita. Acordar el origen HTTPS para probar A → B y confirmar el dominio público antes de promover el artefacto.

## Aprobación

El usuario aprobó el 2026-12-22 las cinco decisiones, autorizó T01 y la implementación exclusiva de SPEC-008 si la compatibilidad se demuestra. Solicitó autorización previa para cualquier despliegue. T06 y T07 conservan esa condición.

La implementación local y los resultados de instalación A → B están en [Evidencia](tasks.md). La verificación de Cloudflare Pages y el despliegue siguen pendientes.
