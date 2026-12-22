# ADR 0005 — PWA versionada y actualización bajo demanda

- **Estado** Aprobado · 2026-12-22
- **Referencia** [SPEC-008](../../specs/SPEC-008-versioned-pwa/spec.md)

## Contexto

CronoGP necesita una instalación persistente y una versión que corresponda al código cargado. SectorTres aporta el flujo de instalación y el aviso de actualización. El MVP opera como sitio estático y consulta Jolpica Ergast directamente.

## Decisión

- Usar `vite-plugin-pwa@2.0.0` para generar un manifiesto y un worker. Registrar ese worker una vez al iniciar el build de producción. Mantener el ID y el alcance `/` y abrir desde `/races`.
- Obtener la versión de `package.json` al compilar y mostrarla en Ajustes. Registrar el commit y la huella del artefacto al publicar.
- Precargar los recursos propios de cada build. Usar la interfaz de la versión activa para navegar offline y conservar las preferencias locales. Las consultas deportivas usan el transporte directo vigente.
- Dejar que la versión nueva espere hasta la confirmación de una ventana o hasta que cierren las ventanas controladas por la anterior. Al confirmar, esperar el cambio de controlador antes de recargar una vez las ventanas abiertas.
- Entregar `dist/` en Cloudflare Pages con control de ramas. Autorizar cada despliegue externo y verificar una transición entre versiones en el mismo origen HTTPS.

## Alternativas y consecuencias

La recarga automática se descartó porque podría interrumpir una consulta. Una caché persistente de resultados exigiría mostrar su antigüedad y una política adicional de actualización y caducidad. El shell offline muestra el estado de conexión y las respuestas deportivas mantienen sus estados disponibles, vacíos o de error.

La actualización depende de que el nuevo precache termine antes de reemplazar la versión anterior. Una carga incompleta preserva el worker activo. La reversión se valida conservando el almacenamiento de la instalación. [Ciclo de vida de Workbox](https://developer.chrome.com/docs/workbox/service-worker-lifecycle/)
