# SPEC-001 — Project setup

Estado: Validated · prioridad P0

El 2026-12-20 el usuario aprobó explícitamente SPEC-001 y los ajustes de la revisión, y confirmó el titular y el año del copyright.

## Objetivo

Crear una base reproducible de la PWA que permita desarrollar y validar features de forma incremental, sin introducir lógica deportiva ni servicios externos.

## Alcance y exclusiones

Incluye inicializar un proyecto React + TypeScript + Vite con pnpm, Tailwind CSS y CSS Variables, TypeScript estricto, controles de calidad, página mínima original y documentación de inicio, licencia MIT cuando se confirme titular de copyright.

Excluye rutas y vistas de producto definitivas, datos Jolpica/OpenF1, temas completos, PWA instalable, deploy real, backend y DB. Se posponen a sus especificaciones.

## Criterios de aceptación

- CA-01: desde un checkout se instala con `pnpm install --frozen-lockfile` usando versión de Node/pnpm documentadas y lockfile en repo.
- CA-02: el servidor de desarrollo abre una pantalla mínima de CronoGP sin errores JS observados; apariencia mobile first mínima a 360 px y escritorio.
- CA-03: Tailwind y una variable CSS de color se aplican de forma observable; no copiar UI externa.
- CA-04: TypeScript usa `strict: true`. `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` terminan con código cero. Se ejecuta al menos una prueba que valida contenido básico.
- CA-05: el build genera `dist/index.html` y el README documenta instalación, desarrollo, verificación y build. `.gitignore` excluye dependencias, artefactos y archivos locales de entorno que pueden contener secretos.
- CA-06: no hay backend, DB, integraciones deportivas ni nuevas librerías de features fuera de alcance. Licencia MIT con titular y año confirmados (si no se confirman, indicar bloqueo y no publicar).

## Decisiones aprobadas

- Toolchain y versiones fijadas en el plan, con ESLint y Vitest para los controles locales.
- Paquete interno privado `cronogp` en el repositorio actual.
- Licencia MIT con copyright de 2026 a nombre de Agustin De Robles.

## Validación

Los criterios CA-01 a CA-06 se verificaron el 2026-12-20. Los comandos, códigos de salida y resultados por criterio están en [tasks.md](tasks.md).
