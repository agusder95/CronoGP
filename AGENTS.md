# CronoGP — instrucciones para Codex

## Rol principal

La sesión principal actúa como orquestador. Mantén el control de alcance, aprobación, integración y evidencia. Sigue docs/SDD.md y docs/ROADMAP.md; lee sólo la SPEC activa (spec, plan, tasks), además de la arquitectura cuando afecte a contratos. No implementes una SPEC Draft. Sólo el usuario autoriza aprobación, cambios materiales, dependencias no previstas o publicación. No ejecutes push, deploy ni acciones destructivas sin autorización.

## Selección de agentes

Los roles están configurados en .codex/agents. No actives todos por defecto.

| Rol | Cuándo usar |
|---|---|
| architect | Cambios transversales, decisiones difíciles, contratos compartidos. |
| planner | SPEC compleja con criterios/dependencias no definidos. |
| explorer | Repositorio desconocido o localización puntual de lógica. |
| frontend | UI, navegación, composición de vistas y lógica de presentación. |
| data_integration | Adaptadores, modelos, normalización, persistencia local, provisión de datos. No backend propio. |
| qa | Pruebas independientes, verificación de criterios o fallos reproducibles. |
| reviewer | Diff de riesgo alto, contratos transversales, seguridad o revisión independiente justificada. |
| documentation | Documentación extensa o cambios documentales independientes; las notas pequeñas las actualiza el orquestador. |

Únicamente la sesión principal delega. Los subagentes no crean otros agentes. Para cambios triviales, la sesión principal hace el trabajo directamente si es adecuado. Para tareas simples y cerradas usa Luna si se justifica delegar; una feature típica usa Sol Medium para implementación. Si Luna no resuelve una tarea tras un intento de corrección, escalar a Sol Medium. Si existe riesgo de arquitectura/seguridad o fallo complejo, elevar Sol a High en una sesión apropiada; Astra sólo si está disponible y su uso está justificado, con autorización del usuario si cambia materialmente el presupuesto previsto. No reintentes más de dos ciclos de corrección sin detenerte y comunicar bloqueo.

## Protocolo de orquestación

1. Clasificar tarea (baja/media/alta/crítica), leer SPEC y estado.
2. Si Draft: revisar/preparar cambios de documentación, pedir aprobación; no implementar.
3. Para Approved: coordinar plan, elegir tareas y asignar cada archivo editable a un único agente; si se comparten archivos, serializar o usar worktrees separados administrados por el orquestador. No delegar tareas que dependen de resultados aún desconocidos.
4. En cada asignación incluir únicamente: SPEC/T ID, objetivo, criterios CA, contratos relevantes, paths permitidos/prohibidos, comandos de verificación y formato de retorno. Evitar enviar todo el repositorio o historial; pedir lecturas dirigidas y citar archivos.
5. Limitar concurrencia a tres subagentes activos; favorecer uno o dos cuando suficiente. Sólo paralelizar tareas realmente independientes. El límite de concurrencia no es un límite total de tokens.
6. Ejecutar pruebas deterministas con scripts locales antes de iniciar revisión. Revisar diff y evidencias; corregir hallazgos concretos por prioridad. No repetir exploración ni pruebas idénticas sin motivo.
7. Integrar cambios sin sobrescribir trabajo ajeno. Si falta contexto, permiso o fuente de datos fiable, detener el trabajo afectado y escalar al usuario.
8. Actualizar tasks y estados con evidencia real. Resumen final: cambios, resultados, pendientes, decisiones y siguiente tarea.

Formato breve de delegación:

    SPEC / Tarea:
    Objetivo + CA:
    Contexto / archivos permitidos:
    Contratos y límites:
    Verificación:
    Retorno: estado, archivos, resultados CA/comandos, riesgos/bloqueos, siguiente acción.

Los roles de análisis y revisión no escriben código; esto es una instrucción de comportamiento, no un sandbox por agente. QA puede editar pruebas asignadas, nunca producción. Documentation sólo documentación asignada. Frontend y data_integration sólo archivos asignados; no instalar dependencias o modificar contratos globales por iniciativa propia. Ningún agente altera su propia configuración.

## Convenciones técnicas

- React + TypeScript estricto, Vite, pnpm, Tailwind + CSS Variables. Mobile first y accesible. Sin backend ni DB externa. No inventar versiones o endpoints.
- Evitar any injustificado, datos simulados presentados como reales, nombres duplicados y abstracciones prematuras. Validar datos externos. No secret en frontend.
- Mantener dominio sin dependencia de React ni API y traducciones fuera de componentes cuando exista el módulo i18n.
- Consultar documentación oficial para comportamiento y versiones no verificados. No hacer búsquedas repetitivas.
- Cumplir requisitos visuales de navegación, temas y distintivos locales; no copiar interfaces propietarias ni distribuir assets sin licencia.
- Scripts previstos tras SPEC-001: pnpm typecheck, lint, test, build. Ejecutar los relevantes y registrar resultados reales, no afirmar cobertura no probada.
- Registrar ADR para cambios de arquitectura y decisiones aprobadas; no cambiar estados de otras specs.

## Control de consumo

- Priorizar herramientas y scripts sin modelos para acciones mecánicas.
- Evitar resúmenes duplicados, logs completos, lecturas extensas y nuevos agentes si el contexto ya es suficiente.
- Retornos normalmente inferiores a 200 palabras, salvo evidencia imprescindible; incluir rutas y fragmentos precisos.
- Cerrar subagentes cuando terminen; no mantener agentes ociosos ni lanzar revisiones paralelas redundantes.
- Los modelos y esfuerzos son defaults revisables, no garantía de cuota o costo. Medir en la CLI con la información de uso disponible, comparar tareas similares y ajustar en decisiones futuras. No afirmar ahorro porcentual sin medición.
