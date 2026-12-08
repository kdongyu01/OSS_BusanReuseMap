import { describe, expect, it } from 'vitest'
import { assignVariant, createExperimentTracker } from './abTest'

describe('A/B testing and event tracking (Week 11)', () => {
  it('consistently assigns the same variant to the same user', () => {
    const first = assignVariant('exp-match-card-v1', 'persona-01')
    const second = assignVariant('exp-match-card-v1', 'persona-01')
    expect(first).toBe(second)
    expect(['control', 'treatment']).toContain(first)
  })

  it('tracks events and computes conversion rates per variant', () => {
    const tracker = createExperimentTracker('exp-match-card-v1')
    tracker.track('user-1', 'impression')
    tracker.track('user-1', 'filter_applied', { type: 'steel' })
    tracker.track('user-1', 'match_requested', { materialId: 'mat-001' })
    tracker.track('user-2', 'impression')

    const events = tracker.getEvents()
    expect(events).toHaveLength(4)

    const summary = tracker.summarize()
    const totalImpressions = summary.control.impressions + summary.treatment.impressions
    const totalMatches = summary.control.matchRequested + summary.treatment.matchRequested
    expect(totalImpressions).toBe(2)
    expect(totalMatches).toBe(1)
  })
})
