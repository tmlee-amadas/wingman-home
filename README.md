# SyncDemand · Wingman — 소개 페이지

claude.ai/design 프로젝트 **창업캠프MCP**의 `SyncDemand 소개.dc.html` 디자인을 실제로 동작하는 standalone 웹페이지로 구현한 결과물이다.

## 실행

빌드 단계가 없다. `index.html` 하나로 끝난다.

```powershell
# 방법 1) 파일 직접 열기
start "index.html"

# 방법 2) 로컬 서버 (권장 — 폰트/레이아웃 동일)
python -m http.server 4599 --directory .
# → http://localhost:4599/index.html
```

## 구성

`index.html` 단일 파일 안에 마크업·CSS·바닐라 JS가 모두 들어 있다. 외부 런타임(`support.js`)이나 프레임워크 의존성이 없다.

| 섹션 | 인터랙션 |
|------|----------|
| Hero | 윙맨 로고(인라인 SVG), 라이브 미니 대시보드 |
| The Problem | 정적 3카드 |
| Forecaster | 날씨×요일 선택 → 품목별 추천 생산량 막대·예상 매출 실시간 계산 |
| AI Studio | 빵·상황·할인·말투 선택 → 인스타 캡션 생성(로딩 → 결과) |
| Three Capabilities | 감지 / 액션 / 학습 탭 전환 |
| The Loop | 6단계 시나리오 플레이어 + 원형 진행 링 + 자동재생 |
| Pricing / Team | 정적 |

## 원본 대비 달라진 점

원본 `.dc.html`은 Claude design 캔버스 전용 포맷이다. `<x-dc>` 템플릿 + `DCLogic` 클래스를 `support.js`가 해석한다. 이를 어디서나 열리는 정적 페이지로 옮기면서 두 가지를 바꿨다.

1. **반응형 로직 → 바닐라 JS**
   `DCLogic` 컴포넌트의 `state`와 `renderVals()`(예측 수식·칩 스타일·진행 링 계산 등)를 그대로 포팅했다. 동작·숫자는 원본과 동일하다.

2. **AI 캡션 생성**
   원본은 캔버스 안에서 `window.claude.complete()`를 호출했다. standalone 빌드는 설정 없이 어디서나 돌아가도록 로컬 생성기(말투·상황·할인 조합 기반)를 쓴다. 단, `window.claude`가 존재하면(=캔버스에 임베드되면) 자동으로 실제 모델 호출 경로로 동작한다.

## 로고

`wingman_logo.png` — 사용자가 제공한 원본 Wingman 로고에서 **윙 마크만 크롭**한 것이다. 원본은 윙 + "WINGMAN" 워드마크 조합인데, 토바·클로징에는 이미 "Wingman" 텍스트가 따로 있어 윙 마크만 아이콘으로 쓴다. 흰 배경을 투명으로 키잉해, 밝은 배경(토바·히어로 `mix-blend-mode: multiply`)과 다크 클로징(투명 합성, `opacity: 0.92`) 양쪽에서 깔끔하게 앉는다.

## 참고

- `_design_src/SyncDemand 소개.dc.html` — 원본 디자인 소스
- `_design_src/logic.js` — 원본 `DCLogic` 컴포넌트(포팅 기준)
