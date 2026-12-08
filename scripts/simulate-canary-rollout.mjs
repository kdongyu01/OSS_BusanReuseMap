import { mkdir, readFile, writeFile } from 'node:fs/promises'

const config = JSON.parse(await readFile('config/canary-rollout.json', 'utf8'))

function evaluate(stage, metrics) {
  if (!metrics.healthcheckOk) {
    return { stage, action: 'rollback', nextStage: 0, reason: '헬스체크 실패로 자동 롤백' }
  }
  if (metrics.errorRatePercent > config.thresholds.maxErrorRatePercent) {
    return {
      stage,
      action: 'rollback',
      nextStage: 0,
      reason: `오류율 ${metrics.errorRatePercent}% > 임계치 ${config.thresholds.maxErrorRatePercent}%`,
    }
  }
  if (metrics.p95LatencyMs > config.thresholds.maxP95LatencyMs) {
    return {
      stage,
      action: 'rollback',
      nextStage: 0,
      reason: `p95 지연시간 ${metrics.p95LatencyMs}ms > 임계치 ${config.thresholds.maxP95LatencyMs}ms`,
    }
  }
  const idx = config.stages.indexOf(stage)
  if (idx === config.stages.length - 1) {
    return { stage, action: 'complete', nextStage: 100, reason: '100% 전체 배포 완료' }
  }
  return { stage, action: 'promote', nextStage: config.stages[idx + 1], reason: '정상 지표 확인 → 다음 단계 승격' }
}

const normalScenario = [
  { stage: 1, metrics: { errorRatePercent: 0.2, p95LatencyMs: 140, healthcheckOk: true } },
  { stage: 10, metrics: { errorRatePercent: 0.4, p95LatencyMs: 175, healthcheckOk: true } },
  { stage: 50, metrics: { errorRatePercent: 0.6, p95LatencyMs: 210, healthcheckOk: true } },
  { stage: 100, metrics: { errorRatePercent: 0.5, p95LatencyMs: 195, healthcheckOk: true } },
].map((step) => ({ ...step, decision: evaluate(step.stage, step.metrics) }))

const rollbackScenario = [
  { stage: 1, metrics: { errorRatePercent: 0.3, p95LatencyMs: 150, healthcheckOk: true } },
  { stage: 10, metrics: { errorRatePercent: 4.8, p95LatencyMs: 620, healthcheckOk: true } },
].map((step) => ({ ...step, decision: evaluate(step.stage, step.metrics) }))

const log = {
  generated_at: new Date().toISOString(),
  config,
  scenarios: {
    progressive_rollout: normalScenario,
    auto_rollback_on_anomaly: rollbackScenario,
  },
}

await mkdir('artifacts', { recursive: true })
await writeFile('artifacts/canary-rollout-log.json', `${JSON.stringify(log, null, 2)}\n`)
console.log('Canary rollout simulation written to artifacts/canary-rollout-log.json')
