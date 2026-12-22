# Plan — SPEC-008

- **Estado** Implemented · 2026-12-22 · pendiente de validación HTTPS externa
- **Riesgo** Medio por el ciclo de actualización de la instalación, la caché HTTP y el uso de un origen compartido por varias ventanas.

## Referencia y enfoque

SectorTres configura `vite-plugin-pwa` con `registerType: 'prompt'`, manifiesto, iconos de 192/512 px y una política `NetworkFirst` para Jolpica. La versión que se muestra en Ajustes se obtiene de `changelog.json`. El repositorio también contiene un worker manual en `public/sw.js`. CronoGP propone el manifiesto generado y el aviso de actualización, con un único registro, versión del build activo y caché de recursos propios. [Vite de SectorTres](https://github.com/agusder95/SectorTres/blob/7bd3dd9e2de74727bc661891aac4a50ec179ca10/vite.config.js) · [Worker del repo](https://github.com/agusder95/SectorTres/blob/7bd3dd9e2de74727bc661891aac4a50ec179ca10/public/sw.js)

`vite-plugin-pwa@2.0.0` declara Vite 8 y Node ≥20.19.0. T01 comprobó Vite 8.4.4, Node 26.13.1, pnpm 11.25.0 y Workbox 7.4.1 en dos builds aislados. TypeScript mantiene el chequeo estricto del código y activa `skipLibCheck` para las declaraciones de dependencias, porque las declaraciones publicadas del plugin incluyen tipos del generador de iconos opcional y Workbox declara eventos del contexto del worker. Los iconos se generaron a partir del distintivo vectorial existente. [Metadatos del plugin](https://raw.githubusercontent.com/vite-pwa/vite-plugin-pwa/v2.0.0/package.json) · [Actualización por aviso](https://vite-pwa-org.netlify.app/guide/prompt-for-update.html)

## Contratos y arquitectura

- **Versión e identidad.** Vite inyecta el SemVer de `package.json` al compilar. Ajustes recibe la versión desde la composición en `app`. El nombre del proyecto, `id`, `scope` y la URL de instalación permanecen estables. Verificar que el worker detecta un cambio de bundle aunque los recursos públicos con nombre fijo se conserven. Registrar cada artefacto por versión y revisión de origen. [Instalabilidad y manifiesto](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
- **Actualización.** Generar el worker en producción y registrar desde un solo punto, sin efecto duplicado en React Strict Mode. Mantener la versión activa hasta que se complete el precache de B y el usuario acepte o cierre todas las ventanas controladas. Tras aceptar, activar B y esperar el cambio de controlador antes de recargar. Evitar que el primer registro o un evento duplicado cause recargas. Mantener preferencias y URL. Probar dos ventanas del mismo origen, falta de red durante la descarga y activación fallida. [Ciclo de vida del worker](https://developer.chrome.com/docs/workbox/service-worker-lifecycle/)
- **Caché.** Usar precache de los recursos emitidos con revisión y fallback de navegación al HTML de la versión activa para rutas SPA. Excluir peticiones de API, manifiesto y worker del fallback de navegación. Eliminar solo precaches obsoletos administrados por CronoGP una vez activa la versión nueva. Las peticiones de Jolpica siguen por red, con los estados y controles del adaptador vigente. Probar offline con el transporte real del navegador y sin datos falsos.
- **Hosting.** `pnpm build` genera `dist/` para Pages. Verificar `Cache-Control` del HTML de entrada recibiendo una ruta SPA directa, del archivo de worker estable y del manifiesto. Para assets con huella de contenido, conservar caché larga si las cabeceras y la entrega de 404 de assets se verifican. Con integración Git, comprobar controles de ramas y fijar Node/pnpm al toolchain de CronoGP antes de autorizar un despliegue. Ensayar A → B en el mismo origen HTTPS, con el mismo alcance y perfil de navegador. Dos previews con hostnames diferentes sirven para aislar builds. La evidencia de actualización requiere un origen común. Documentar y ensayar la reversión de un artefacto sin limpiar el almacenamiento del navegador. [Entrega estática de Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Cabeceras](https://developers.cloudflare.com/pages/configuration/headers/) · [Controles de ramas](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)

## Archivos, asignaciones y verificación

| Área | Cambios previstos |
|---|---|
| Build e identidad | `vite.config.ts`, `package.json`, `pnpm-lock.yaml`, `index.html`, iconos de CronoGP en `public/`, declaraciones de tipos si el build las requiere. |
| Ciclo de actualización | Registro y aviso en `src/app/`, estilos acotados en el shell y mensajes en `src/shared/i18n/catalog.ts`. Las features reciben sus valores desde sus entradas públicas. |
| Ajustes | Versión en `src/features/settings/ui/SettingsPage.tsx` y estilos locales. Mantener el almacenamiento actual de preferencias. |
| Release | `public/_headers` y tratamiento de assets inexistentes si lo requiere el ensayo de Pages, controles de build y un procedimiento de release en documentación. |

La orquestación conserva el control del contrato de build y release. Solo se considera apoyo puntual de frontend o QA si la complejidad observada lo justifica. `ponytail` y `vercel-react-best-practices` orientan la elección de un único worker y del mínimo estado compartido. `frontend-design` y `ui-taste` se aplican a la versión en Ajustes, al aviso de actualización y al flujo de instalación.

La [guía de publicación](../../release-pwa.md) define las pruebas en Pages y la reversión. La [decisión de arquitectura](../../architecture/adr/0005-pwa-versionada.md) registra caché, actualización y distribución. La [evidencia local](tasks.md) documenta perfiles, versiones, preferencias, fallos y el acceso a Ergast. T06 repite la instalación y A → B en el origen HTTPS que autorice el usuario.
