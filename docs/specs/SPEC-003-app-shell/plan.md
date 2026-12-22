# Plan técnico — SPEC-003

- **Estado** Implementado conforme al plan aprobado el 2026-12-20
- **Riesgo** Medio por la integración entre navegación, estado de aplicación y preferencias. Se requiere verificación en navegador además de pruebas deterministas.

## Diseño y dependencias propuestas

- React Router en modo declarativo con `BrowserRouter` y rutas anidadas. El manifiesto de `react-router@8.5.5` requiere Node ≥22.22.0, React y React DOM ≥19.2.7 y tipos de React ≥19.2.0 si están instalados. Los rangos admiten el Node 26.13.1, React 19.3.1 y los tipos de SPEC-001. T01 verificará instalación, lockfile y comportamiento en el stack real tras la aprobación. [Modo declarativo](https://reactrouter.com/start/declarative/installation) · [Manifiesto 8.5.5](https://raw.githubusercontent.com/remix-run/react-router/react-router@8.5.5/packages/react-router/package.json)
- El router vive en `app`, con un layout de navegación y un outlet. `/` redirige a Carreras sin dejar una entrada extra en el historial. El detalle admite temporada entera desde 2023 y ronda entera positiva. La ruta inválida devuelve una vista de recuperación dentro del shell. Se prueba recarga en el servidor local y en la vista previa. El fallback de rutas del alojamiento corresponde a SPEC-008.
- Catálogos pequeños tipados en `shared/i18n` y formateo con `Intl`. El idioma automático examina `navigator.languages`, usa `navigator.language` como respaldo de la lista y reconoce variantes regionales por su idioma base. La selección manual y el modo automático son valores independientes del resultado detectado. [API de idiomas del navegador](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/languages) · [Zonas de Intl](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/supportedValuesOf)

## Módulos y contratos

| Ruta | Responsabilidad |
|---|---|
| `src/app/`, `src/main.tsx` | Composición de shell, rutas y proveedores. El shell consume las entradas públicas de las funcionalidades. Gestiona títulos de ruta, destino del enlace de salto y foco tras la navegación. |
| `src/features/races/`, `src/features/championship/` | Páginas provisionales localizadas con sus entradas públicas. `races` aporta puntos de entrada para listado y detalle. Alojará las reglas y pantallas deportivas en sus propias SPEC. |
| `src/features/settings/domain/` y `application/` | Preferencias y resolución de valores efectivos. Aplicación recibe las capacidades de persistencia y detección por contrato. Dominio en TypeScript puro. |
| `src/features/settings/data/` | Adaptadores de `localStorage`, idiomas del navegador, zona de `Intl.DateTimeFormat().resolvedOptions()` y tema del sistema con `matchMedia`. Manejar accesos que lancen excepciones. |
| `src/features/settings/ui/` y entrada del módulo | Proveedor de preferencias y pantalla con controles etiquetados, vista previa de zona, selector de paleta y modo, y estado de guardado cuando corresponda. |
| `src/shared/i18n/`, `src/shared/theme/`, `src/shared/ui/` | Catálogos y formateadores, variables CSS y registro visual, y distintivo reutilizable con identidad textual. Solo recursos locales para sus distintivos. |

La dirección es `app → features → shared`. Cada módulo de funcionalidad reúne su UI, aplicación, dominio y adaptadores según necesidad. Los módulos deportivos reciben valores efectivos de idioma y zona a través de la composición cuando los necesiten. `src/shared/api` y `src/shared/domain` de SPEC-002 quedan fuera del trabajo de integración de esta SPEC.

## Comportamiento y casos límite

- **Navegación.** Una misma navegación semántica cambia de posición con CSS. Orden de destinos igual en ambos tamaños. Barra inferior antes de 768 px con espacio para la zona segura y encabezado superior a partir de 768 px. El contenido reserva el espacio de la navegación y el enlace de salto conduce al contenido principal. Tras un cambio de ruta, actualizar el título y enfocar el contenido identificado sin ocultarlo bajo la navegación.
- **Scroll y foco.** La posición inicial, el cambio de ruta y los primeros 24 px muestran la navegación. Acumular 24 px en una dirección antes de cambiar visibilidad y reiniciar la acumulación al invertirla. Mantener la navegación visible ante foco interno y movimiento reducido. El ocultamiento visual conserva enlaces en el orden de tabulación y la navegación se revela cuando recibe foco. Comprobar que las excepciones ganan prioridad al desplazamiento y que los fragmentos y el contenido final son accesibles.
- **Preferencias.** Guardar un registro versionado bajo `cronogp.preferences` con `locale` (`auto/es/en`), zona (`auto`, UTC o IANA válida), paleta y `appearance` (`system/light/dark`). Al leer, validar campos de forma independiente. Un registro ausente, corrupto o de versión desconocida arranca en valores automáticos. Un campo inválido vuelve a su valor por defecto y conserva los demás campos válidos. Si falla el guardado, conservar los cambios en memoria e informar del alcance de la sesión. Los cambios de ajustes surten efecto sin navegar ni recargar.
- **Zona horaria.** Construir opciones de zona con `Intl.supportedValuesOf('timeZone')` cuando exista. Incluir UTC y la zona detectada o seleccionada si es válida. Usar validación con `Intl.DateTimeFormat` y excluir offsets fijos del contrato de zonas IANA. Si el listado no está disponible, ofrecer una entrada etiquetada con validación para una zona admitida. La vista previa etiqueta la zona, y las pruebas fijan su instante para comparar el formato.
- **Paleta.** Variables semánticas para fondo, superficies, texto, foco y acento. La paleta elige el acento y el modo el conjunto de tokens claro u oscuro. Aplicar los valores efectivos desde la inicialización del shell. Usar un distintivo monocromo tipográfico local con nombre visible. El acento identifica la paleta visual y el nombre identifica la escudería. Los componentes se comprobarán con 4.5:1 en texto normal, 3:1 en texto grande y 3:1 en indicadores necesarios de controles y foco frente a los colores adyacentes. [Contraste de texto WCAG](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Contraste no textual WCAG](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

## Verificación y ADR

- Vitest cubrirá resolución y persistencia de preferencias, paridad de claves, umbral y prioridades de scroll, formatos locales, contratos de ruta y contraste de tokens para las 14 combinaciones. Se mantiene la configuración de pruebas de SPEC-001 y se utilizarán pruebas unitarias y renderizado estático cuando corresponda.
- Verificación en Chromium en desarrollo y vista previa del build. Usar 360 y 1280 px y el límite 767/768, recarga en URL profunda, atrás y adelante, teclado, movimiento reducido, modo del sistema y storage disponible y denegado. Para comportamiento con scroll, se permite una página de prueba temporal si el contenido provisional no genera desplazamiento suficiente. Registrar qué se comprobó en app y qué en la prueba aislada.
- Ejecutar `pnpm typecheck`, `pnpm lint`, `pnpm test` y `pnpm build` y revisar los cambios tras obtener resultados. Registrar el ADR de routing e i18n después de aprobar la decisión. Revisar las evidencias visuales del shell y de Ajustes antes de cerrar la validación.
