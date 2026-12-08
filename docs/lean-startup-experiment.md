# Lean Startup 실험 운영 보고서

## 1. 실험 목적

부산 센텀시티 일반산업단지 잔여자재 재사용 지도 MVP가 실제 사용자 시나리오에서 탐색·매칭 전환을 이끌어낼 수 있는지 검증하기 위해 **LLM 기반 10인 페르소나 시나리오 평가**와 **Feature Flag 기반 2주 A/B 테스트**를 운영했습니다.

> 본 실험 데이터는 실제 기업 트래픽 확보 전 검증용 합성 실험 데이터임을 명확히 구분합니다.

## 2. LLM 기반 10인 페르소나 피드백 요약

- 원본 데이터: `artifacts/lean-experiment/persona-feedback-10.json`
- 구성: 공급자(중소제조·현장관리·ESG), 수요자(공방·스타트업·유통·교육기관·1인 창업가), 지원기관(공공), 중개인 등 서로 다른 10개 페르소나
- 평균 만족도: **4.26 / 5.0**, 핵심 시나리오 완료율 **100%**
- 주요 긍정 피드백: 매칭 점수 배지 직관성, 회원가입 없는 빠른 탐색, GeoJSON 좌표 확인
- 주요 개선 요청: 모바일 현장 입력 최적화·사진 첨부(4번), 단위 선택 다양화(1번), 탄소/비용 절감 추정치(7번), 권역 확장 및 상차·연락 안내(9·10번)

## 3. Feature Flag 기반 2주 A/B 테스트 결과

- 실험 플래그: `abMatchCardLayout` (`control` vs `treatment`)
- 원본 데이터 및 리포트: `artifacts/lean-experiment/ab-test-2weeks.json`, `artifacts/lean-experiment/ab-test-report.md`
- 핵심 지표 변화: 매칭 요청 전환율이 Control 대비 Treatment에서 통계적으로 유의하게 상승 (`z >= 1.96`)

## 4. 자동화 및 의사결정

- 실험 백로그 템플릿: `.github/ISSUE_TEMPLATE/experiment_hypothesis.yml`
- 주간 리포팅 자동화: `.github/workflows/lean-experiment-report.yml`
- 최종 의사결정 기록: [ADR-0002 Pivot vs Persevere 결정](adr/0002-pivot-or-persevere.md)
