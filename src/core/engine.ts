import { mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export type PacingPreset = 'tight' | 'natural' | 'podcast';
export type SupportedFps = 24 | 25 | 30 | 60;

export interface TimeRange {
  startSec: number;
  endSec: number;
  reason?: string;
}

export interface TimedToken {
  text: string;
  startSec: number;
  endSec: number;
}

export interface TimelineClip {
  index: number;
  sourceInSec: number;
  sourceOutSec: number;
  recordInSec: number;
  recordOutSec: number;
  sourceInFrames: number;
  sourceOutFrames: number;
  recordInFrames: number;
  recordOutFrames: number;
  subtitle?: string;
}

export const PACING_PRESETS: Record<
  PacingPreset,
  { minSilenceSec: number; paddingSec: number; thresholdAboveFloorDb: number }
> = {
  tight: { minSilenceSec: 0.35, paddingSec: 0.05, thresholdAboveFloorDb: 8 },
  natural: { minSilenceSec: 0.65, paddingSec: 0.12, thresholdAboveFloorDb: 6 },
  podcast: { minSilenceSec: 1.1, paddingSec: 0.2, thresholdAboveFloorDb: 5 },
};

const DEFAULT_FILLERS = new Set([
  '嗯', '啊', '呃', '那个', '就是', '然后呢', '对吧', 'uh', 'um', 'er', 'like', 'you know',
]);

function atomicWrite(filePath: string, content: string): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, content, 'utf8');
  renameSync(tmp, abs);
}

export function detectAdaptiveSilences(input: {
  samplesDb: number[];
  hopSec: number;
  preset?: PacingPreset;
}): {
  noiseFloorDb: number;
  thresholdDb: number;
  silences: TimeRange[];
} {
  const preset = PACING_PRESETS[input.preset ?? 'natural'];
  if (input.samplesDb.length === 0) {
    return { noiseFloorDb: -60, thresholdDb: -54, silences: [] };
  }
  const sorted = input.samplesDb.slice().sort((a, b) => a - b);
  const p15 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.15))];
  const noiseFloorDb = Number(p15.toFixed(2));
  const thresholdDb = Number((noiseFloorDb + preset.thresholdAboveFloorDb).toFixed(2));

  const silences: TimeRange[] = [];
  let runStart = -1;
  for (let i = 0; i < input.samplesDb.length; i += 1) {
    const isSilent = input.samplesDb[i] <= thresholdDb;
    if (isSilent && runStart < 0) {
      runStart = i;
    } else if (!isSilent && runStart >= 0) {
      const startSec = runStart * input.hopSec;
      const endSec = i * input.hopSec;
      if (endSec - startSec >= preset.minSilenceSec) {
        silences.push({
          startSec: Number((startSec + preset.paddingSec).toFixed(3)),
          endSec: Number(Math.max(startSec + preset.paddingSec, endSec - preset.paddingSec).toFixed(3)),
          reason: 'silence',
        });
      }
      runStart = -1;
    }
  }
  if (runStart >= 0) {
    const startSec = runStart * input.hopSec;
    const endSec = input.samplesDb.length * input.hopSec;
    if (endSec - startSec >= preset.minSilenceSec) {
      silences.push({
        startSec: Number((startSec + preset.paddingSec).toFixed(3)),
        endSec: Number(endSec.toFixed(3)),
        reason: 'silence',
      });
    }
  }
  return { noiseFloorDb, thresholdDb, silences };
}

export function pruneFillerTokens(input: {
  tokens: TimedToken[];
  customFillers?: string[];
}): {
  removedRanges: TimeRange[];
  keptTokens: TimedToken[];
  removedCount: number;
} {
  const fillerSet = new Set(DEFAULT_FILLERS);
  for (const f of input.customFillers ?? []) {
    fillerSet.add(f.trim().toLowerCase());
  }

  const removedRanges: TimeRange[] = [];
  const keptTokens: TimedToken[] = [];

  for (const tok of input.tokens) {
    const norm = tok.text.trim().toLowerCase().replace(/[，。,.!?！？]+$/g, '');
    if (fillerSet.has(norm) && tok.endSec > tok.startSec) {
      removedRanges.push({
        startSec: Number(tok.startSec.toFixed(3)),
        endSec: Number(tok.endSec.toFixed(3)),
        reason: `filler:${norm}`,
      });
    } else {
      keptTokens.push(tok);
    }
  }
  return { removedRanges, keptTokens, removedCount: removedRanges.length };
}

export function buildMonotonicTimeline(input: {
  totalDurationSec: number;
  fps: SupportedFps;
  cutRanges: TimeRange[];
  keptTokens?: TimedToken[];
}): {
  fps: SupportedFps;
  originalDurationSec: number;
  editedDurationSec: number;
  timeSavedSec: number;
  clips: TimelineClip[];
} {
  const fps = input.fps;
  const totalFrames = Math.max(1, Math.round(input.totalDurationSec * fps));

  // Merge and sort cut intervals in frame space for exact FPS alignment
  const cutFrames = input.cutRanges
    .map((r) => ({
      start: Math.max(0, Math.min(totalFrames, Math.round(r.startSec * fps))),
      end: Math.max(0, Math.min(totalFrames, Math.round(r.endSec * fps))),
    }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start);

  const mergedCuts: Array<{ start: number; end: number }> = [];
  for (const c of cutFrames) {
    const last = mergedCuts[mergedCuts.length - 1];
    if (!last || c.start > last.end) {
      mergedCuts.push({ ...c });
    } else {
      last.end = Math.max(last.end, c.end);
    }
  }

  const clips: TimelineClip[] = [];
  let srcCursor = 0;
  let recCursor = 0;

  const pushClip = (srcIn: number, srcOut: number) => {
    if (srcOut <= srcIn) return;
    const dur = srcOut - srcIn;
    const srcInSec = Number((srcIn / fps).toFixed(4));
    const srcOutSec = Number((srcOut / fps).toFixed(4));
    const recInSec = Number((recCursor / fps).toFixed(4));
    const recOutSec = Number(((recCursor + dur) / fps).toFixed(4));
    const subtitle = input.keptTokens
      ? input.keptTokens
          .filter((t) => t.startSec >= srcInSec - 0.05 && t.endSec <= srcOutSec + 0.05)
          .map((t) => t.text)
          .join(' ')
          .trim()
      : undefined;

    clips.push({
      index: clips.length + 1,
      sourceInSec: srcInSec,
      sourceOutSec: srcOutSec,
      recordInSec: recInSec,
      recordOutSec: recOutSec,
      sourceInFrames: srcIn,
      sourceOutFrames: srcOut,
      recordInFrames: recCursor,
      recordOutFrames: recCursor + dur,
      subtitle: subtitle || undefined,
    });
    recCursor += dur;
  };

  for (const cut of mergedCuts) {
    pushClip(srcCursor, cut.start);
    srcCursor = cut.end;
  }
  pushClip(srcCursor, totalFrames);

  const editedDurationSec = Number((recCursor / fps).toFixed(3));
  return {
    fps,
    originalDurationSec: Number(input.totalDurationSec.toFixed(3)),
    editedDurationSec,
    timeSavedSec: Number((input.totalDurationSec - editedDurationSec).toFixed(3)),
    clips,
  };
}

export function framesToSmpte(totalFrames: number, fps: SupportedFps): string {
  const f = Math.max(0, Math.round(totalFrames));
  const frames = f % fps;
  const totalSec = Math.floor(f / fps);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60) % 60;
  const hrs = Math.floor(totalSec / 3600);
  return [hrs, mins, secs, frames].map((n) => String(n).padStart(2, '0')).join(':');
}

function secondsToSrtTime(sec: number): string {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const ms = msTotal % 1000;
  const totalSec = Math.floor(msTotal / 1000);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function exportTimelineEdlXmlSrt(input: {
  title: string;
  reelName?: string;
  fps: SupportedFps;
  clips: TimelineClip[];
  edlOutputPath?: string;
  fcpxmlOutputPath?: string;
  srtOutputPath?: string;
}): {
  edlPath: string | null;
  fcpxmlPath: string | null;
  srtPath: string | null;
  edlPreview: string;
} {
  const reel = (input.reelName ?? 'AX').slice(0, 8).toUpperCase().padEnd(8, ' ');

  // 1. CMX 3600 EDL
  const edlLines = [`TITLE: ${input.title}`, 'FCM: NON-DROP FRAME', ''];
  for (const c of input.clips) {
    const idxStr = String(c.index).padStart(3, '0');
    const srcIn = framesToSmpte(c.sourceInFrames, input.fps);
    const srcOut = framesToSmpte(c.sourceOutFrames, input.fps);
    const recIn = framesToSmpte(c.recordInFrames, input.fps);
    const recOut = framesToSmpte(c.recordOutFrames, input.fps);
    edlLines.push(`${idxStr}  ${reel} V     C        ${srcIn} ${srcOut} ${recIn} ${recOut}`);
  }
  const edlText = edlLines.join('\n') + '\n';

  // 2. FCPXML 1.10
  const totalRecFrames = input.clips.length > 0 ? input.clips[input.clips.length - 1].recordOutFrames : 0;
  const spineClips = input.clips
    .map(
      (c) =>
        `          <asset-clip name="Clip_${c.index}" ref="r2" offset="${c.recordInFrames}/${input.fps}s" start="${c.sourceInFrames}/${input.fps}s" duration="${c.sourceOutFrames - c.sourceInFrames}/${input.fps}s"/>`,
    )
    .join('\n');
  const fcpxmlText = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fcpxml>
<fcpxml version="1.10">
  <resources>
    <format id="r1" frameDuration="1/${input.fps}s" width="1920" height="1080"/>
    <asset id="r2" name="${input.title}" hasVideo="1" hasAudio="1"/>
  </resources>
  <library>
    <event name="${input.title}">
      <project name="${input.title}">
        <sequence format="r1" duration="${totalRecFrames}/${input.fps}s">
          <spine>
${spineClips}
          </spine>
        </sequence>
      </project>
    </event>
  </library>
</fcpxml>
`;

  // 3. SRT
  const srtBlocks: string[] = [];
  let srtIdx = 1;
  for (const c of input.clips) {
    if (!c.subtitle) continue;
    srtBlocks.push(
      `${srtIdx}\n${secondsToSrtTime(c.recordInSec)} --> ${secondsToSrtTime(c.recordOutSec)}\n${c.subtitle}\n`,
    );
    srtIdx += 1;
  }
  const srtText = srtBlocks.join('\n');

  let edlPath: string | null = null;
  let fcpxmlPath: string | null = null;
  let srtPath: string | null = null;

  if (input.edlOutputPath) {
    edlPath = resolve(input.edlOutputPath);
    atomicWrite(edlPath, edlText);
  }
  if (input.fcpxmlOutputPath) {
    fcpxmlPath = resolve(input.fcpxmlOutputPath);
    atomicWrite(fcpxmlPath, fcpxmlText);
  }
  if (input.srtOutputPath) {
    srtPath = resolve(input.srtOutputPath);
    atomicWrite(srtPath, srtText);
  }

  return { edlPath, fcpxmlPath, srtPath, edlPreview: edlText.slice(0, 1800) };
}
