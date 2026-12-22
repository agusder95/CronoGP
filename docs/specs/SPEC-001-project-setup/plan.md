# Plan técnico — SPEC-001

Estado: Approved · 2026-12-20. Aprobación explícita registrada en la SPEC.

1. Orquestador: inspeccionar el repositorio y reutilizar los archivos existentes que correspondan.
2. Orquestador: verificar las versiones aprobadas y los tipos contra los metadatos publicados.
3. Frontend: inicializar proyecto en raíz preservando docs y .codex; configurar TypeScript estricto y Tailwind, hoja de CSS Variables y pantalla mínima; no usar inicializador que sobrescriba documentación.
4. Frontend: añadir scripts de lint/typecheck/test/build con tooling aprobado; excluir artifacts, crear smoke test.
5. QA u orquestador: ejecutar controles, comprobar `dist/index.html` y verificar la pantalla a 360 px y en escritorio. Verificar la instalación congelada en una copia limpia. Registrar cualquier cobertura pendiente.
6. Reviewer condicional sólo si hay riesgos o cambios de configuración significativos no resueltos; revisar diff, no reproducir todos los tests.
7. Orquestador/documentation: incorporar instrucciones sin duplicar el SDD y cerrar verificación con evidencia.

Archivos previstos: package.json, pnpm-lock.yaml, configuraciones TS/Vite/lint/test, index.html, src, .gitignore, README, LICENSE. No modificar .codex salvo solicitud explícita. Evitar trabajo paralelo sobre package.json, lockfile y README.

## Toolchain

| Dependencias | Versiones |
|---|---|
| Node LTS y pnpm | Node 26.13.1 · pnpm 11.25.0 |
| React y React DOM | 19.3.1 |
| Vite y plugin de React | Vite 8.4.4 · `@vitejs/plugin-react` 6.3.1 |
| Tailwind CSS y plugin de Vite | 4.3.5 |
| TypeScript | 6.0.3 |
| Tipos | Node 26.6.12 · React 19.3.3 · React DOM 19.3.0 |
| Lint y pruebas | ESLint 10.17.0 · typescript-eslint 8.76.0 · Vitest 4.1.10 |

Comandos de verificación `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`. La prueba mínima renderiza el componente React a HTML y comprueba su contenido en Vitest.

Riesgos: incompatibilidad del toolchain (verificar versiones), sobrescritura de scaffolding (inspeccionar antes), falsos verdes de tests vacíos (comprobar conteo), confusión de alcance PWA (postergada a SPEC-008).
