# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

Plattformübergreifendes Rohschnitt-Timeline- und EDL/FCPXML/SRT-Export-Plugin für **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-cut-edl`). Ersetzt anfällige GUI-Automatisierung durch adaptive Stille-Erkennung, drei Tempo-Presets, chinesisch/englische Füllwort-Entfernung und bildgenauen 24/25/30/60fps-Export als CMX 3600 EDL, FCPXML 1.10 und SRT.

## Installation

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **Kompatibilität**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`, ohne native Abhängigkeiten.
- **Transkriptions-Vorstufe**: Wortgenaue Zeitstempel-Transkripte können vorab lokal mit `dsh-avbrief` erzeugt werden.

## Werkzeuge

Reines Tool-Plugin (ohne eigene Web UI) mit 4 lokalen Werkzeugen:

| Werkzeug | Risikostufe | Beschreibung |
| --- | --- | --- |
| `cut_detect_silences` | R0 Nur Lesen | Schätzt Grundrauschen per 15.-Perzentil der dBFS-Werte und erkennt Stille mit `tight` / `natural` / `podcast`-Presets. |
| `cut_prune_fillers` | R0 Nur Lesen | Erkennt und markiert chinesische/englische Füllwörter aus Wort-Zeitstempel-Transkripten inkl. eigener Wortlisten. |
| `cut_build_timeline` | R0 Nur Lesen | Führt Schnitte im Ganzzahl-Frameraum (`24/25/30/60 fps`) zu einer streng monotonen Timeline zusammen. |
| `cut_export_edl_xml` | R1 Lokales Schreiben | Exportiert verlustfrei CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml` und neu getimte `.srt`-Untertitel. |

## Typischer Ablauf

1. **Stille & Füllwörter erkennen**: Mit `cut_detect_silences` und `cut_prune_fillers` Pausen markieren und natürliche Atempuffer behalten.
2. **Timeline erstellen**: Mit `cut_build_timeline` auf Ziel-FPS zusammenführen und eingesparte Laufzeit prüfen.
3. **In NLE importieren**: Dateien über `cut_export_edl_xml` für Premiere Pro, DaVinci Resolve, Final Cut Pro oder Jianying Pro ausgeben.

## Konfiguration

Es sind keine Plugin-Konfigurationsschlüssel erforderlich. Alle 4 Werkzeuge sind nach der Installation sofort nutzbar.

## Sicherheit & Datenschutz

- **Netzwerkrichtlinie**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. Alle Analysen und Exporte erfolgen vollständig lokal und offline.
- **Nicht-destruktive Grenze**: Verändert oder re-enkodiert niemals Originalmedien und steuert keine GUI-Fenster fern.

## Dokumentation & Lizenz

- Chinesische Marktbeschreibung: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Englische Marktbeschreibung: [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot-Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Lizenz: Apache-2.0 (siehe [LICENSE](LICENSE))
