import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FLAG_CONFIG,
  evaluateAllFlags,
  evaluateFlag,
  hashToBucket,
  parseEnvOverrides,
} from './featureFlags'

describe('feature flags', () => {
  it('parses environment overrides accurately', () => {
    const overrides = parseEnvOverrides({
      VITE_FLAG_MAP_VIEW: 'false',
      VITE_FLAG_MATCH_SCORE_BADGE: 'true',
      VITE_FLAG_QUICK_REGISTER_FORM: '0',
      VITE_FLAG_AB_MATCH_CARD_LAYOUT: '1',
    })
    expect(overrides).toEqual({
      mapView: false,
      matchScoreBadge: true,
      quickRegisterForm: false,
      abMatchCardLayout: true,
    })
  })

  it('respects env override, allowedUsers, disabled state, and deterministic rollout', () => {
    expect(evaluateFlag('mapView', { userId: 'u1' }, DEFAULT_FLAG_CONFIG, { mapView: false })).toBe(false)
    expect(evaluateFlag('matchScoreBadge', { userId: 'centum-admin' })).toBe(true)

    const disabledConfig = {
      ...DEFAULT_FLAG_CONFIG,
      mapView: { ...DEFAULT_FLAG_CONFIG.mapView, enabled: false },
      quickRegisterForm: { ...DEFAULT_FLAG_CONFIG.quickRegisterForm, rolloutPercentage: 0, allowedSegments: [] },
    }
    expect(evaluateFlag('mapView', { userId: 'u1' }, disabledConfig)).toBe(false)
    expect(evaluateFlag('quickRegisterForm', { userId: 'u1' }, disabledConfig)).toBe(false)

    const bucketA = hashToBucket('matchScoreBadge:user-42')
    const bucketB = hashToBucket('matchScoreBadge:user-42')
    expect(bucketA).toBe(bucketB)
    expect(bucketA).toBeGreaterThanOrEqual(0)
    expect(bucketA).toBeLessThan(100)
  })

  it('evaluates all flags for a user context', () => {
    const flags = evaluateAllFlags({ userId: 'centum-admin', segment: 'pilot' })
    expect(flags.mapView).toBe(true)
    expect(flags.matchScoreBadge).toBe(true)
    expect(flags.quickRegisterForm).toBe(true)
    expect(flags.abMatchCardLayout).toBe(true)
  })

  it('enforces allowedSegments before applying rollout percentage', () => {
    const segmentRestrictedConfig = {
      ...DEFAULT_FLAG_CONFIG,
      matchScoreBadge: {
        ...DEFAULT_FLAG_CONFIG.matchScoreBadge,
        rolloutPercentage: 100,
        allowedSegments: ['pilot', 'internal'],
      },
    }

    expect(evaluateFlag('matchScoreBadge', { userId: 'public-user', segment: 'public' }, segmentRestrictedConfig)).toBe(false)
    expect(evaluateFlag('matchScoreBadge', { userId: 'no-segment-user' }, segmentRestrictedConfig)).toBe(false)
    expect(evaluateFlag('matchScoreBadge', { userId: 'pilot-user', segment: 'pilot' }, segmentRestrictedConfig)).toBe(true)
    expect(evaluateFlag('matchScoreBadge', { userId: 'centum-admin', segment: 'public' }, segmentRestrictedConfig)).toBe(true)
  })
})
