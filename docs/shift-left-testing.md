# Shift-Left 테스트 자동화 및 TDD 기록

## 1. 단위 테스트 및 80% 이상 커버리지

- 테스트 러너: Vitest (`vitest.config.ts`, `@vitest/coverage-v8`)
- 커버리지 임계치: `lines >= 80%`, `functions >= 80%`, `branches >= 80%`, `statements >= 80%`
- 측정 범위: `src/app.ts`와 `src/features/**` 로직 모듈입니다. React 화면(`src/ReuseMapApp.tsx`)과 `scripts/`는 커버리지 대상이 아니며 Playwright E2E로 핵심 흐름을 검증합니다.
- CI 자동 실행: `.github/workflows/reusable-node-checks.yml`에서 `npm run test:coverage` 실행으로 기준 미달 시 PR 병합을 차단합니다.

## 2. TDD (Red-Green-Refactor) 핵심 기능 5개 이상 구현

| # | 기능 모듈 | 테스트 파일 | 핵심 검증 항목 |
|---|---|---|---|
| 1 | 잔여자재 등록·검증 (`src/features/materials/catalog.ts`) | `catalog.test.ts` | 필수값·수량·부산 좌표 범위·공개 여부 검증 |
| 2 | 자재 검색·다중 필터 (`src/features/materials/filter.ts`) | `filter.test.ts` | 유형·상태·최소수량·키워드·비공개 제외 |
| 3 | 재사용 후보 매칭 (`src/features/materials/matching.ts`) | `matching.test.ts` | 가중치 점수(45/20/25/10) 및 내림차순 정렬 |
| 4 | GeoJSON 변환·바운딩 (`src/features/materials/geojson.ts`) | `geojson.test.ts` | `[lng, lat]` 좌표 순서 및 빈 입력 처리 |
| 5 | Feature Flag 평가 (`src/features/flags/featureFlags.ts`) | `featureFlags.test.ts` | 환경변수 오버라이드·허용 사용자·해시 일관성 |
| 6 | A/B 테스트 추적 (`src/features/experiments/abTest.ts`) | `abTest.test.ts` | 일관 할당 및 variant별 전환율 계산 |
| 7 | Canary 자동 롤백 (`src/features/rollout/canary.ts`) | `canary.test.ts` | 1→10→50→100 승격 및 이상 지표 자동 롤백 |

## 3. 레거시 코드 테스트 보강 후 리팩토링 (선택)

- 대상: `src/features/legacy/legacyParser.ts` (`legacyParser.test.ts`)
- 빈 줄, 헤더 행, 컬럼 누락, 0 이하 수량 등 경계값 테스트를 먼저 보강한 뒤 리팩토링을 수행해 동작 안정성을 검증했습니다.

## 4. Playwright E2E 테스트 (선택)

- 설정: `playwright.config.ts` (`screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`)
- 시나리오: `e2e/reuse-map.spec.ts` (자재 유형 필터링 → 매칭 요청 → 신규 자재 등록 확인)
- CI 연동: `.github/workflows/e2e.yml`에서 실패 시 스크린샷 및 트레이스를 Artifact로 자동 업로드합니다.
