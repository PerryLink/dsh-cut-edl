# dsh-cut-edl

[![npm version](https://img.shields.io/npm/v/dsh-cut-edl?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-cut-edl)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-cut-edl?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-cut-edl?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的跨平台口播粗剪时间线与 EDL/FCPXML/SRT 导出插件：零脆弱 Windows 剪映 UIA 自动化，内置自适应底噪静音检测、三档剪辑节奏预设、中英文口癖标删与 24/25/30/60fps 帧精确单调时间线导出。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部音量包络分析、口癖识别、时间线重排与 EDL/FCPXML/SRT 导出均在本机离线完成，零外联）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（剪辑摘要、节省时长与片段清单会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-cut-edl`（Cordis 行 ID `perrylink-cut-edl`）面向口播、访谈、课程与播客视频创作者。市面上不少自动剪辑脚本依赖极易随版本更新失效的 Windows 剪映 UIA 模拟点击，既脆弱又不跨平台。本插件直接输出影视与自媒体剪辑软件通用的工业标准工程交换文件——**CMX 3600 EDL**、**FCPXML 1.10** 与重排后的 **SRT 字幕**，在 Premiere Pro、DaVinci Resolve、Final Cut Pro 与剪映专业版中均可无损导入并保留原素材二次精修空间。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

2. 确认 profile 中已挂载 `perrylink-cut-edl`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-cut-edl'
```

### 装完后第一句试试

> 按 `natural` 节奏检测这段口播音量样本里的停顿静音，结合词级时间戳剔除“嗯、那个、就是”等口癖，按 30fps 生成单调连续时间线并同时导出 `.edl`、`.fcpxml` 和同步重排后的 `.srt` 字幕。

卸载请执行 `dsh plugin --profile <name> remove dsh-cut-edl`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **自适应底噪静音检测**：根据 dBFS 样本的 15% 低分位自动估算环境底噪，提供 `tight`（紧凑口播）、`natural`（自然对话）与 `podcast`（播客访谈）三档节奏预设，并保留前后呼吸气口缓冲防“电锯感”。
- **中英文口癖精准标删**：内置 `嗯 / 啊 / 呃 / 那个 / 就是 / uh / um / like` 等常见口癖表并支持自定义扩展。
- **帧精确单调递增时间线**：在整数帧空间合并重叠剪辑区间，严格对齐 `24 / 25 / 30 / 60 fps`，确保 `recordInFrames` 与 `recordOutFrames` 首尾无缝衔接、绝不重叠跳帧。
- **三格式工业标准一键导出**：同步产出 CMX 3600 `.edl`（SMPTE 非丢帧时间码）、`.fcpxml` 1.10 与按新时间线重算偏移的 `.srt` 字幕。

## 工作原理

`cut_detect_silences` 估算自适应阈值并输出静音删减区间；`cut_prune_fillers` 筛出带时间戳的口癖片段；`cut_build_timeline` 在整数帧空间合并所有删减区间并反转生成连续保留片段；`cut_export_edl_xml` 原子写出 EDL、FCPXML 与 SRT 文件。

## 命令、工具与界面

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `cut_detect_silences` | R0（只读） | 基于自适应底噪与三档节奏预设检出可删静音区间 |
| `cut_prune_fillers` | R0（只读） | 从词级时间戳转写稿中识别并标删中英文口癖词 |
| `cut_build_timeline` | R0（只读） | 按 24/25/30/60fps 帧精确合并删减区间，生成严格单调时间线 |
| `cut_export_edl_xml` | R1（本地写入） | 导出标准 CMX 3600 EDL、FCPXML 1.10 与同步重排 SRT 字幕 |

## 配置

```yaml
- insert:
    - id: perrylink-cut-edl
      name: 'dsh-cut-edl'
```

## 安全边界、权限与已知限制

- **无损工程导出**：绝不修改或重编码原始视频/音频文件，所有粗剪均以时间线工程文件呈现，导入非编软件后随时可微调入出点。
- **零 GUI 自动化风险**：不操控鼠标键盘、不注入剪映/PR 进程，Windows / macOS / Linux 全平台一致稳定。
- **转写前置**：词级时间戳转写稿可先由 `dsh-avbrief` 本地生成后输入 `cut_prune_fillers`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **导出 EDL 后导入 DaVinci Resolve 或 Premiere 会不会音画不同步？**
  不会。所有入出点均先按目标帧率（24/25/30/60fps）量化到整数帧，确保单调连续且无浮点累积漂移。
- **静音剪得太紧听起来很喘怎么办？**
  将 `preset` 切换为 `natural` 或 `podcast`，插件会自动在每个保留片段首尾留出更宽裕的 `paddingSec` 气口缓冲。
- **需要安装 FFmpeg 吗？**
  生成时间线与导出 EDL/FCPXML/SRT 零 FFmpeg 依赖；若需从原始视频直接提取音量分贝数组，可搭配本机 FFmpeg 或 `dsh-avbrief`。

## 生态与互操作

可与 `dsh-avbrief`（本地生成词级时间戳字幕）及 `dsh-pod-brief`（播客长音频分段梳理）无缝串联。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-cut-edl`
<!-- /automd:footer -->
