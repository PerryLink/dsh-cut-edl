# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness(DSH 0.4.x)**용 크로스 플랫폼 가편집 타임라인 및 EDL/FCPXML/SRT 내보내기 플러그인(Cordis ID: `perrylink-cut-edl`)입니다. 불안정한 GUI 자동화 없이 적응형 노이즈 플로어 무음 감지, 3단계 리듬 프리셋, 중·영 필러 단어 제거, 24/25/30/60fps 프레임 정확 CMX 3600 EDL / FCPXML 1.10 / SRT 내보내기를 지원합니다.

## 설치

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **호환성**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 지원), Node.js `^24.22.3 || >=26.13.1`, 네이티브 의존성 없음.
- **전사 연동**: 단어 타임스탬프 전사본은 `dsh-avbrief`로 로컬 생성한 뒤 `cut_prune_fillers`에 입력할 수 있습니다.

## 도구 목록

독립 Web UI가 없는 도구 전용 플러그인이며 4개의 로컬 도구를 제공합니다.

| 도구 이름 | 위험 등급 | 기능 설명 |
| --- | --- | --- |
| `cut_detect_silences` | R0 읽기 전용 | dBFS 하위 15% 분위수로 배경 잡음을 추정하고 `tight` / `natural` / `podcast` 프리셋으로 무음 구간을 검출합니다. |
| `cut_prune_fillers` | R0 읽기 전용 | 단어 타임스탬프 전사본에서 중·영 필러 단어를 식별해 삭제 후보로 표시합니다. |
| `cut_build_timeline` | R0 읽기 전용 | `24/25/30/60 fps` 정수 프레임 공간에서 삭제 구간을 병합해 단조 증가 타임라인을 생성합니다. |
| `cut_export_edl_xml` | R1 로컬 쓰기 | CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml`, 재동기화된 `.srt` 자막을 무손실 내보냅니다. |

## 주요 사용 흐름

1. **무음·필러 검출**: `cut_detect_silences`와 `cut_prune_fillers`로 불필요한 공백과 군말을 표시하고 호흡 여유를 유지합니다.
2. **프레임 정확 타임라인 생성**: `cut_build_timeline`으로 목표 FPS에 맞춘 연속 타임라인을 구성합니다.
3. **편집기 가져오기**: `cut_export_edl_xml` 결과물을 Premiere Pro, DaVinci Resolve, Final Cut Pro 등에서 열어 정밀 편집합니다.

## 설정

별도의 플러그인 설정 키가 필요하지 않습니다. 설치 즉시 4개 도구를 사용할 수 있습니다.

## 보안 및 개인정보

- **네트워크 정책**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`. 모든 분석과 파일 내보내기는 로컬 오프라인에서 완료됩니다.
- **비파괴 경계**: 원본 미디어를 수정·재인코딩하지 않으며 마우스/키보드 조작이나 프로세스 주입을 수행하지 않습니다.

## 문서 및 라이선스

- 중국어 마켓 안내: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 영어 마켓 안내: [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 계획: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE) 참조)
