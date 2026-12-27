# dsh-cut-edl

[简体中文](README.md) | English

> Non-destructive rough-cut video/podcast editor generating CMX3600 EDL, FCPXML, and cleaned SRT timelines from silence and filler pruning (`perrylink-cut-edl`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: 100% local transcript/timecode processing; never mutates original media files
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-cut-edl` accelerates talking-head video and podcast rough cuts without touching or re-encoding your raw footage. Feed it word-level transcripts or SRT/VTT timestamps to detect dead-air silences and verbal fillers ("um", "uh", "那个", "就是"), build a clean edit decision list, and export directly to DaVinci Resolve, Premiere Pro, Final Cut Pro, or Jianying/CapCut.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-cut-edl
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-cut-edl:
    defaultFps: 30
    minSilenceMs: 650
```

**First prompt to try**:

> Detect silences over 700ms and Chinese/English filler words in `episode12.srt`, build a 30fps non-destructive rough-cut timeline with 80ms padding, and export both CMX3600 EDL and FCPXML.

## Core Capabilities

- **Silence Interval Detection**: Finds dead-air gaps exceeding configurable millisecond thresholds while preserving natural breath padding (`cut_detect_silences`).
- **Bilingual Filler Pruning**: Flags verbal fillers and false starts in Chinese and English transcripts (`cut_prune_fillers`).
- **Frame-Accurate Timeline Assembly**: Merges kept segments, snaps cuts to exact frame boundaries (24/25/30/60fps), and reports total time saved (`cut_build_timeline`).
- **Industry-Standard NLE Export**: Generates valid CMX3600 `.edl`, `.fcpxml`, and re-timed `.srt` subtitle files (`cut_export_edl_xml`).

## How It Works

1. Analyze transcript gaps (`cut_detect_silences`) and verbal fillers (`cut_prune_fillers`).
2. Assemble a frame-snapped keep-list timeline via `cut_build_timeline`.
3. Export non-destructive project files (`cut_export_edl_xml`) to import straight into your NLE.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `cut_detect_silences` | Identify dead-air silence ranges above threshold in a timestamped transcript | Read-only |
| `cut_prune_fillers` | Identify and mark removable Chinese/English filler words and stutters | Read-only |
| `cut_build_timeline` | Build a frame-accurate keep-segment timeline with configurable padding | Read-only |
| `cut_export_edl_xml` | Export CMX3600 EDL, FCPXML, and re-timed SRT files | Writes export files |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultFps` | `number` | `30` | Default project frame rate (`24`, `25`, `29.97`, `30`, `60`) |
| `minSilenceMs` | `number` | `650` | Minimum silence duration in milliseconds to flag for removal |

## Security & Privacy Boundaries

- **Non-Destructive by Design**: Original video/audio assets are never modified or re-encoded.
- **100% Local**: Unreleased recordings and scripts remain strictly on your local disk.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Why export EDL/FCPXML instead of running FFmpeg cuts directly?**
EDL and FCPXML preserve full editability in DaVinci Resolve, Premiere, or Final Cut Pro so you can tweak any cut handle by a few frames without quality loss.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-pod-brief` for podcast production workflows.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
