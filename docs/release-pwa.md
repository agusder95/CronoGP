# Publicación y reversión de CronoGP

La aplicación se entrega como sitio estático. El primer release previsto es `0.1.0`. La versión en Ajustes se incorpora al compilar y debe coincidir con la versión del artefacto. El despliegue de prueba y la promoción a producción requieren autorizaciones explícitas. [SPEC-008](specs/SPEC-008-versioned-pwa/spec.md)

## Preparar el artefacto

1. Confirmar la revisión que se publicará y su versión en `package.json`. Usar el Node y pnpm declarados en el proyecto.
2. Ejecutar `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build`.
3. Registrar versión, commit y huella SHA-256 del archivo de distribución. Verificar que `dist/` contiene `index.html`, `manifest.webmanifest`, `sw.js`, iconos, assets y `_headers`. El worker se prueba sirviendo el build, por ejemplo con `pnpm preview`.

## Comprobar en Cloudflare Pages

1. Usar la integración Git del proyecto aprobado, con comando `pnpm build` y directorio de salida `dist`. Fijar la versión de Node. Revisar antes los controles de Git para que solo se desplieguen las ramas y entornos autorizados. [Configuración de compilación](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Controles de ramas](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)
2. En el origen HTTPS de prueba, abrir enlaces directos a Carreras y Detalle con parámetros y a Ajustes. Comprobar HTTP 200 para el manifiesto y el worker, revalidación del HTML, del manifiesto y del worker, y HTTP 404 para un recurso inexistente bajo `/assets/`. Verificar una consulta real a Jolpica desde el frontend.
3. Instalar A en Chromium y guardar un idioma, una zona horaria y un tema manuales. Abrir otra ventana del mismo origen y confirmar A en Ajustes. Servir B en la misma URL de prueba. Abrir o poner en primer plano la app para detectar la actualización, elegir «Más tarde» y verificar que A sigue funcionando. Luego aceptar y verificar que ambas ventanas muestran B y conservan URL y preferencias. Repetir con conexión desactivada después de la instalación. Ajustes y el shell quedan disponibles, mientras los datos deportivos requieren red.
4. Solicitar autorización para producción con la versión, la revisión y la evidencia de esa prueba. Promover la revisión aprobada y verificar la versión, los enlaces directos y el acceso a Jolpica desde el dominio público.

## Revertir

Identificar el último despliegue funcional y conservar la evidencia del fallo. Con autorización, seleccionarlo en Pages y repetir los controles de versión, navegación, preferencias y CORS. Un navegador controlado por el release posterior sigue el ciclo normal de actualización cuando detecta el cambio de worker. Si se restaura un build mediante una nueva publicación, asignarle una versión nueva y comprobar el cambio en el mismo origen antes de promoverlo. [Rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)
