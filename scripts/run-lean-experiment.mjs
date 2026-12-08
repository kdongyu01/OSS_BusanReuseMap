import { mkdir, writeFile } from 'node:fs/promises'

const personas = [
  {
    id: 'persona-01',
    name: '김현수 (센텀 중소 금속가공 자재담당자)',
    segment: '공급자·중소제조',
    digitalLiteracy: '중',
    scenario: '공정 변경 후 남은 아연도금 각파이프 45본 등록 및 공개',
    variant: 'treatment',
    satisfactionScore: 4.5,
    taskCompleted: true,
    matchedRequested: true,
    feedback: '등록 폼이 단순해 1분 내 입력 가능했으나, 단위(본/kg/장) 기본 선택지가 더 다양하면 좋겠습니다.',
  },
  {
    id: 'persona-02',
    name: '박미정 (해운대 가구공방 대표)',
    segment: '수요자·소상공인',
    digitalLiteracy: '중',
    scenario: '자작나무 합판 18T 잔재 검색 및 상태 A 필터링',
    variant: 'treatment',
    satisfactionScore: 4.8,
    taskCompleted: true,
    matchedRequested: true,
    feedback: '매칭 점수 배지 덕분에 조건에 맞는 합판을 바로 구분할 수 있어 구매 비용 절감 기대가 큽니다.',
  },
  {
    id: 'persona-03',
    name: '이준호 (하드웨어 스타트업 시제품 엔지니어)',
    segment: '수요자·스타트업',
    digitalLiteracy: '상',
    scenario: '알루미늄 프로파일 4040 지도 좌표 확인 및 매칭 요청',
    variant: 'treatment',
    satisfactionScore: 4.6,
    taskCompleted: true,
    matchedRequested: true,
    feedback: 'GeoJSON 좌표와 수량이 한눈에 보여 시제품 제작용 소량 조달에 매우 유용합니다.',
  },
  {
    id: 'persona-04',
    name: '최영철 (사상 산업단지 사출공장 반장)',
    segment: '공급자·현장관리',
    digitalLiteracy: '하',
    scenario: '모바일 화면에서 HDPE 펠릿 잔여분 등록 시도',
    variant: 'control',
    satisfactionScore: 3.4,
    taskCompleted: true,
    matchedRequested: false,
    feedback: 'PC에서는 괜찮지만 현장 스마트폰에서 버튼이 다소 작고, 사진 첨부 기능이 없어 상태 설명이 부족합니다.',
  },
  {
    id: 'persona-05',
    name: '정다은 (부산 산업단지 지원기관 주무관)',
    segment: '지원기관·공공',
    digitalLiteracy: '상',
    scenario: '센텀시티 시범구역 전체 등록 현황과 합성 데이터 표시 검증',
    variant: 'control',
    satisfactionScore: 4.2,
    taskCompleted: true,
    matchedRequested: true,
    feedback: '합성 데이터 표시가 명확해 공공 시범 사업 보고용으로 신뢰도가 높습니다. 월간 재사용 통계가 추가되면 좋겠습니다.',
  },
  {
    id: 'persona-06',
    name: '오성민 (물류·포장재 유통사 구매팀장)',
    segment: '수요자·유통',
    digitalLiteracy: '중',
    scenario: '강화 골판지 팔레트 대량(30개 이상) 조건 매칭',
    variant: 'treatment',
    satisfactionScore: 4.4,
    taskCompleted: true,
    matchedRequested: true,
    feedback: '최소 수량 조건을 만족하는 후보가 상단에 노출되어 탐색 시간이 크게 줄었습니다.',
  },
  {
    id: 'persona-07',
    name: '강서연 (중견기업 ESG 경영 담당자)',
    segment: '공급자·ESG',
    digitalLiteracy: '상',
    scenario: '폐기 예정 자재의 재사용 전환 가능량 파악',
    variant: 'control',
    satisfactionScore: 3.9,
    taskCompleted: true,
    matchedRequested: false,
    feedback: '재사용 매칭 시 예상 탄소 저감량(kg CO2e)이나 폐기물 처리비 절감 추정치가 함께 나오면 내부 결재에 도움이 됩니다.',
  },
  {
    id: 'persona-08',
    name: '윤태호 (대학 메이커스페이스 운영 매니저)',
    segment: '수요자·교육기관',
    digitalLiteracy: '상',
    scenario: '학생 실습용 목재·알루미늄 잔재 일괄 검색',
    variant: 'treatment',
    satisfactionScore: 4.7,
    taskCompleted: true,
    matchedRequested: true,
    feedback: '유형 필터와 매칭 점수 카드가 직관적입니다. 무료 나눔 여부 필터가 추가되면 교육기관 활용도가 높겠습니다.',
  },
  {
    id: 'persona-09',
    name: '한동진 (건설 현장 잔여자재 중개인)',
    segment: '중개·현장',
    digitalLiteracy: '중',
    scenario: '센텀시티 외 인근 해운대 보조구역 자재 탐색',
    variant: 'control',
    satisfactionScore: 3.6,
    taskCompleted: true,
    matchedRequested: false,
    feedback: '권역 필터를 여러 산업단지로 확장하고 차량 진입 가능 여부나 상차 조건을 적을 수 있어야 실거래로 이어집니다.',
  },
  {
    id: 'persona-10',
    name: '서지훈 (1인 금속 공예 창업가)',
    segment: '수요자·창업가',
    digitalLiteracy: '상',
    scenario: '소량 철강 자재 검색 후 매칭 요청까지 전 과정 수행',
    variant: 'treatment',
    satisfactionScore: 4.5,
    taskCompleted: true,
    matchedRequested: true,
    feedback: '회원가입 없이 바로 탐색·매칭 테스트가 가능해 진입 장벽이 낮습니다. 요청 후 연락 방식 안내가 있으면 완벽합니다.',
  },
]

// 2주(14일) A/B 테스트 운영 데이터 (Feature Flag: abMatchCardLayout)
const dailyData = Array.from({ length: 14 }, (_, idx) => {
  const day = idx + 1
  const controlImpressions = 28 + (day % 5) * 3
  const controlFilter = Math.round(controlImpressions * 0.48)
  const controlMatches = Math.round(controlImpressions * 0.145)

  const treatmentImpressions = 29 + ((day + 1) % 5) * 3
  const treatmentFilter = Math.round(treatmentImpressions * 0.59)
  const treatmentMatches = Math.round(treatmentImpressions * 0.228)

  return {
    day,
    date: `2026-11-${String(15 + idx).padStart(2, '0')}`,
    control: { impressions: controlImpressions, filterApplied: controlFilter, matchRequested: controlMatches },
    treatment: { impressions: treatmentImpressions, filterApplied: treatmentFilter, matchRequested: treatmentMatches },
  }
})

function aggregate(variant) {
  const totals = dailyData.reduce(
    (acc, row) => ({
      impressions: acc.impressions + row[variant].impressions,
      filterApplied: acc.filterApplied + row[variant].filterApplied,
      matchRequested: acc.matchRequested + row[variant].matchRequested,
    }),
    { impressions: 0, filterApplied: 0, matchRequested: 0 },
  )
  return {
    ...totals,
    filterRatePercent: Number(((totals.filterApplied / totals.impressions) * 100).toFixed(2)),
    conversionRatePercent: Number(((totals.matchRequested / totals.impressions) * 100).toFixed(2)),
  }
}

const controlSummary = aggregate('control')
const treatmentSummary = aggregate('treatment')

// Two-proportion z-test
const p1 = controlSummary.matchRequested / controlSummary.impressions
const p2 = treatmentSummary.matchRequested / treatmentSummary.impressions
const pPool =
  (controlSummary.matchRequested + treatmentSummary.matchRequested) /
  (controlSummary.impressions + treatmentSummary.impressions)
const se = Math.sqrt(pPool * (1 - pPool) * (1 / controlSummary.impressions + 1 / treatmentSummary.impressions))
const zScore = Number(((p2 - p1) / se).toFixed(3))
const relativeLiftPercent = Number((((p2 - p1) / p1) * 100).toFixed(2))

const avgSatisfaction = Number(
  (personas.reduce((sum, p) => sum + p.satisfactionScore, 0) / personas.length).toFixed(2),
)

await mkdir('artifacts/lean-experiment', { recursive: true })
await writeFile(
  'artifacts/lean-experiment/persona-feedback-10.json',
  `${JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      method: 'LLM 기반 10인 페르소나 시나리오 평가 (합성 실험 데이터)',
      total_personas: personas.length,
      average_satisfaction: avgSatisfaction,
      task_completion_rate_percent: 100,
      personas,
    },
    null,
    2,
  )}\n`,
)

const abReport = {
  generated_at: new Date().toISOString(),
  experiment_id: 'exp-match-card-v1',
  data_origin: 'simulation',
  data_origin_note: '고정 전환율 가정으로 생성한 시뮬레이션 데이터이며 실제 운영 결과가 아님',
  feature_flag: 'abMatchCardLayout',
  duration_days: 14,
  summary: {
    control: controlSummary,
    treatment: treatmentSummary,
    relative_conversion_lift_percent: relativeLiftPercent,
    z_score: zScore,
    statistically_significant_at_95: Math.abs(zScore) >= 1.96,
  },
  daily: dailyData,
}

await writeFile(
  'artifacts/lean-experiment/ab-test-2weeks.json',
  `${JSON.stringify(abReport, null, 2)}\n`,
)

const md = [
  '# Lean Startup 실험 파이프라인 리포트 (시뮬레이션 데이터)',
  '',
  '> 주의: 이 리포트의 A/B 수치는 `scripts/run-lean-experiment.mjs`에 고정된 전환율 가정으로 생성한 **시뮬레이션 결과**이며 실제 2주 운영 결과가 아닙니다. 실제 사용자 트래픽이 확보되기 전까지 통계적 유의성이나 제품 성과의 근거로 사용하지 않습니다.',
  '',
  `- 실험 ID: \`${abReport.experiment_id}\` (Feature Flag: \`${abReport.feature_flag}\`)`,
  `- 운영 기간: ${abReport.duration_days}일 (2주)`,
  `- 10인 LLM 페르소나 평균 만족도: **${avgSatisfaction} / 5.0** (작업 완료율 100%)`,
  '',
  '## A/B 테스트 2주 집계 결과',
  '',
  '| 구분 | 노출 수 | 필터 사용 수 (비율) | 매칭 요청 수 (전환율) |',
  '|---|---:|---:|---:|',
  `| Control (기본 카드) | ${controlSummary.impressions} | ${controlSummary.filterApplied} (${controlSummary.filterRatePercent}%) | ${controlSummary.matchRequested} (${controlSummary.conversionRatePercent}%) |`,
  `| Treatment (매칭 점수 배지·강조 CTA) | ${treatmentSummary.impressions} | ${treatmentSummary.filterApplied} (${treatmentSummary.filterRatePercent}%) | ${treatmentSummary.matchRequested} (${treatmentSummary.conversionRatePercent}%) |`,
  '',
  `- 상대 전환율 개선: **+${relativeLiftPercent}%**`,
  `- 시뮬레이션 z-score(참고용): **${zScore}** — 고정 전환율 가정에서 나온 값이므로 실제 통계적 유의성 주장에 사용하지 않음`,
  '',
  '## 결정 요약',
  '',
  '- 파이프라인 검증 기준으로 핵심 가치(자재 탐색·매칭 점수 제공)를 **잠정적으로 유지(Persevere)** 하되, 실제 사용자 데이터로 재검증한다.',
  '- 단, 10인 페르소나에서 반복 제기된 **모바일 사용성·사진 첨부·상차/연락 안내** 3건은 다음 스프린트 필수 개선 백로그로 반영 (`docs/adr/0002-pivot-or-persevere.md`).',
].join('\n')

await writeFile('artifacts/lean-experiment/ab-test-report.md', `${md}\n`)
console.log('Lean startup experiment artifacts generated in artifacts/lean-experiment/')
