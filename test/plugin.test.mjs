import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  buildMonotonicTimeline,
  detectAdaptiveSilences,
  exportTimelineEdlXmlSrt,
  pruneFillerTokens,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('cut-edl adaptive silence, filler pruning, monotonic 30fps timeline & CMX3600/FCPXML/SRT export', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-cut-edl-'));
  try {
    // 0.1s hop, 10s audio: speech (-15dB), silence (-55dB from 3.0s to 5.0s), speech (-14dB)
    const samples = [];
    for (let i = 0; i < 100; i += 1) {
      samples.push(i >= 30 && i < 50 ? -55 : -15);
    }
    const sil = detectAdaptiveSilences({ samplesDb: samples, hopSec: 0.1, preset: 'natural' });
    assert.equal(sil.silences.length, 1);

    const pruned = pruneFillerTokens({
      tokens: [
        { text: '大家好', startSec: 0.2, endSec: 1.5 },
        { text: '嗯', startSec: 1.6, endSec: 2.0 },
        { text: '欢迎收看本期视频', startSec: 5.2, endSec: 8.5 },
      ],
    });
    assert.equal(pruned.removedCount, 1);

    const tl = buildMonotonicTimeline({
      totalDurationSec: 10,
      fps: 30,
      cutRanges: [...sil.silences, ...pruned.removedRanges],
      keptTokens: pruned.keptTokens,
    });
    assert.ok(tl.timeSavedSec > 2);
    for (let i = 1; i < tl.clips.length; i += 1) {
      assert.equal(tl.clips[i].recordInFrames, tl.clips[i - 1].recordOutFrames);
      assert.ok(tl.clips[i].sourceInFrames >= tl.clips[i - 1].sourceOutFrames);
    }

    const edlPath = join(dir, 'roughcut.edl');
    const xmlPath = join(dir, 'roughcut.fcpxml');
    const srtPath = join(dir, 'roughcut.srt');
    exportTimelineEdlXmlSrt({
      title: 'DemoCut',
      fps: 30,
      clips: tl.clips,
      edlOutputPath: edlPath,
      fcpxmlOutputPath: xmlPath,
      srtOutputPath: srtPath,
    });
    assert.ok(readFileSync(edlPath, 'utf8').includes('TITLE: DemoCut'));
    assert.ok(readFileSync(xmlPath, 'utf8').includes('<fcpxml version="1.10">'));
    assert.ok(readFileSync(srtPath, 'utf8').includes('大家好'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 4 tools', () => {
  assert.equal(name, 'dsh-cut-edl');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  let cleanup;
  apply({
    fiber: { uid: 10, signal: { aborted: false } },
    tools: {
      register(t) {
        registered.push(t.name);
        return () => {};
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  });
  assert.equal(registered.length, 4);
  cleanup();
});
