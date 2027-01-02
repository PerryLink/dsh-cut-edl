# Cut EDL Market Listing (English)

## Positioning

`dsh-cut-edl` (Cordis ID: `perrylink-cut-edl`) is a cross-platform rough-cut timeline and NLE exchange exporter for **DeepSeek Harness (DSH 0.4.x)**, built for talking-head, interview, course, and podcast creators who want lossless rough cuts without fragile GUI automation.

## Core Capabilities

- **Adaptive Noise-Floor Silence Detection (`cut_detect_silences`, R0 Read-Only)**: Estimates ambient floor from the 15th percentile of dBFS samples with `tight`, `natural`, and `podcast` pacing presets plus breathing buffers.
- **Bilingual Filler Pruning (`cut_prune_fillers`, R0 Read-Only)**: Flags common Chinese and English fillers (`嗯/啊/那个/uh/um/like`) from word-level transcripts (pairs with `dsh-avbrief` for local transcription).
- **Frame-Accurate Monotonic Timeline (`cut_build_timeline`, R0 Read-Only)**: Merges cut intervals in integer frame space across `24 / 25 / 30 / 60 fps` so `recordInFrames` and `recordOutFrames` stay strictly contiguous.
- **Standard NLE Export (`cut_export_edl_xml`, R1 Local Write)**: Exports CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml`, and retimed `.srt` subtitles ready for Premiere Pro, DaVinci Resolve, Final Cut Pro, and Jianying Pro.

## Why Cut EDL

- **Non-Destructive & Cross-Platform**: Never re-encodes source media or touches GUI windows; zero native dependencies across Windows, macOS, and Linux.
- **Local-Only Privacy**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)` — all envelope analysis and file generation stay offline.

## Install & Configuration

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

No plugin-level configuration keys are required; all 4 tools are ready immediately after installation.

## Compatibility & License

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **License**: Apache-2.0 (see [LICENSE](../LICENSE))
