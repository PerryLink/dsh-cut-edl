# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

Plugin multiplateforme de prémontage et d'export de timeline EDL/FCPXML/SRT pour **DeepSeek Harness (DSH 0.4.x)** (Cordis ID : `perrylink-cut-edl`). Remplace l'automatisation GUI fragile par une détection adaptative des silences, trois rythmes prédéfinis, l'élagage des tics de langage chinois/anglais et un export précis à l'image près (24/25/30/60fps) en CMX 3600 EDL, FCPXML 1.10 et SRT.

## Installation

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **Compatibilité** : DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`, zéro dépendance native.
- **Transcription préalable** : Générez des transcriptions horodatées mot à mot via `dsh-avbrief` avant de les fournir à `cut_prune_fillers`.

## Outils

Plugin uniquement composé d'outils (sans Web UI dédiée) enregistrant 4 outils locaux :

| Outil | Niveau de risque | Description |
| --- | --- | --- |
| `cut_detect_silences` | R0 Lecture seule | Estime le bruit de fond au 15e percentile dBFS et détecte les silences coupables avec les profils `tight` / `natural` / `podcast`. |
| `cut_prune_fillers` | R0 Lecture seule | Repère et marque les mots de remplissage chinois/anglais à partir d'une transcription mot à mot. |
| `cut_build_timeline` | R0 Lecture seule | Fusionne les coupes en espace d'images entières (`24/25/30/60 fps`) pour produire une timeline strictement monotone. |
| `cut_export_edl_xml` | R1 Écriture locale | Exporte sans perte en CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml` et sous-titres `.srt` resynchronisés. |

## Utilisation typique

1. **Détecter silences et tics** : Lancez `cut_detect_silences` puis `cut_prune_fillers` tout en préservant les respirations naturelles.
2. **Construire la timeline** : Appelez `cut_build_timeline` à la cadence voulue pour fusionner les coupes.
3. **Importer dans le logiciel de montage** : Exportez avec `cut_export_edl_xml` vers Premiere Pro, DaVinci Resolve, Final Cut Pro ou Jianying Pro.

## Configuration

Aucune clé de configuration n'est requise. Les 4 outils fonctionnent immédiatement après installation.

## Sécurité et confidentialité

- **Politique réseau** : `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. Toute l'analyse et l'exportation restent locales et hors ligne.
- **Périmètre non destructif** : Ne modifie ni ne réencode jamais les médias sources et n'automatise aucune fenêtre GUI.

## Documentation et licence

- Fiche marché en chinois : [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Fiche marché en anglais : [docs/MARKET-en.md](docs/MARKET-en.md)
- Scénario de captures d'écran : [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licence : Apache-2.0 (voir [LICENSE](LICENSE))
