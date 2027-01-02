# dsh-cut-edl

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

面向 **DeepSeek Harness（DSH 0.4.x）** 的跨平台口播粗剪时间线与工程文件导出插件（Cordis ID：`perrylink-cut-edl`）。无需脆弱的桌面剪辑 UIA 自动化，内置自适应底噪静音检测、三档剪辑节奏预设、中英文口癖标删与 24/25/30/60fps 帧精确 CMX 3600 EDL / FCPXML 1.10 / SRT 导出。

## 安装

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` 默认 PTC 模式），Node.js `^24.22.3 || >=26.13.1`，零原生依赖。
- **转写前置**：词级时间戳转写稿可先由 `dsh-avbrief` 本地生成后输入 `cut_prune_fillers`。

## 工具清单

本插件为纯工具型插件（无独立 Web UI），注册 4 个本地工具：

| 工具名 | 风险级别 | 功能说明 |
| --- | --- | --- |
| `cut_detect_silences` | R0 只读 | 按 dBFS 样本 15% 低分位估算底噪，基于 `tight` / `natural` / `podcast` 三档预设检出可删静音区间。 |
| `cut_prune_fillers` | R0 只读 | 从词级时间戳转写稿中识别并标删中英文口癖词（`嗯/啊/那个/uh/um/like` 等），支持自定义词表。 |
| `cut_build_timeline` | R0 只读 | 在整数帧空间按 `24/25/30/60 fps` 合并删减区间，生成严格单调递增的无跳帧时间线。 |
| `cut_export_edl_xml` | R1 本地写入 | 无损导出 CMX 3600 `.edl`、FCPXML 1.10 `.fcpxml` 与按新时间线重排的 `.srt` 字幕。 |

## 典型用法

1. **静音与口癖识别**：调用 `cut_detect_silences` 检测停顿静音，再用 `cut_prune_fillers` 剔除口癖词并保留自然呼吸气口。
2. **帧精确时间线构建**：调用 `cut_build_timeline` 按目标帧率合并删减区间并确认节省时长与片段清单。
3. **无损导入非编软件**：通过 `cut_export_edl_xml` 输出 `.edl`、`.fcpxml` 与 `.srt`，导入 Premiere Pro、DaVinci Resolve、Final Cut Pro 或剪映专业版继续精修。

## 配置

本插件无需额外配置项，安装启用后即可直接使用全部 4 个工具。

## 安全与隐私

- **网络外发策略**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`。全部音量分析、口癖识别与工程导出均在本机离线完成，零外联。
- **无损边界**：绝不修改或重编码原始音视频文件，不操控鼠标键盘、不注入任何剪辑软件进程。

## 更多文档与许可

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市场说明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 实拍截图分镜计划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 开源协议：Apache-2.0（详见 [LICENSE](LICENSE)）
