# Tareas — SPEC-001

Alcance aprobado el 2026-12-20.

| ID | Tarea | Responsable sugerido | Depende de | CA | Estado |
|---|---|---|---|---|---|
| T01 | Verificar repo y toolchain, resolver decisiones bloqueantes | Orchestrator | — | 01, 06 | Done |
| T02 | Inicializar app y configurar CSS/Tailwind | Orchestrator | T01 | 01, 02, 03, 06 | Done |
| T03 | Scripts de calidad y prueba smoke real | Orchestrator | T02 | 04 | Done |
| T04 | Ejecutar controles y comprobar instalación limpia, pantalla y `dist/index.html` | Orchestrator | T03 | 01–05 | Done |
| T05 | README, licencia y revisión de exclusiones y `.gitignore` | Orchestrator | T03 | 05, 06 | Done |
| T06 | Revisar evidencias y resolver bloqueantes | Orchestrator | T04, T05 | 01–06 | Done |

## Evidencia de ejecución

- T01 (2026-12-20). Inventario del repositorio sin manifiesto, lockfile ni código de aplicación. `node --version` y `pnpm --version` devolvieron 26.13.1 y 11.25.0. La consulta `npm view` devolvió código 0 por cada versión fijada. La red restringida dio `ENOTFOUND`; la consulta autorizada al registro público confirmó versiones, requisitos de Node y rangos de pares. La instalación congelada se verifica en T04.
- T02 (2026-12-20). `package.json`, `pnpm-lock.yaml`, `index.html`, `vite.config.ts` y `src/` contienen el arranque y la pantalla mínima. `pnpm install` generó el lockfile y salió con código 0. El lanzador de pnpm del entorno usó su Node 24 integrado para esa descarga inicial. La instalación congelada y los controles se ejecutaron con Node 26.13.1.
- T03 (2026-12-20). `tsconfig.json` activa `strict: true`. `eslint.config.js` y `src/app/App.test.tsx` definen el lint y la prueba de renderizado.
- T04 (2026-12-20). CA-01 pasó con `pnpm install --frozen-lockfile --offline` en una copia limpia, usando la caché local de pnpm. Código 0 y lockfile sin cambios. Para CA-02 y CA-03, Chromium mostró la pantalla a 360 × 800 y 1280 × 800, sin desbordamiento horizontal ni errores registrados en consola. El título midió 48 y 72 px con las utilidades de Tailwind. El borde de 4 px tomó el valor de `--color-accent` en ambos tamaños. Para CA-04, `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` devolvieron código 0 con 1 prueba aprobada. El build generó `dist/index.html` para CA-05.
- T05 (2026-12-20). CA-05 y CA-06 comprobados en `README.md`, `LICENSE`, `.gitignore` y `package.json`. `git check-ignore node_modules/ dist/ .env .env.local sample.pem` devolvió código 0 y listó las cinco rutas. Se comprobó el copyright «2026 Agustin De Robles» y el alcance de dependencias directas.
- T06 (2026-12-20). El orquestador revisó archivos y resultados de CA-01 a CA-06 y cerró la SPEC como Validated. El siguiente trabajo del roadmap requiere su propia SPEC aprobada.
