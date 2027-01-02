# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

面向 **DeepSeek Harness（DSH 0.4.x）** 的跨平台口播粗剪時間線與工程檔案匯出外掛（Cordis ID：`perrylink-cut-edl`）。無需脆弱的桌面剪輯 UIA 自動化，內建自適應底噪靜音偵測、三檔剪輯節奏預設、中英文口癖標刪與 24/25/30/60fps 幀精確 CMX 3600 EDL / FCPXML 1.10 / SRT 匯出。

## 安裝

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **相容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` 預設 PTC 模式），Node.js `^24.22.3 || >=26.13.1`，零原生相依。
- **轉寫前置**：詞級時間戳轉寫稿可先由 `dsh-avbrief` 本地生成後輸入 `cut_prune_fillers`。

## 工具清單

本外掛為純工具型外掛（無獨立 Web UI），提供 4 個本地工具：

| 工具名稱 | 風險等級 | 功能說明 |
| --- | --- | --- |
| `cut_detect_silences` | R0 唯讀 | 依 dBFS 樣本 15% 低分位估算底噪，透過 `tight` / `natural` / `podcast` 三檔預設偵測可刪靜音區間。 |
| `cut_prune_fillers` | R0 唯讀 | 從詞級時間戳轉寫稿識別並標刪中英文口癖詞，支援自訂詞表。 |
| `cut_build_timeline` | R0 唯讀 | 在整數幀空間依 `24/25/30/60 fps` 合併刪減區間，產出嚴格單調遞增的無跳幀時間線。 |
| `cut_export_edl_xml` | R1 本地寫入 | 無損匯出 CMX 3600 `.edl`、FCPXML 1.10 `.fcpxml` 與同步重排的 `.srt` 字幕。 |

## 典型用法

1. **靜音與口癖識別**：呼叫 `cut_detect_silences` 與 `cut_prune_fillers` 標記停頓與口癖並保留自然呼吸氣口。
2. **幀精確時間線建構**：以 `cut_build_timeline` 依目標幀率合併區間並確認節省時長。
3. **無損匯入非編軟體**：透過 `cut_export_edl_xml` 輸出 `.edl`、`.fcpxml` 與 `.srt`，匯入 Premiere Pro、DaVinci Resolve、Final Cut Pro 或剪映專業版精修。

## 設定

本外掛無需額外設定鍵，安裝啟用後即可直接使用全部 4 個工具。

## 安全與隱私

- **網路外發策略**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`。所有音量分析與工程匯出皆於本機離線完成，零外聯。
- **無損邊界**：絕不修改或重編碼原始音視訊，不模擬滑鼠鍵盤、不注入剪輯軟體行程。

## 更多文件與授權

- 中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市場說明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 實拍截圖分鏡計畫：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 開源授權：Apache-2.0（詳見 [LICENSE](LICENSE)）
