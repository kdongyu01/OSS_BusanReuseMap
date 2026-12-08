# Feature Flags, A/B 테스트 및 점진적 배포(Canary)

## 1. Feature Flags 도입 (4개)

`src/features/flags/featureFlags.ts`에 4개의 Feature Flag를 정의하고, 환경변수(`VITE_FLAG_*`)와 대상 사용자/세그먼트/롤아웃 비율 기준으로 토글 제어를 구현했습니다.

| 플래그 키 | 환경변수 | 기본 동작 | 대상 제어 기준 |
|---|---|---|---|
| `mapView` | `VITE_FLAG_MAP_VIEW` | 활성 (100%) | 세그먼트(`pilot`, `internal`, `public`) |
| `matchScoreBadge` | `VITE_FLAG_MATCH_SCORE_BADGE` | 점진적 50% | 허용 사용자(`centum-admin`) 우선 + 해시 버킷 50% |
| `quickRegisterForm` | `VITE_FLAG_QUICK_REGISTER_FORM` | 활성 (100%) | 세그먼트 기반 |
| `abMatchCardLayout` | `VITE_FLAG_AB_MATCH_CARD_LAYOUT` | 활성 (100%) | A/B 테스트 레이아웃 제어 |

## 2. A/B 테스트 및 이벤트 추적

- 구현 위치: `src/features/experiments/abTest.ts`
- Variant: `control` (기본 카드 버튼) vs `treatment` (강조 테두리 + 주요 CTA 버튼)
- 일관성 보장: FNV-1a 결정론적 해시(`hashToBucket`)를 사용해 동일 `userId`는 새로고침이나 재방문 시 항상 동일한 variant에 할당됩니다.
- 이벤트 추적: `impression`, `filter_applied`, `match_requested` 이벤트를 기록하고 variant별 전환율(`conversionRate`)을 산출합니다.

## 3. Canary 1% → 10% → 50% → 100% 롤아웃 및 자동 롤백

- 설정 파일: `config/canary-rollout.json`
- 평가 로직: `src/features/rollout/canary.ts`
- 시뮬레이션 스크립트: `scripts/simulate-canary-rollout.mjs` → 결과 로그: `artifacts/canary-rollout-log.json`
- 자동 롤백 조건:
  - `/health` 헬스체크 실패
  - 오류율 > `2.0%`
  - p95 응답 지연 > `500ms`
