# SDD — CronoGP

Versión: 0.1 · Estado: Draft · 2026-12-20

## 1. Visión

PWA pública, gratuita y de código abierto para consultar Fórmula 1: calendario, horarios locales, sesiones, resultados y campeonatos. Mobile first, rápida de consultar durante un fin de semana de carrera, sin exigir registro.

Nombre de trabajo: CronoGP; Sector 3 fue el nombre interno discutido posteriormente. Nombre público, dominio y branding definitivo quedan abiertos.

[SectorTres](https://github.com/agusder95/SectorTres) es la referencia funcional del MVP para Carreras, Detalle, Campeonato, Ajustes y PWA. La revisión de referencia es [main en 7bd3dd9](https://github.com/agusder95/SectorTres/commit/7bd3dd9e2de74727bc661891aac4a50ec179ca10). Cada SPEC adopta los flujos y contratos pertinentes en la arquitectura modular de CronoGP.

## 2. Decisiones de producto recuperadas

- Temporadas a partir de 2023 para el MVP.
- Español e inglés; detección del idioma y zona horaria del dispositivo con posibilidad de cambio manual.
- Tema base de identidad F1 y temas de Ferrari, Mercedes, McLaren, Red Bull, Aston Martin y Alpine, con variantes claras/oscuras.
- Tablas con el logo monocromo de cada escudería como asset local, acompañado de su color principal y una identificación textual accesible.
- Barra inferior móvil y encabezado compacto de escritorio: ocultar al desplazar hacia abajo y mostrar al desplazar hacia arriba.
- React, TypeScript, Vite, Tailwind CSS, variables CSS y pnpm. Licencia MIT.
- El MVP se ejecuta y se prueba en `localhost`. Cloudflare Pages se reserva para la etapa final. T06 de SPEC-008 se retoma en esa etapa para validar la PWA desde un mismo origen HTTPS externo.
- Sin backend propio ni base de datos remota durante el MVP.
- Única fuente deportiva del MVP [Jolpica Ergast](https://api.jolpi.ca/ergast/), consultada directamente desde el frontend en `localhost`, sin proxy ni credenciales. Ver [ADR 0001](architecture/adr/0001-proveedores-de-datos.md).
- No se asume autorización sobre logotipos oficiales, nombres comerciales ni imágenes; revisar licencias de datos y assets antes de distribución. Usar identificadores y marcadores originales provisionales si corresponde.

## 3. Alcance funcional propuesto del MVP

| ID | Historia de usuario | Criterio de aceptación de producto |
|---|---|---|
| RF-01 | Consultar calendario por temporada | Se muestran GP de temporadas admitidas, con fecha, nombre, circuito y estado; existen estados de carga, sin datos y error. |
| RF-02 | Abrir detalle del GP | Cada GP tiene ruta accesible y detalle; secciones Horarios, Tiempos y Puntos muestran datos disponibles y estados honestos cuando faltan. |
| RF-03 | Consultar horarios locales | Las horas tienen zona indicada; cambiar la zona actualiza las horas a partir de instantes originales; prueba de cambio de día y horario estacional. |
| RF-04 | Consultar resultados | Para sesiones con resultados publicados, se muestran clasificación y tiempos disponibles sin presentar datos faltantes como cero. |
| RF-05 | Consultar puntos y campeonato | Clasificación de pilotos/constructores con temporada y contexto temporal claros; no confundir puntos de carrera y acumulados. |
| RF-06 | Configurar preferencias | Idioma, zona horaria y tema pueden modificarse; preferencias persisten localmente y son utilizables tras recargar. |
| RF-07 | Navegar en móvil y escritorio | Carreras, Campeonato y Ajustes accesibles desde la navegación; detalle GP mediante enlace. Se conserva acceso por teclado y navegación al ocultarse visualmente. |
| RF-08 | Instalar y actualizar una PWA versionada | Manifest e iconos propios. Cada build tiene una versión identificable desde Ajustes. Verificar instalación y actualización en el mismo origen de `localhost`, con política de caché documentada y conservación de preferencias. Repetir esas comprobaciones en HTTPS externo en T06, al final. |
| RF-09 | Identificar escuderías | Las tablas muestran el logo monocromo de la escudería correspondiente a la fila, servido desde un asset local, junto con su color propio y una etiqueta accesible. El tema elegido conserva la identidad visual de cada escudería. |

Estados de GP propuestos: programado, en curso, finalizado, aplazado, cancelado y desconocido cuando las fuentes no permiten determinarlo. No equivale a un servicio live. Una hora programada por sí sola no prueba que un GP haya comenzado/terminado. Definir mapeo exacto una vez comprobados los contratos de datos.

Fuera del MVP: cuenta, autenticación, notificaciones, favoritos sincronizados, telemetría/clasificación en vivo, backend propio, DB remota y temporadas anteriores a 2023. No se añade una promesa de datos deportivos completamente disponibles offline.

Después del MVP se prevé un [backend central de distribución](architecture/adr/0004-distribucion-de-datos-post-mvp.md) con Jolpica Ergast para históricos y OpenF1 para la sesión en vivo.

## 4. Requisitos no funcionales

- Accesibilidad: navegación por teclado, foco visible, etiquetas, contraste WCAG AA como objetivo, adaptación al movimiento reducido. La navegación oculta no debe dejar al usuario sin acceso a controles.
- Diseño mobile first: probar al menos 360 px de ancho y escritorio; definir breakpoints y densidad en la SPEC visual; evitar scroll horizontal involuntario (tablas extensas pueden tener scroll controlado).
- Fiabilidad: datos validados en el límite de la API; resultados incompletos distinguibles de error y de cero real. Cancelación de solicitudes y gestión de fallos según SPEC de datos.
- Privacidad y seguridad: no incorporar secretos al bundle; no almacenar información personal; no activar analítica sin decisión; validar datos externos y evitar HTML sin sanitizar.
- Rendimiento: carga y peticiones acotadas; deduplicar cuando corresponda, respetar cuotas, medir antes de fijar presupuestos numéricos.
- PWA: relacionar la versión visible de la aplicación con la publicación y sus recursos. SPEC-008 define y prueba la política de caché y el paso entre versiones instaladas. Indicar la antigüedad de los resultados almacenados antes de presentarlos.
- Internacionalización: textos de interfaz no codificados por separado en componentes; formatos locales para fecha, hora y números; mantener nombres propios y reglas de dominio.

## 5. Proceso SDD

Cada feature vive en `docs/specs/SPEC-NNN-slug/` con:
- spec.md: por qué, alcance, requisitos, criterios verificables, riesgos y decisiones.
- plan.md: diseño técnico, contratos, archivos/capas previstos, dependencias, verificación, riesgos.
- tasks.md: tareas pequeñas, identificadores, criterios, dependencias y evidencias.

Estados: Draft → Approved → In progress → Implemented → Validated. Blocked puede indicar impedimento en cualquier etapa; no convierte tareas incumplidas en completas. Una modificación de alcance, contrato o riesgo relevante vuelve a requerir aprobación. La aprobación la da el usuario, nunca el agente. Registrar cambios y evidencia trazable; no falsear resultados.

### Quality gates

1. **G0:** especificación y decisiones revisadas, aprobación explícita.
2. **G1:** plan/tareas cubren criterios y riesgos; especificar quién escribe cada archivo.
3. **G2:** implementar sólo tareas autorizadas; prueba automatizada pertinente, lint, typecheck y build cuando existan.
4. **G3:** revisión proporcional al riesgo con evidencia y corrección de bloqueantes.
5. **G4:** actualizar tasks/spec con verificaciones reales; indicar limitaciones pendientes. Sólo marcar Validated si se satisfacen los criterios y, cuando proceda, el usuario aprueba verificaciones visuales/manuales.

### Skills del proyecto

Las instrucciones de `.agents/skills/` complementan AGENTS.md y la SPEC aprobada. El plan indica las prácticas aplicables según el cambio. Las skills se usan respetando la arquitectura modular, el alcance y las dependencias autorizadas.

| Skill | Aplicación en CronoGP |
|---|---|
| [frontend-design](../.agents/skills/frontend-design/SKILL.md) | En G0/G1, definir la tarea principal, jerarquía, tipografía, tokens y densidad cuando la SPEC afecte la UI. Usar contenido real, lenguaje directo y decisiones visuales coherentes con CronoGP. |
| [ui-taste](../.agents/skills/ui-taste/SKILL.md) | En diseño nuevo o rediseño aprobado, contrastar referencias y fijar el objetivo visual. En refinamientos, partir de la interfaz existente. En G3/G4, verificar la interfaz ejecutada en móvil y escritorio, con los estados y controles afectados. Conservar capturas locales y registrar qué se observó y qué quedó fuera de cobertura. |
| [ponytail](../.agents/skills/ponytail/SKILL.md) | En G1/G2, elegir el cambio mínimo completo. Reutilizar módulos y APIs nativas antes de añadir abstracciones. Cuando se corrige un defecto, revisar sus consumidores y cubrir el caso que falló. |
| [vercel-react-best-practices](../.agents/skills/vercel-react-best-practices/SKILL.md) | En G1–G3, aplicar las reglas pertinentes a la SPA React/Vite. Revisar solicitudes duplicadas, esperas evitables, trabajo prematuro en el arranque, suscripciones y persistencia. Medir antes de justificar optimizaciones complejas. Las consultas dependientes o limitadas por cuota conservan el orden acordado en su SPEC. |
| [better-icons](../.agents/skills/better-icons/SKILL.md) | En cambios aprobados de iconografía, reutilizar primero los iconos locales. Si falta uno, buscar una familia coherente, verificar su licencia y conservar el recurso local cuando corresponda. Mantener etiquetas accesibles en los controles. |
| [imagegen](../.agents/skills/imagegen/SKILL.md) | Usar para referencias visuales o recursos raster cuando la SPEC lo justifique. Conservar las referencias de revisión fuera de los assets de producción. Aplicar las paletas y estados mediante CSS y usar iconos vectoriales del sistema visual. |

En G4, distinguir las comprobaciones automatizadas, la evidencia visual y los límites conocidos. Registrar métricas de rendimiento solo si se midieron, junto con el método y el entorno.

Tailwind detecta clases en `src/` y en `index.html`. Así los ejemplos de las skills y de la documentación quedan fuera del CSS de producción. [Detección de clases en Tailwind](https://tailwindcss.com/docs/detecting-classes-in-source-files)

## 6. Decisiones abiertas y dependencias

La [referencia móvil y propuesta de paletas](design/mobile-reference.md) vincula los wireframes entregados con las pantallas actuales y recoge decisiones pendientes de aprobación.

- Nombre público definitivo y derechos de signos gráficos.
- Antes de publicar, verificar CORS de Jolpica Ergast desde el origen HTTPS definitivo, cuotas, términos y cobertura por sesión. Para OpenF1, verificar suscripción, términos de redistribución y recuperación de datos en la SPEC post-MVP.
- Librerías concretas de routing, datos, i18n, testing y PWA; versiones soportadas, Node LTS, estrategia de caché, política de actualización.
- Alcance exacto de filtros, campos de tiempos y puntos de cada sesión (incluidos sprint y clasificación), reglas de empates y estados.
- Wireframes definitivos, iconos y tokens visuales.
- No se permite ampliar el MVP ni cambiar stack sin consultar al usuario.

El estado de SPEC-001 y de las especificaciones posteriores se consulta en [ROADMAP.md](ROADMAP.md).
