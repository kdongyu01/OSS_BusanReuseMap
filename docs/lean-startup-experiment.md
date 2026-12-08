# Lean Startup 실험 파이프라인 보고서

## 1. 목적과 범위

부산 센텀시티 일반산업단지 잔여자재 재사용 지도 MVP의 가설 검증 절차(페르소나 평가 → Feature Flag 기반 A/B 테스트 → 지표 리포트 → Pivot/Persevere 기록)를 **자동화된 파이프라인으로 구축**했습니다.

> [!WARNING]
> 이 문서와 리포트의 수치는 모두 **시뮬레이션·합성 데이터**입니다.
> - 10인 페르소나 피드백은 LLM이 작성한 가상 시나리오 평가이며 실제 사용자 인터뷰가 아닙니다.
> - A/B 수치는 `scripts/run-lean-experiment.mjs`에 고정된 전환율 가정으로 생성했으며, 실제 2주 운영 결과가 아닙니다. 따라서 통계적 유의성이나 제품 성과의 근거로 사용하지 않습니다.
> - 실제 트래픽·사용자 데이터를 수집하면 같은 스크립트와 리포트 구조를 실측 데이터로 교체합니다.

## 2. LLM 기반 10인 페르소나 시나리오 (가상)

- 생성 위치: `scripts/run-lean-experiment.mjs`가 만드는 `persona-feedback-10.json` (GitHub Actions Artifact)
- 구성: 공급자(중소제조·현장관리·ESG), 수요자(공방·스타트업·유통·교육기관·1인 창업가), 지원기관, 중개인 등 서로 다른 10개 페르소나
- 시나리오에서 반복적으로 나온 가설: 모바일 현장 입력, 사진 첨부, 단위 선택 다양화, 절감 효과 추정, 권역 확장, 연락·상차 안내
- 위 항목은 **실제 사용자 검증이 필요한 가설**이며 확정된 요구사항이 아닙니다.

## 3. Feature Flag 기반 A/B 테스트 파이프라인

- 실험 플래그: `abMatchCardLayout` (`control` vs `treatment`), 플래그가 꺼지면 항상 `control`로 표시합니다.
- 결과 리포트(`ab-test-2weeks.json`, `ab-test-report.md`)는 `lean-experiment-report.yml` 실행 후 Actions Artifact로 제공되며 `data_origin: simulation`이 표시됩니다.

## 4. 자동화와 의사결정

- 실험 백로그 템플릿: `.github/ISSUE_TEMPLATE/experiment_hypothesis.yml`
- 주간 리포트 자동화: `.github/workflows/lean-experiment-report.yml`
- 의사결정 기록: [ADR-0002](adr/0002-pivot-or-persevere.md) (실제 데이터 확보 전까지 잠정 결정)
