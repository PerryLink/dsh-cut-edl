# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

Plugin multiplataforma de corte preliminar y exportación de líneas de tiempo EDL/FCPXML/SRT para **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-cut-edl`). Sustituye la automatización GUI frágil por detección adaptativa de silencios, tres perfiles de ritmo, poda de muletillas en chino/inglés y exportación precisa por fotograma a 24/25/30/60fps en CMX 3600 EDL, FCPXML 1.10 y SRT.

## Instalación

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **Compatibilidad**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`, cero dependencias nativas.
- **Transcripción previa**: Genera transcripciones con marcas de tiempo por palabra mediante `dsh-avbrief` antes de pasarlas a `cut_prune_fillers`.

## Herramientas

Plugin solo de herramientas (sin Web UI independiente) que registra 4 herramientas locales:

| Herramienta | Nivel de riesgo | Descripción |
| --- | --- | --- |
| `cut_detect_silences` | R0 Solo lectura | Estima el ruido de fondo con el percentil 15 de dBFS y detecta silencios recortables con presets `tight` / `natural` / `podcast`. |
| `cut_prune_fillers` | R0 Solo lectura | Identifica y marca muletillas en chino/inglés a partir de transcripciones por palabra con soporte de listas personalizadas. |
| `cut_build_timeline` | R0 Solo lectura | Fusiona cortes en espacio entero de fotogramas (`24/25/30/60 fps`) generando una línea de tiempo estrictamente monótona. |
| `cut_export_edl_xml` | R1 Escritura local | Exporta sin pérdida CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml` y subtítulos `.srt` reajustados. |

## Flujo habitual

1. **Detectar silencios y muletillas**: Ejecuta `cut_detect_silences` y `cut_prune_fillers` conservando márgenes naturales de respiración.
2. **Construir línea de tiempo**: Usa `cut_build_timeline` al FPS deseado para fusionar intervalos y previsualizar el ahorro de tiempo.
3. **Importar al editor**: Exporta con `cut_export_edl_xml` e importa en Premiere Pro, DaVinci Resolve, Final Cut Pro o Jianying Pro.

## Configuración

No requiere claves de configuración a nivel de plugin. Las 4 herramientas funcionan de inmediato tras la instalación.

## Seguridad y privacidad

- **Política de red**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. Todo el análisis y la exportación se ejecutan en local sin conexión.
- **Límite no destructivo**: Nunca modifica ni recodifica los medios originales ni manipula ventanas GUI.

## Documentación y licencia

- Ficha de mercado en chino: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado en inglés: [docs/MARKET-en.md](docs/MARKET-en.md)
- Plan de capturas de pantalla: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licencia: Apache-2.0 (ver [LICENSE](LICENSE))
