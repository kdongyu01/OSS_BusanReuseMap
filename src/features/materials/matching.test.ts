import { describe, expect, it } from 'vitest'
import { INITIAL_SYNTHETIC_MATERIALS } from './catalog'
import { calculateMatchScore, rankMatchCandidates } from './matching'

describe('materials matching (TDD #3)', () => {
  it('scores 100 for exact type, condition, quantity, and preferred district match', () => {
    const result = calculateMatchScore(
      { type: 'steel', minCondition: 'A', minQuantity: 20, preferredDistrict: '센텀시티' },
      INITIAL_SYNTHETIC_MATERIALS[0],
    )
    expect(result.score).toBe(100)
    expect(result.reasons).toEqual({
      typeMatch: true,
      conditionMatch: true,
      quantityMatch: true,
      districtMatch: true,
    })
  })

  it('ranks candidates by descending score and filters below minScore', () => {
    const ranked = rankMatchCandidates(
      INITIAL_SYNTHETIC_MATERIALS,
      { type: 'aluminum', minCondition: 'A', minQuantity: 50, preferredDistrict: '센텀시티' },
      55,
    )
    expect(ranked[0].material.id).toBe('mat-004')
    expect(ranked[0].score).toBe(100)
    expect(ranked.every((c) => c.score >= 55)).toBe(true)
  })
})
