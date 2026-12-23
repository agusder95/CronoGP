# Publicación y reversión de CronoGP

La aplicación se entrega como sitio estático. El primer release previsto es `0.1.0`. La versión en Ajustes se incorpora al compilar y debe coincidir con la versión del artefacto. El despliegue de prueba y la promoción a producción requieren autorizaciones explícitas. [SPEC-008](specs/SPEC-008-versioned-pwa/spec.md)

## Preparar el artefacto

1. Confirmar la revisión que se publicará y su versión en `package.json`. Usar el Node y pnpm declarados en el proyecto.
2. Ejecutar `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`.
3. Registrar versión, commit y huella SHA-256 del archivo de distribución. Verificar que `dist/` contiene `index.html`, `manifest.webmanifest`, `sw.js`, iconos, assets y `_headers`. El worker se prueba sirviendo el build, por ejemplo con `pnpm preview`.

## Candidato local 0.1.0 · 2026-12-23

| Identificador | Valor |
|---|---|
| Revisión base | `974e4ab4aea83b9ecbe1b6ad052662bae78d9ae8` en `develop`, más los cambios locales del candidato |
| SHA-256 de los insumos del build | `3b35d3e5ab348c2601de3c52c60d1e05fc9fa5922167a49a49915eeea64e2231` |
| SHA-256 del árbol `dist/` | `5ae49a66623e60c58b0aae0b5a823d57f98117a27594c8166d126d4ff3b1b5f6` |
| SHA-256 de `cronogp-mvp-0.1.0-local.zip` | `7b95aecdc81989bfb4e1c519ee5837a61f3afc40eecab6d15f41f4da64a1b729` |

El ZIP contiene los 22 archivos de `dist/`, verificados byte por byte mediante SHA-256. Las huellas de árbol se calculan sobre líneas `<SHA-256 individual>  <ruta relativa con />\n` en UTF-8, ordenadas por ruta. Los 115 insumos incluyen `src/`, `public/`, `package.json`, `pnpm-lock.yaml`, `index.html`, `vite.config.ts`, `tsconfig.json` y `eslint.config.js`. La huella de insumos identifica los cambios locales incluidos junto a la revisión base.

- **Controles.** TypeScript, ESLint, Vitest y el build de producción de Vite pasaron con Node 26.13.1 y los ejecutables instalados. El lockfile de la instalación coincide con `pnpm-lock.yaml`. Pasaron 115 pruebas en 20 archivos. Workbox generó el precache de 22 recursos.
- **Carreras y Detalle.** Chromium 159 headless a 360 px mostró los 24 GP de 2025. Se abrió Australia desde el calendario y se verificaron horarios, Carrera, Q y Puntos. En China también cargaron Sprint, la parrilla de QS, los puntos del Sprint y los cortes de Q1 y Q2. En Australia no se dibujaron cortes. Las acciones se espaciaron para respetar el límite de solicitudes de la app.
- **Campeonato y Ajustes.** A 1280 px se verificaron 21 pilotos y 10 constructores. McLaren cargó su logo y Sauber mostró el genérico, ambos desde localhost. Tras recargar persistieron español, Tokio, modo oscuro y Ferrari. Ajustes mostró `0.1.0`. El mismo instante de Australia se mostró como `04:00` en UTC y `13:00` en Tokio.
- **Red y PWA.** Se observaron 14 solicitudes directas desde `http://127.0.0.1:4193` a 11 rutas de Jolpica Ergast con HTTP 200 y sin intervención del service worker. El worker del build controló el documento y Chromium informó cero errores de instalabilidad. La instalación de Windows y el logo sin conexión se verificaron en [SPEC-011](specs/SPEC-011-team-logos/tasks.md#evidencia-local).

La distribución externa queda pendiente de la revisión de licencias y términos, T06 en el origen HTTPS de prueba y la autorización de T07. La comprobación de instalación en Android sigue pendiente de dispositivo.

## Comprobar en Cloudflare Pages

1. Usar la integración Git del proyecto aprobado, con comando `pnpm build` y directorio de salida `dist`. Fijar la versión de Node. Revisar antes los controles de Git para que solo se desplieguen las ramas y entornos autorizados. [Configuración de compilación](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Controles de ramas](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)
2. En el origen HTTPS de prueba, abrir enlaces directos a Carreras y Detalle con parámetros y a Ajustes. Comprobar HTTP 200 para el manifiesto y el worker, revalidación del HTML, del manifiesto y del worker, y HTTP 404 para un recurso inexistente bajo `/assets/`. Verificar una consulta real a Jolpica desde el frontend.
3. Instalar A en Chromium y guardar un idioma, una zona horaria y un tema manuales. Abrir otra ventana del mismo origen y confirmar A en Ajustes. Servir B en la misma URL de prueba. Abrir o poner en primer plano la app para detectar la actualización, elegir «Más tarde» y verificar que A sigue funcionando. Luego aceptar y verificar que ambas ventanas muestran B y conservan URL y preferencias. Repetir con conexión desactivada después de la instalación. Ajustes y el shell quedan disponibles, mientras los datos deportivos requieren red.
4. Solicitar autorización para producción con la versión, la revisión y la evidencia de esa prueba. Promover la revisión aprobada y verificar la versión, los enlaces directos y el acceso a Jolpica desde el dominio público.

## Revertir

Identificar el último despliegue funcional y conservar la evidencia del fallo. Con autorización, seleccionarlo en Pages y repetir los controles de versión, navegación, preferencias y CORS. Un navegador controlado por el release posterior sigue el ciclo normal de actualización cuando detecta el cambio de worker. Si se restaura un build mediante una nueva publicación, asignarle una versión nueva y comprobar el cambio en el mismo origen antes de promoverlo. [Rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)
