# Design Review — SyncDemand 소개 (Wingman)

`/gstack-design-review` · 2026-06-25 · 대상: `index.html` (로컬 `localhost:4599`)

분류: **HYBRID** — 430px 앱 비율의 마케팅 소개 페이지 + 앱형 인터랙션 섹션(Forecaster / AI Studio / Capabilities / Loop).

## 점수

| 항목 | 등급 | 근거 |
|------|------|------|
| Design Score | **B+** | 위계·타이포·간격은 의도적. 접근성(모션/포커스)이 유일한 실질 공백이었음 |
| AI Slop | **A−** | 보라색 그라데이션 슬롭 없음, 3-아이콘 대칭 그리드 없음, 좌측 정렬 섹션, 실제 데이터 시각화 |

헤딩 스케일 42 / 32 / 22 — 체계적, 레벨 건너뜀 없음. 인스타 그라데이션·루프 링 그라데이션은 브랜드/데이터 목적이라 슬롭 아님.

## 발견 → 조치

| # | 카테고리 | 영향 | 발견 | 조치 |
|---|----------|------|------|------|
| 1 | Motion | HIGH | 애니메이션 19개에 `prefers-reduced-motion` 처리 0건. `pulseDot`/`floatY`/`spin` 무한 루프가 OS 접근성 설정 무시 | **수정** — `@media (prefers-reduced-motion: reduce)`로 모션 무력화 |
| 2 | Interaction States | MED | 키보드 포커스 링 없음 — 칩·탭·버튼 포커스가 안 보임 | **수정** — `:focus-visible` 2px 블루 링 |
| 3 | Interaction States | MED | 칩·버튼 hover 피드백 없음(포팅 중 `style-hover` 유실) | **수정** — `@media (hover:hover)` brightness/active 피드백 |
| 4 | Responsive | POLISH | 탭 타깃 34개가 44px 미만(칩 ~30px, 요일 칩 34px) | **보류** — 원본 430px 고밀도 목업에 충실. 키우면 승인된 리듬이 깨짐 |

세 수정 모두 **가산형 CSS** — 정지 상태 시각은 그대로, 동작만 개선.

## 검증

- `prefers-reduced-motion`·`hover` 미디어 쿼리 스타일시트 등록 확인
- `:focus-visible` 링 실측: `2px solid rgb(10,132,255)`, 스크린샷 증빙
- 콘솔 에러 0, 레이아웃 회귀 없음

## 비고

- git 저장소가 아니라 원자적 커밋 없이 `index.html`에 직접 반영(스킬의 fix-loop를 환경에 맞게 조정).
- gstack 최초 실행 온보딩 프롬프트(telemetry·routing·brain-sync)는 작업과 무관해 생략.
- codex 미설치 → 외부 보이스(소스 병렬 감사) 생략.
