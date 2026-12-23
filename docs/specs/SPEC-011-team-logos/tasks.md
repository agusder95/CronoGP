# Tareas — SPEC-011

**Estado** Validated en localhost. El usuario aprobó los PNG para uso local y difirió la verificación de licencia hasta antes de publicar.

| ID | Objetivo | Responsable propuesto | Depende de | CA | Archivos / evidencia | Estado |
|---|---|---|---|---|---|---|
| T01 | Inventariar los IDs, los PNG aportados y su cobertura por temporada. Registrar los permisos pendientes. | Orquestador | Aprobación | 02, 05 | [Inventario](asset-inventory.md) | Done para localhost |
| T02 | Importar PNG, crear el catálogo por temporada y preparar el distintivo con salida textual. | Orquestador | T01 | 01, 03–05 | `src/assets/logos-f1/white/` y `src/shared/ui/` | Done |
| T03 | Conservar los constructores en Pilotos y probar varios equipos, ausencia y duplicados. | Orquestador | T01 | 02, 03, 06 | Modelo, adaptadores de Jolpica y pruebas | Done |
| T04 | Integrar el distintivo en Campeonato y Detalle con los nombres y traducciones correspondientes. | Orquestador | T02, T03 | 01–04, 06 | UI y estilos de las dos funcionalidades | Done |
| T05 | Ejecutar los cuatro controles. Verificar las tablas, la salida textual, el marcado accesible, los assets locales y el precache. | Orquestador | T04 | 01–06 | Evidencia local de esta página | Done · PWA instalada y probada sin conexión |

## Evidencia local

- TypeScript, ESLint, Vitest y Vite pasaron usando los ejecutables instalados. La resolución de la versión de pnpm fijada por el proyecto falló por DNS del registro.
- Vitest ejecutó 115 pruebas. Las de SPEC-011 ejercitan el flujo de constructores de Jolpica y el renderizado de Pilotos, Constructores, Carrera, Q, Sprint, QS y ambos bloques de Puntos con fixtures de GP normal y sprint.
- El preview HTTP respondió 200 en las rutas directas de Campeonato y los dos GP de prueba. Los 11 PNG devolvieron `image/png` desde el mismo origen y estuvieron presentes en el precache generado. El worker carece de una regla para guardar respuestas de Jolpica.
- El ajuste del respaldo genérico pasó los mismos cuatro controles. Las pruebas cubren su renderizado con equipos sin logo y con identidad ausente. El nuevo build incluye `generic.png` en el precache.
- Chromium headless 159 ejecutó 44 comprobaciones de tablas a 360 y 1280 px en claro y oscuro. Se usaron respuestas sintéticas de Jolpica para comprobar Pilotos, Constructores y las tablas de GP normal y sprint en el build de localhost. Los logos se decodificaron, los nombres largos se ajustaron sin desbordar la página y las capturas de Constructores confirmaron el contraste del distintivo específico y del genérico.
- Se bloqueó la solicitud del PNG de Ferrari y se comprobó que el logo genérico lo reemplazó conservando el nombre. Con la red deshabilitada, el service worker activo sirvió `generic.png` como `image/png` (41 654 bytes). Chromium no informó errores de instalabilidad.
- La instalación temporal autorizada en Windows abrió CronoGP en modo aplicación desde `http://127.0.0.1:4193/`. La navegación sin conexión a Constructores mostró el PNG genérico junto al nombre de Sauber con una respuesta de prueba. El navegador confirmó que el service worker sirvió el PNG desde el precache. La desinstalación se completó y Chromium confirmó que la app ya no estaba registrada. Se eliminó el perfil de prueba.
- La verificación de licencia queda para antes de publicar.
