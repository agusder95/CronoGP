# Inventario de logos y constructores — SPEC-011 / T01

**Resultado inicial del 2026-12-22.** Cero SVG aptos para incorporar. El usuario aportó luego PNG y autorizó su uso en localhost. La procedencia y los permisos quedan pendientes de verificación antes de publicar.

## Identidad por temporada

Las seis escuderías prioritarias usan los IDs `ferrari`, `mercedes`, `mclaren`, `red_bull`, `aston_martin` y `alpine` en las respuestas verificadas de 2025 y 2026. Las tablas de Formula 1 corroboran su participación en 2023 y 2024. Formula 1 se usó como referencia de investigación. La fuente de datos de la app es Jolpica Ergast.

| Temporada | Equipos adicionales | Evidencia |
|---|---|---|
| 2023 | Williams, Haas, AlphaTauri y Alfa Romeo. IDs de referencia `williams`, `haas`, `alphatauri`, `alfa`. | Participación confirmada. Respuesta anual de Jolpica pendiente de verificación directa. [Formula 1](https://www.formula1.com/en/results/2023/team) |
| 2024 | Williams, Haas, RB y Kick Sauber. IDs de referencia `williams`, `haas`, `rb`, `sauber`. | Participación confirmada. Respuesta anual de Jolpica pendiente de verificación directa. [Formula 1](https://www.formula1.com/en/results/2024/team) |
| 2025 | `williams`, `haas`, `rb`, `sauber` | Diez constructores publicados en la clasificación final. [Jolpica 2025](https://api.jolpi.ca/ergast/f1/2025/constructorstandings/) |
| 2026 | `williams`, `haas`, `rb`, `audi`, `cadillac` | Once constructores publicados. [Jolpica 2026](https://api.jolpi.ca/ergast/f1/2026/constructors/) |

El acceso por terminal falló al resolver `api.jolpi.ca`. La consulta web recuperó las respuestas de 2025 y 2026. Los listados de 2023 y 2024 se contrastaron con la clasificación oficial. No se aprobaron alias históricos.

## Fuentes revisadas para las seis prioridades

| Constructor | Referencia de procedencia | Evidencia de permiso para CronoGP |
|---|---|---|
| `ferrari` | El informe de Ferrari identifica el escudo de competición y el logotipo de Scuderia Ferrari. [Informe de Ferrari](https://cdn.ferrari.com/cms/network/media/pdf/Ferrari%20NV%20Annual%20Report%202023%20%28SEC%20Filing%29.pdf#page=69) | Pendiente |
| `mercedes` | Commons referencia SVG de Mercedes-AMG F1 y señala derechos de marca. [Archivo 2020](https://commons.wikimedia.org/wiki/File:Mercedes_AMG_Petronas_F1_Logo.svg) · [Archivo 2026](https://commons.wikimedia.org/wiki/File:Mercedes-AMG_Petronas_F1_Team_logo_(2026).svg) | Pendiente |
| `mclaren` | Commons publica el Speedmark en monocromo. McLaren identifica el logotipo como marca propia y publica condiciones de uso. [SVG en Commons](https://commons.wikimedia.org/wiki/File:McLaren_Speedmark.svg) · [Términos de McLaren Racing](https://www.mclaren.com/racing/terms-of-use/) | Pendiente |
| `red_bull` | La publicación oficial identifica por separado a Red Bull Racing y Racing Bulls. [Red Bull](https://www.redbull.com/mea-en/events/oracle-red-bull-racing-and-visa-cash-app-racing-bulls-season-launch) | Pendiente |
| `aston_martin` | El equipo identifica la evolución del emblema alado. [Aston Martin F1](https://www.astonmartinf1.com/en-GB/news/gallery/the-secrets-of-the-aston-martin-logo) | Pendiente |
| `alpine` | Commons referencia el SVG del kit de prensa de Alpine F1 de 2021 y señala derechos de marca. [Archivo en Commons](https://commons.wikimedia.org/wiki/File:Alpine_F1_Team_Logo.svg) | Pendiente |

## Archivos aportados después del inventario inicial

El usuario indicó `src/assets/logos-f1/` como fuente local. La carpeta contiene 16 PNG en `white/` y 16 en `color/`. Los de `white/` son de 512 × 512 píxeles con canal alfa e incluyen archivos para las seis escuderías prioritarias. No se encontró un archivo para Sauber. La carpeta carece de una licencia adjunta y los PNG de `white/` no contienen metadatos textuales ni EXIF que acrediten su procedencia.

| Temporadas habilitadas en localhost | PNG incorporados |
|---|---|
| 2023–2026 | Alpine, Aston Martin, Ferrari, Haas, McLaren, Mercedes, Red Bull y Williams |
| 2025–2026 | Racing Bulls (`rb`) |
| 2026 | Audi y Cadillac |

Sauber y los equipos de años sin correspondencia confirmada muestran `generic.png` junto a su nombre. El catálogo deja fuera los PNG de Alfa Romeo y AlphaTauri hasta confirmar los IDs de 2023 en Jolpica, además de los de Racing Point y Renault. Los seis colores de SPEC-009 reutilizan sus paletas. Los cinco restantes usan acentos tabulares propios.

El build local importó 11 PNG de equipo y el genérico, e incluyó sus rutas con hash en el precache. La aprobación del usuario aplica al uso en localhost. Para publicar se debe confirmar la procedencia, el titular y el permiso de redistribución aplicable a cada variante monocroma.
