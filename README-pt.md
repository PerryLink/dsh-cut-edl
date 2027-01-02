# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

Plugin multiplataforma de corte bruto e exportação de linhas do tempo EDL/FCPXML/SRT para **DeepSeek Harness (DSH 0.4.x)** (Cordis ID: `perrylink-cut-edl`). Substitui automações frágeis de GUI por detecção adaptativa de silêncio, três perfis de ritmo, remoção de vícios de linguagem em chinês/inglês e exportação precisa por quadro (24/25/30/60fps) em CMX 3600 EDL, FCPXML 1.10 e SRT.

## Instalação

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **Compatibilidade**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão de `0.4.1-alpha.1`), Node.js `^24.22.3 || >=26.13.1`, zero dependências nativas.
- **Transcrição prévia**: Gere transcrições com timestamps por palavra localmente via `dsh-avbrief` antes de chamar `cut_prune_fillers`.

## Ferramentas

Plugin somente de ferramentas (sem Web UI própria) com 4 ferramentas locais:

| Ferramenta | Nível de risco | Descrição |
| --- | --- | --- |
| `cut_detect_silences` | R0 Somente leitura | Estima o ruído de fundo no percentil 15 de dBFS e detecta silêncios com presets `tight` / `natural` / `podcast`. |
| `cut_prune_fillers` | R0 Somente leitura | Identifica e marca muletas verbais em chinês/inglês a partir de transcrições por palavra, com dicionário customizável. |
| `cut_build_timeline` | R0 Somente leitura | Mescla cortes em espaço inteiro de quadros (`24/25/30/60 fps`) gerando linha do tempo estritamente monotônica. |
| `cut_export_edl_xml` | R1 Escrita local | Exporta sem perdas CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml` e legendas `.srt` ressincronizadas. |

## Fluxo típico

1. **Detectar silêncios e vícios**: Execute `cut_detect_silences` e `cut_prune_fillers` mantendo margens naturais de respiração.
2. **Montar linha do tempo**: Use `cut_build_timeline` no FPS alvo para consolidar intervalos e estimar o tempo economizado.
3. **Importar no editor**: Exporte com `cut_export_edl_xml` para Premiere Pro, DaVinci Resolve, Final Cut Pro ou Jianying Pro.

## Configuração

Nenhuma chave de configuração do plugin é necessária. Todas as 4 ferramentas funcionam imediatamente após a instalação.

## Segurança e privacidade

- **Política de rede**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. Toda a análise e exportação ocorre localmente offline.
- **Limite não destrutivo**: Nunca altera ou recodifica mídias originais nem controla janelas de GUI.

## Documentação e licença

- Ficha de mercado em chinês: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Ficha de mercado em inglês: [docs/MARKET-en.md](docs/MARKET-en.md)
- Roteiro de capturas de tela: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- Licença: Apache-2.0 (consulte [LICENSE](LICENSE))
