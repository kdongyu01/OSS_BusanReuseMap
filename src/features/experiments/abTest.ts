import { hashToBucket } from '../flags/featureFlags'

export type ExperimentVariant = 'control' | 'treatment'
export type ExperimentEventName = 'impression' | 'filter_applied' | 'match_requested'

export interface ExperimentEvent {
  experimentId: string
  userId: string
  variant: ExperimentVariant
  event: ExperimentEventName
  timestamp: string
  metadata?: Record<string, string | number | boolean>
}

export interface VariantSummary {
  impressions: number
  filterApplied: number
  matchRequested: number
  conversionRate: number
}

export function assignVariant(experimentId: string, userId: string, splitPercent = 50): ExperimentVariant {
  const bucket = hashToBucket(`${experimentId}:${userId}`)
  return bucket < splitPercent ? 'treatment' : 'control'
}

export function createExperimentTracker(experimentId: string) {
  const events: ExperimentEvent[] = []

  return {
    track(
      userId: string,
      event: ExperimentEventName,
      metadata?: Record<string, string | number | boolean>,
      timestamp = new Date().toISOString(),
    ): ExperimentEvent {
      const variant = assignVariant(experimentId, userId)
      const record: ExperimentEvent = {
        experimentId,
        userId,
        variant,
        event,
        timestamp,
        metadata,
      }
      events.push(record)
      return record
    },
    getEvents(): ExperimentEvent[] {
      return [...events]
    },
    summarize(): Record<ExperimentVariant, VariantSummary> {
      return summarizeExperimentEvents(events)
    },
  }
}

export function summarizeExperimentEvents(
  events: ExperimentEvent[],
): Record<ExperimentVariant, VariantSummary> {
  const init = (): VariantSummary => ({
    impressions: 0,
    filterApplied: 0,
    matchRequested: 0,
    conversionRate: 0,
  })
  const summary: Record<ExperimentVariant, VariantSummary> = {
    control: init(),
    treatment: init(),
  }

  for (const record of events) {
    const bucket = summary[record.variant]
    if (record.event === 'impression') bucket.impressions += 1
    if (record.event === 'filter_applied') bucket.filterApplied += 1
    if (record.event === 'match_requested') bucket.matchRequested += 1
  }

  for (const variant of ['control', 'treatment'] as const) {
    const bucket = summary[variant]
    bucket.conversionRate =
      bucket.impressions === 0
        ? 0
        : Number(((bucket.matchRequested / bucket.impressions) * 100).toFixed(2))
  }

  return summary
}
