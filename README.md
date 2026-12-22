# CronoGP

Base de aplicación para consultar calendario, horarios y resultados de Fórmula 1. La primera versión presenta la pantalla de inicio del proyecto.

## Instalación

Usa Node.js 26.13.1 LTS y pnpm 11.25.0. Ejecuta estos comandos desde la raíz del repositorio.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abre la URL local que indica Vite.

## Verificación y build

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

El build genera el sitio estático en `dist/`. Usa `pnpm preview` para servirlo localmente.

La [guía de publicación de la PWA](docs/release-pwa.md) cubre versión, instalación, actualización y reversión en Cloudflare Pages.

## Documentos

- `docs/SDD.md`: contrato de producto y metodología.
- `docs/ROADMAP.md`: secuencia de especificaciones.
- `docs/architecture/architecture.md`: arquitectura inicial y decisiones pendientes.
- `docs/specs/SPEC-001-project-setup/`: primera especificación, plan y tareas.
- `docs/templates/`: plantillas reutilizables.
- `AGENTS.md`: protocolo de trabajo y reglas de orquestación.
- `.codex/`: configuraciones de agentes nativos.

## Licencia

[MIT](LICENSE)
