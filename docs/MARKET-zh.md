# Cut EDL 市场说明（中文）

## 一句话定位

`dsh-cut-edl`（Cordis ID：`perrylink-cut-edl`）是面向 **DeepSeek Harness（DSH 0.4.x）** 的跨平台口播粗剪时间线与工程文件导出插件，面向口播、访谈、课程与播客视频创作者，彻底告别脆弱的桌面剪辑软件 UIA 模拟点击。

## 核心能力

- **自适应底噪静音检测（`cut_detect_silences`，R0 只读）**：按 dBFS 样本 15% 低分位估算底噪，内置 `tight`、`natural`、`podcast` 三档节奏预设并保留呼吸气口缓冲。
- **中英文口癖标删（`cut_prune_fillers`，R0 只读）**：从词级时间戳转写稿识别“嗯/啊/呃/那个/就是/uh/um/like”等口癖并支持自定义词表扩展（可先用 `dsh-avbrief` 本地生成转写稿）。
- **帧精确单调时间线（`cut_build_timeline`，R0 只读）**：在整数帧空间合并重叠删减区间，严格对齐 `24 / 25 / 30 / 60 fps`，保证无缝衔接不跳帧。
- **三格式工业标准一键导出（`cut_export_edl_xml`，R1 本地写入）**：无损导出 CMX 3600 `.edl`、FCPXML 1.10 `.fcpxml` 与按新时间线重排的 `.srt` 字幕，直接导入 Premiere Pro、DaVinci Resolve、Final Cut Pro 与剪映专业版。

## 为什么选择它

- **无损工程与全平台稳定**：绝不改动或重编码原始音视频，不操控鼠标键盘、不注入进程，Windows / macOS / Linux 一致运行，零原生依赖。
- **隐私边界清晰**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`，全部音轨分析与工程导出均离线完成。

## 安装与配置

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

无需额外插件配置键，安装后即可直接调用全部 4 个工具。

## 兼容性与许可

- **DSH 版本**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` 默认 PTC 模式）
- **Node.js 版本**：`^24.22.3 || >=26.13.1`
- **开源协议**：Apache-2.0（详见 [LICENSE](../LICENSE)）
