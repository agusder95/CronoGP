# ADR 0002 — Routing, idioma y preferencias

- **Estado** Aprobado
- **Fecha** 2026-12-20
- **Referencia** [SPEC-003](../../specs/SPEC-003-app-shell/spec.md)

## Contexto

La SPA necesita navegación con historial, enlaces directos y un shell común. Idioma, zona y tema se resuelven desde el dispositivo o desde las elecciones del usuario, disponibles al recargar en el mismo navegador.

## Decisión

Usar `react-router@8.5.5` en modo declarativo con `BrowserRouter`. Las URLs `/races`, `/races/:season/:round`, `/championship` y `/settings` se conservan al cambiar de idioma.

Usar catálogos tipados Español e Inglés e `Intl` para fechas y zonas. Ajustes posee el contrato de preferencias; la composición en `app` inyecta los adaptadores del navegador. Se guarda un registro `cronogp.preferences` versión 1, con idioma y zona automáticos de partida, paleta base y modo Sistema.

## Alternativas

Un router propio exigiría gestionar historial, rutas anidadas y coincidencias. Las rutas con fragmentos cambiarían la forma de los enlaces. Una biblioteca de i18n aportaría interpolación y pluralización más avanzadas que las requeridas por el shell bilingüe.

## Consecuencias

El alojamiento definitivo debe servir la entrada de la SPA al recargar rutas profundas. La recuperación de preferencias valida campos y usa memoria cuando el almacenamiento falla. Las funcionalidades deportivas comparten las URLs y reciben las preferencias efectivas a través de la composición de la aplicación.
