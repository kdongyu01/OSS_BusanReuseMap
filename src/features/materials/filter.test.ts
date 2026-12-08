import { describe, expect, it } from 'vitest'
import { INITIAL_SYNTHETIC_MATERIALS } from './catalog'
import { filterMaterials } from './filter'

describe('materials filter (TDD #2)', () => {
  it('filters by type, condition, and minQuantity', () => {
    const results = filterMaterials(INITIAL_SYNTHETIC_MATERIALS, {
      type: 'steel',
      condition: 'A',
      minQuantity: 30,
    })
    expect(results).toHaveLength(1)
    expect(results[0].id).toBe('mat-001')
  })

  it('filters by keyword query and district and excludes private items', () => {
    const withPrivate = [
      ...INITIAL_SYNTHETIC_MATERIALS,
      { ...INITIAL_SYNTHETIC_MATERIALS[0], id: 'mat-private', isPublic: false },
    ]
    const results = filterMaterials(withPrivate, {
      query: '프로파일',
      district: '센텀시티',
    })
    expect(results).toHaveLength(1)
    expect(results[0].id).toBe('mat-004')
  })

  it('returns all public items when filter is empty or set to all', () => {
    const results = filterMaterials(INITIAL_SYNTHETIC_MATERIALS, {
      type: 'all',
      condition: 'all',
    })
    expect(results).toHaveLength(INITIAL_SYNTHETIC_MATERIALS.length)
  })
})
