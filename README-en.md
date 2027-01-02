# dsh-cut-edl

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

Cross-platform talking-head rough-cut timeline and NLE exchange exporter for **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-cut-edl`). Replaces brittle GUI automation with adaptive noise-floor silence detection, three pacing presets, Chinese/English filler pruning, and frame-accurate 24/25/30/60fps CMX 3600 EDL, FCPXML 1.10, and retimed SRT export.

## Installation

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode), Node.js `^24.22.3 || >=26.13.1`, zero native dependencies.
- **Transcription Pairing**: Generate word-level transcripts locally with `dsh-avbrief` before feeding them into `cut_prune_fillers`.

## Tools

This is a tool-only plugin (no standalone Web UI) registering 4 local tools:

| Tool | Risk Level | Description |
| --- | --- | --- |
| `cut_detect_silences` | R0 Read-Only | Estimates ambient noise floor from the 15th percentile of dBFS samples and detects cuttable silences using `tight` / `natural` / `podcast` presets. |
| `cut_prune_fillers` | R0 Read-Only | Identifies and flags Chinese/English filler words (`嗯/啊/那个/uh/um/like`) from word-level transcripts with custom list support. |
| `cut_build_timeline` | R0 Read-Only | Merges cut intervals in integer frame space at `24/25/30/60 fps` to build a strictly monotonic timeline with zero frame drift. |
| `cut_export_edl_xml` | R1 Local Write | Exports lossless CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml`, and retimed `.srt` subtitles. |

## Typical Workflow

1. **Detect Silences & Fillers**: Call `cut_detect_silences` and `cut_prune_fillers` to mark pauses and fillers while preserving natural breath buffers.
2. **Build Frame-Accurate Timeline**: Run `cut_build_timeline` at your target FPS to merge cuts and preview saved duration.
3. **Import into NLE**: Export `.edl`, `.fcpxml`, and `.srt` via `cut_export_edl_xml` for Premiere Pro, DaVinci Resolve, Final Cut Pro, or Jianying Pro.

## Configuration

No plugin-level configuration keys are required. All 4 tools work out of the box immediately after installation.

## Security & Privacy

- **Network Policy**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. All envelope analysis, filler detection, and project exports run offline locally.
- **Non-Destructive Boundary**: Never modifies or re-encodes source media, never simulates mouse/keyboard clicks, and never injects into NLE processes.

## Documentation & License

- Chinese Market Listing: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- English Market Listing: [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: Apache-2.0 (see [LICENSE](LICENSE))
