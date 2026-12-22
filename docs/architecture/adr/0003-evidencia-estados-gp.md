# ADR 0003 — Evidencia para los estados de GP

- **Estado** Aprobado
- **Fecha** 2026-12-20
- **Referencia** [SPEC-004](../../specs/SPEC-004-race-calendar/spec.md)

## Contexto

El calendario de Jolpica publica fechas e instantes programados. Los resultados separados permiten confirmar una finalización. La comprobación T01 desde Chromium verificó el acceso directo a ambas rutas en 2023 y 2026.

## Decisión

Consultar el calendario por temporada y, cuando haya GP válidos, solicitar el primer puesto publicado de cada carrera por la ruta `{season}/results/1.json`. El adaptador de evidencia reutiliza el transporte y la paginación de Jolpica. Su salida contiene únicamente el identificador de GP y de circuito.

Carreras confirma la finalización si la evidencia coincide por temporada, ronda y circuito y no contradice un inicio futuro. El inicio futuro sustenta Programado cuando no hay evidencia incompatible. El resto de casos queda Sin confirmar en ausencia de una señal explícita de una fuente aprobada.

## Alternativas

Consultar resultados de cada ronda multiplicaría las peticiones. Derivar estados del reloj o de la ausencia de una fila produciría señales sin respaldo. Una segunda fuente exige una decisión de contratos y cobertura.

## Consecuencias

Una temporada que cabe en una página por recurso utiliza dos solicitudes como máximo por carga, y la evidencia incompleta mantiene visible el calendario. El contrato público previo del dominio de F1 se conserva. El origen HTTPS definitivo se verifica antes de publicar en SPEC-008.
