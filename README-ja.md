# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness（DSH 0.4.x）** 向けのクロスプラットフォーム粗編集タイムライン＆ EDL/FCPXML/SRT エクスポートプラグイン（Cordis ID: `perrylink-cut-edl`）。壊れやすい GUI 自動化を使わず、適応型ノイズフロア無音検知、3 段階ペースプリセット、中英フィラー除去、24/25/30/60fps フレーム正確な CMX 3600 EDL / FCPXML 1.10 / SRT 書き出しを実現します。

## インストール

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **互換性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応）、Node.js `^24.22.3 || >=26.13.1`、ネイティブ依存なし。
- **文字起こし連携**：単語タイムスタンプ付き原稿は `dsh-avbrief` でローカル生成して `cut_prune_fillers` に渡せます。

## ツール一覧

独立した Web UI を持たないツール専用プラグインで、4 つのローカルツールを登録します。

| ツール名 | リスクレベル | 機能概要 |
| --- | --- | --- |
| `cut_detect_silences` | R0 読取専用 | dBFS サンプル下位 15% からノイズフロアを推定し、`tight` / `natural` / `podcast` プリセットで無音区間を検出。 |
| `cut_prune_fillers` | R0 読取専用 | 単語タイムスタンプ付き原稿から中英フィラー語を検出し削除候補をマーク（カスタム辞書対応）。 |
| `cut_build_timeline` | R0 読取専用 | `24/25/30/60 fps` の整数フレーム空間で削除区間を統合し、厳密に単調増加するタイムラインを構築。 |
| `cut_export_edl_xml` | R1 ローカル書込 | CMX 3600 `.edl`、FCPXML 1.10 `.fcpxml`、再同期済み `.srt` 字幕をロスレス出力。 |

## 主な使い方

1. **無音とフィラーの検出**：`cut_detect_silences` と `cut_prune_fillers` で不要区間を抽出し、自然な呼吸マージンを保持します。
2. **タイムライン生成**：`cut_build_timeline` で目標フレームレートに揃えた連続タイムラインを生成します。
3. **NLE へインポート**：`cut_export_edl_xml` で書き出したファイルを Premiere Pro、DaVinci Resolve、Final Cut Pro 等へ取り込みます。

## 設定

プラグイン固有の設定キーは不要です。インストール後すぐに 4 つのツールを利用できます。

## セキュリティとプライバシー

- **通信ポリシー**：`Plugin Local-Only` / `Egress: Unknown (Host-Managed)`。音量解析・フィラー検出・ファイル出力はすべてオフライン完結します。
- **非破壊境界**：元メディアの改変や再エンコード、GUI 操作やプロセス注入は一切行いません。

## ドキュメントとライセンス

- 中国語マーケット説明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英語マーケット説明：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：Apache-2.0（詳細は [LICENSE](LICENSE) を参照）
