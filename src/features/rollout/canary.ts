export const CANARY_STAGES = [1, 10, 50, 100] as const
export type CanaryStage = (typeof CANARY_STAGES)[number]

export interface HealthMetrics {
  errorRatePercent: number
  p95LatencyMs: number
  healthcheckOk: boolean
}

export interface CanaryThresholds {
  maxErrorRatePercent: number
  maxP95LatencyMs: number
}

export interface CanaryStepDecision {
  stage: CanaryStage
  action: 'promote' | 'rollback' | 'complete'
  nextStage: CanaryStage | 0
  reason: string
}

export const DEFAULT_CANARY_THRESHOLDS: CanaryThresholds = {
  maxErrorRatePercent: 2.0,
  maxP95LatencyMs: 500,
}

export function evaluateCanaryStage(
  stage: CanaryStage,
  metrics: HealthMetrics,
  thresholds: CanaryThresholds = DEFAULT_CANARY_THRESHOLDS,
): CanaryStepDecision {
  if (!metrics.healthcheckOk) {
    return {
      stage,
      action: 'rollback',
      nextStage: 0,
      reason: '헬스체크(/health) 응답 실패로 자동 롤백 실행',
    }
  }
  if (metrics.errorRatePercent > thresholds.maxErrorRatePercent) {
    return {
      stage,
      action: 'rollback',
      nextStage: 0,
      reason: `오류율(${metrics.errorRatePercent}%)이 임계치(${thresholds.maxErrorRatePercent}%)를 초과해 자동 롤백`,
    }
  }
  if (metrics.p95LatencyMs > thresholds.maxP95LatencyMs) {
    return {
      stage,
      action: 'rollback',
      nextStage: 0,
      reason: `p95 지연시간(${metrics.p95LatencyMs}ms)이 임계치(${thresholds.maxP95LatencyMs}ms)를 초과해 자동 롤백`,
    }
  }

  const index = CANARY_STAGES.indexOf(stage)
  if (index === CANARY_STAGES.length - 1) {
    return {
      stage,
      action: 'complete',
      nextStage: 100,
      reason: '100% 전체 롤아웃 완료 및 정상 유지',
    }
  }

  const nextStage = CANARY_STAGES[index + 1]
  return {
    stage,
    action: 'promote',
    nextStage,
    reason: `지표 정상(오류율 ${metrics.errorRatePercent}%, p95 ${metrics.p95LatencyMs}ms) → ${nextStage}%로 승격`,
  }
}
