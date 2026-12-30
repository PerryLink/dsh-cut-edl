import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  buildMonotonicTimeline,
  detectAdaptiveSilences,
  exportTimelineEdlXmlSrt,
  pruneFillerTokens,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

const FPS = [24, 25, 30, 60] as const

export function createCutEdlTools() {
  const detectSilencesTool = defineTool({
    name: 'cut_detect_silences',
    description:
      'Detect silence intervals using adaptive noise-floor estimation and pacing presets (tight, natural, podcast).',
    parameters: {
      samplesDb: { type: 'array', items: { type: 'number' }, required: true, description: 'Audio loudness samples in dB' },
      hopSec: { type: 'number', required: true, description: 'Sample hop in seconds' },
      preset: { type: 'string', enum: ['tight', 'natural', 'podcast'], default: 'natural', description: 'Pacing preset' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(detectAdaptiveSilences({ ...args, preset: args.preset ?? 'natural' }))
    },
  })

  const pruneFillersTool = defineTool({
    name: 'cut_prune_fillers',
    description: 'Identify and mark filler words (嗯/那个/就是/uh/um/like) from timed transcript tokens for removal.',
    parameters: {
      tokens: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            text: { type: 'string', required: true },
            startSec: { type: 'number', required: true },
            endSec: { type: 'number', required: true },
          },
        },
      },
      customFillers: { type: 'array', items: { type: 'string' }, description: 'Extra filler words to remove' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(pruneFillerTokens(args))
    },
  })

  const buildTimelineTool = defineTool({
    name: 'cut_build_timeline',
    description:
      'Build a deterministic, FPS-aligned (24/25/30/60fps) strictly monotonic rough-cut timeline by removing cut intervals.',
    parameters: {
      totalDurationSec: { type: 'number', required: true, description: 'Source duration in seconds' },
      fps: { type: 'number', enum: FPS, default: 30, description: 'Timeline frame rate' },
      cutRanges: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            startSec: { type: 'number', required: true },
            endSec: { type: 'number', required: true },
            reason: { type: 'string' },
          },
        },
      },
      keptTokens: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            text: { type: 'string', required: true },
            startSec: { type: 'number', required: true },
            endSec: { type: 'number', required: true },
          },
        },
      },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(buildMonotonicTimeline({ ...args, fps: args.fps ?? 30 }))
    },
  })

  const exportTool = defineTool({
    name: 'cut_export_edl_xml',
    description: 'Export monotonic timeline clips to standard CMX 3600 EDL, FCPXML 1.10, and SRT subtitle files.',
    parameters: {
      title: { type: 'string', required: true, description: 'Timeline title used in export headers' },
      reelName: { type: 'string' },
      fps: { type: 'number', enum: FPS, default: 30 },
      clips: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            index: { type: 'integer', required: true },
            sourceInSec: { type: 'number', required: true },
            sourceOutSec: { type: 'number', required: true },
            recordInSec: { type: 'number', required: true },
            recordOutSec: { type: 'number', required: true },
            sourceInFrames: { type: 'integer', required: true },
            sourceOutFrames: { type: 'integer', required: true },
            recordInFrames: { type: 'integer', required: true },
            recordOutFrames: { type: 'integer', required: true },
            subtitle: { type: 'string' },
          },
        },
      },
      edlOutputPath: { type: 'string' },
      fcpxmlOutputPath: { type: 'string' },
      srtOutputPath: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: (args) => !args.edlOutputPath && !args.fcpxmlOutputPath && !args.srtOutputPath,
    async execute(args) {
      return boundedJson(exportTimelineEdlXmlSrt({ ...args, fps: args.fps ?? 30 }))
    },
  })

  return [detectSilencesTool, pruneFillersTool, buildTimelineTool, exportTool]
}
