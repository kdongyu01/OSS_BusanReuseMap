# OSS 부산 잔여자재 재사용 지도

`OSS_BusanReuseMap`은 부산 센텀시티 일반산업단지를 시범 지역으로 삼아 산업단지에서 발생하는 잔여자재와 필요한 자재를 연결하는 오픈소스 MVP입니다.

현재 저장소에는 프로젝트 관리, 협업 문서화, CI/CD, Workflow 최적화, GitHub Packages·Docker·보안 자동화, 멀티 플랫폼 배포, Feature Flags·A/B 테스트·Canary 롤아웃, Shift-Left TDD·E2E 테스트, Lean Startup 실험 체계가 모두 구축되어 있습니다. 서비스 화면과 실험 데이터는 실제 기업 데이터가 확보·검증되기 전까지 시제품 상태로 취급합니다.

## DORA 메트릭 대시보드

![DORA Metrics Dashboard](docs/assets/dora-dashboard.svg)

실시간 수집 결과는 [DORA Actions Workflow](https://github.com/kdongyu01/OSS_BusanReuseMap/actions/workflows/dora.yml)에서, 캐시 최적화 결과는 [CI optimization Workflow](https://github.com/kdongyu01/OSS_BusanReuseMap/actions/workflows/ci-optimization.yml)의 Artifact에서 확인할 수 있습니다.

## 구축된 엔지니어링 체계

- **서비스 MVP:** 부산 센텀시티 일반산업단지의 잔여자재 등록, 지도(GeoJSON)·목록 탐색, 조건 기반 재사용 후보 매칭
- **프로젝트 관리:** GitHub Issues 템플릿(Bug/Feature/Experiment), 라벨, `Foundation`·`MVP` Milestone, [GitHub Projects 칸반 보드](https://github.com/users/kdongyu01/projects/5)
- **협업·문서화:** GitHub Flow, Conventional Commits, [PR 리뷰 가이드](docs/review-guide.md), [GitHub Wiki](https://github.com/kdongyu01/OSS_BusanReuseMap/wiki), ADR, SLA 주간 요약
- **CI/CD·최적화:** Node/OS Matrix 테스트, Composite Action·Reusable Workflow, npm 캐시 벤치마크(76.07% 단축), 선택적 배포
- **패키지·Docker·보안:** `@kdongyu01/oss-busan-reuse-utils` GitHub Packages, 멀티스테이지 `Dockerfile` + GHCR 자동 빌드·푸시, Dependabot 정책 및 `npm audit` 보안 스캔 자동화
- **멀티 플랫폼 배포:** [GitHub Pages](https://kdongyu01.github.io/OSS_BusanReuseMap/), PR 프리뷰, Vercel/Netlify 설정, GCP Cloud Run 컨테이너 배포 및 `/health` 헬스체크
- **Feature Flags·점진적 배포:** 4개 Feature Flag, 결정론적 A/B 테스트 및 이벤트 추적, Canary 1%→10%→50%→100% 롤아웃 및 자동 롤백
- **Shift-Left 테스트:** Vitest 단위 테스트(커버리지 80% 이상 임계치 강제), TDD 핵심 기능 5개+, 레거시 파서 리팩토링, Playwright E2E
- **Lean Startup 실험 파이프라인:** LLM 가상 페르소나 10인 시나리오, A/B 지표 리포트 자동화(현재 수치는 시뮬레이션 데이터), 잠정 Pivot/Persevere ADR

## 개발 및 검증

```bash
npm install
npm run dev
npm run lint
npm run test:coverage
npm run build
```

## 문서

- [프로젝트 제안서](docs/project-proposal.md)
- [개발 계획](docs/development-plan.md)
- [데이터 공개 정책](docs/data-policy.md)
- [Getting Started](docs/getting-started.md)
- [Development Guide](docs/development-guide.md)
- [Troubleshooting](docs/troubleshooting.md)
- [DORA 측정 설계](docs/dora.md)
- [Workflow 최적화 리포트](docs/ci-optimization.md)
- [Project 지표 설계](docs/project-metrics.md)
- [ADR 목록](docs/adr/README.md) · [ADR-0002 Persevere 결정](docs/adr/0002-pivot-or-persevere.md)
- [라이선스·Inner Source 로드맵](docs/license-and-innersource.md)
- [Discussions 운영안](docs/discussions.md)
- [GitHub Packages·Docker·보안 자동화](docs/github-packages.md)
- [멀티 플랫폼 배포 전략](docs/multi-platform-deployment.md)
- [Feature Flags·A/B·Canary 롤아웃](docs/feature-flags-and-rollout.md)
- [Shift-Left 테스트 자동화](docs/shift-left-testing.md)
- [Lean Startup 실험 보고서](docs/lean-startup-experiment.md)

## 데이터 원칙

현재 실제 기업 재고 데이터는 확보하지 않았습니다. 공개 저장소에는 공개 데이터 또는 합성 데이터만 사용하며, 합성 데이터는 화면과 문서에서 명확히 표시합니다.
