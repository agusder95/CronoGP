# Arquitectura de referencia

Estado: propuesta técnica, pendiente de aceptación.

## Decisiones vigentes de producto

SPA/PWA estática en React + TypeScript + Vite, pnpm, Tailwind CSS y CSS Variables, Cloudflare Pages. No servidor propio en MVP. Se prioriza una estructura modular simple sobre microservicios o capas innecesarias.

## Organización por funcionalidades

Las funcionalidades son la unidad de organización. Las pantallas, reglas y pruebas propias de una funcionalidad viven juntas. La separación de Clean Architecture se aplica en el sentido de las dependencias y se incorporan capas cuando el módulo las necesita.

    src/
      main.tsx                # entrada de Vite y montaje de React
      app/                    # composición, rutas, providers y shell
      features/
        races/                # calendario, detalle y resultados por GP
        championship/         # clasificación de pilotos y constructores
        settings/             # preferencias de idioma, zona horaria y tema
      shared/
        api/                  # transporte HTTP, validación y adaptadores externos
        domain/               # modelos y reglas puras que consumen varias features
        ui/                   # componentes compartidos
        i18n/                 # textos, idioma
        theme/                # CSS variables y paletas
      assets/                 # identificadores gráficos locales permitidos

Dentro de una funcionalidad, `ui/` agrupa pantallas, componentes y hooks de presentación. `application/` agrupa operaciones que necesitan coordinar reglas y datos. `domain/` contiene reglas y tipos puros propios de la funcionalidad. `data/` contiene adaptadores específicos del módulo cuando hacen falta. Las pruebas viven junto al código al que cubren. Cada SPEC crea solo las carpetas que utiliza.

La base actual ya cuenta con `app/`, `shared/domain/` y `shared/api/`. Las carpetas de `features/` se incorporan al implementar las funcionalidades correspondientes.

## Dependencias

- `app` compone las funcionalidades y consume sus entradas públicas. `features` puede importar de `shared`. `shared` no depende de `app` ni de `features`.
- Dentro de cada módulo, la presentación usa las operaciones de aplicación cuando existen. La aplicación usa el dominio y define los contratos de acceso a datos que necesite. Los adaptadores implementan esos contratos y conocen los detalles de HTTP o del almacenamiento del navegador.
- El dominio permanece en TypeScript puro, independiente de React, del navegador y de los formatos del proveedor. Los adaptadores validan y transforman los datos externos antes de exponerlos a las funcionalidades.
- La coordinación entre funcionalidades ocurre en `app`. Los módulos mantienen sus archivos internos encapsulados y el código común pasa a `shared` cuando se justifica su reutilización.

El agente data_integration implementará contratos y clientes del navegador, no un backend. Composición y presentación pertenecen al agente frontend. Los cambios en interfaces compartidas los coordina el orquestador. Preferencias locales pequeñas mediante persistencia del navegador con fallback ante storage no disponible.

SPEC-002 validó el adaptador compartido de Jolpica Ergast para calendario, resultados y campeonatos. Es la única fuente del MVP y el navegador la consulta directamente. Ver el [ADR de proveedores](adr/0001-proveedores-de-datos.md) y el [diseño propuesto para después del MVP](adr/0004-distribucion-de-datos-post-mvp.md).

## ADR

Registrar ADR solo para decisiones con repercusión significativa (routing/caché, estrategia de datos, integración, i18n, PWA). Formato: contexto, decisión, alternativas, consecuencias, estado y referencia a SPEC. No presentar propuestas como aprobadas.
