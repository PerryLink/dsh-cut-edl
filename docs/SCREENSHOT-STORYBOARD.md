# dsh-cut-edl 实拍截图分镜脚本（Screenshot Storyboard）

> **当前状态**：本插件为纯工具型插件（无独立 Web UI），11 语 README 暂不嵌入占位 `<img>`；待后续在本地 DSH 桌面端完成 `1440×900` 实拍截图后再回填。
> **建议落盘目录**：`C:\dshcap\dsh-cut-edl\`

## 计划分镜（1440×900 PNG，脱敏演示数据）

| 序号 | 目标文件名 | 场景主题 | 展示要素 | 脱敏要求 |
| --- | --- | --- | --- | --- |
| 1 | `01-silence-and-fillers.png` | 静音检测与口癖标删 | 展示调用 `cut_detect_silences`（`natural` 预设）与 `cut_prune_fillers` 输出可删区间与节省时长统计 | 使用公开示例口播片段与脱敏文件名 |
| 2 | `02-build-timeline.png` | 30fps 帧精确时间线构建 | 展示 `cut_build_timeline` 生成的连续保留片段及 `recordInFrames`/`recordOutFrames` 单调衔接摘要 | 不含个人视频路径或真实客户项目名 |
| 3 | `03-export-edl-xml.png` | 三格式工程文件导出 | 展示 `cut_export_edl_xml` 同时产出 `.edl`、`.fcpxml` 与重排 `.srt` 的结果摘要 | 确保输出路径无敏感信息 |

## 实拍验收清单

1. 分辨率统一 `1440×900`，PNG 无裁切、无系统弹窗遮挡。
2. 确认所有媒体路径与字幕内容已脱敏后，再拷入 `docs/screenshots/` 并同步更新 11 语 README。
