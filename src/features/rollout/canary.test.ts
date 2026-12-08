import { describe, expect, it } from 'vitest'
import { evaluateCanaryStage } from './canary'

describe('canary rollout and auto rollback (Week 11 optional)', () => {
  it('promotes 1 -> 10 -> 50 -> 100 when health metrics are healthy', () => {
    const healthy = { errorRatePercent: 0.4, p95LatencyMs: 180, healthcheckOk: true }
    expect(evaluateCanaryStage(1, healthy)).toMatchObject({ action: 'promote', nextStage: 10 })
    expect(evaluateCanaryStage(10, healthy)).toMatchObject({ action: 'promote', nextStage: 50 })
    expect(evaluateCanaryStage(50, healthy)).toMatchObject({ action: 'promote', nextStage: 100 })
    expect(evaluateCanaryStage(100, healthy)).toMatchObject({ action: 'complete', nextStage: 100 })
  })

  it('triggers automatic rollback on healthcheck, error rate, or latency breach', () => {
    expect(
      evaluateCanaryStage(10, { errorRatePercent: 0.2, p95LatencyMs: 120, healthcheckOk: false }),
    ).toMatchObject({ action: 'rollback', nextStage: 0 })

    expect(
      evaluateCanaryStage(50, { errorRatePercent: 4.5, p95LatencyMs: 120, healthcheckOk: true }),
    ).toMatchObject({ action: 'rollback', nextStage: 0 })

    expect(
      evaluateCanaryStage(50, { errorRatePercent: 0.5, p95LatencyMs: 850, healthcheckOk: true }),
    ).toMatchObject({ action: 'rollback', nextStage: 0 })
  })
})
