export type FlagKey =
  | 'mapView'
  | 'matchScoreBadge'
  | 'quickRegisterForm'
  | 'abMatchCardLayout'

export interface FlagRule {
  enabled: boolean
  rolloutPercentage: number
  allowedUsers: string[]
  allowedSegments: string[]
}

export interface UserContext {
  userId: string
  segment?: 'pilot' | 'internal' | 'public'
}

export type FlagConfigMap = Record<FlagKey, FlagRule>

export const DEFAULT_FLAG_CONFIG: FlagConfigMap = {
  mapView: {
    enabled: true,
    rolloutPercentage: 100,
    allowedUsers: [],
    allowedSegments: ['pilot', 'internal', 'public'],
  },
  matchScoreBadge: {
    enabled: true,
    rolloutPercentage: 50,
    allowedUsers: ['centum-admin'],
    allowedSegments: ['pilot', 'internal'],
  },
  quickRegisterForm: {
    enabled: true,
    rolloutPercentage: 100,
    allowedUsers: [],
    allowedSegments: ['pilot', 'internal', 'public'],
  },
  abMatchCardLayout: {
    enabled: true,
    rolloutPercentage: 100,
    allowedUsers: [],
    allowedSegments: ['pilot', 'internal', 'public'],
  },
}

export function hashToBucket(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) % 100
}

export function parseEnvOverrides(env: Record<string, string | undefined>): Partial<Record<FlagKey, boolean>> {
  const overrides: Partial<Record<FlagKey, boolean>> = {}
  const mapping: Record<string, FlagKey> = {
    VITE_FLAG_MAP_VIEW: 'mapView',
    VITE_FLAG_MATCH_SCORE_BADGE: 'matchScoreBadge',
    VITE_FLAG_QUICK_REGISTER_FORM: 'quickRegisterForm',
    VITE_FLAG_AB_MATCH_CARD_LAYOUT: 'abMatchCardLayout',
  }
  for (const [envKey, flagKey] of Object.entries(mapping)) {
    const raw = env[envKey]
    if (raw === 'true' || raw === '1') overrides[flagKey] = true
    if (raw === 'false' || raw === '0') overrides[flagKey] = false
  }
  return overrides
}

export function evaluateFlag(
  key: FlagKey,
  user: UserContext,
  config: FlagConfigMap = DEFAULT_FLAG_CONFIG,
  envOverrides: Partial<Record<FlagKey, boolean>> = {},
): boolean {
  if (typeof envOverrides[key] === 'boolean') {
    return envOverrides[key]
  }
  const rule = config[key]
  if (!rule || !rule.enabled) return false
  if (rule.allowedUsers.includes(user.userId)) return true
  if (rule.allowedSegments.length > 0 && (!user.segment || !rule.allowedSegments.includes(user.segment))) {
    return false
  }
  if (rule.rolloutPercentage <= 0) return false
  if (rule.rolloutPercentage >= 100) return true
  return hashToBucket(`${key}:${user.userId}`) < rule.rolloutPercentage
}

export function evaluateAllFlags(
  user: UserContext,
  config: FlagConfigMap = DEFAULT_FLAG_CONFIG,
  envOverrides: Partial<Record<FlagKey, boolean>> = {},
): Record<FlagKey, boolean> {
  return {
    mapView: evaluateFlag('mapView', user, config, envOverrides),
    matchScoreBadge: evaluateFlag('matchScoreBadge', user, config, envOverrides),
    quickRegisterForm: evaluateFlag('quickRegisterForm', user, config, envOverrides),
    abMatchCardLayout: evaluateFlag('abMatchCardLayout', user, config, envOverrides),
  }
}
