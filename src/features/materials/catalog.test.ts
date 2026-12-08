import { describe, expect, it } from 'vitest'
import {
  INITIAL_SYNTHETIC_MATERIALS,
  registerMaterial,
  validateMaterialInput,
} from './catalog'

describe('materials catalog (TDD #1)', () => {
  it('validates valid material input', () => {
    const result = validateMaterialInput({
      name: '스테인리스 판재 2T',
      type: 'steel',
      condition: 'A',
      quantity: 12,
      unit: '장',
      district: '센텀시티 일반산업단지',
      lat: 35.172,
      lng: 129.129,
      isPublic: true,
    })
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('rejects invalid input fields and non-public material', () => {
    const result = validateMaterialInput({
      name: 'a',
      type: 'invalid' as never,
      condition: 'Z' as never,
      quantity: 0,
      unit: '',
      district: '',
      lat: 37.5,
      lng: 127.0,
      isPublic: false,
    })
    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThanOrEqual(6)
  })

  it('registers a new synthetic material at the head of the list', () => {
    const res = registerMaterial(INITIAL_SYNTHETIC_MATERIALS, {
      name: '방수 합판 12T',
      type: 'wood',
      condition: 'B',
      quantity: 20,
      unit: '',
      district: '센텀시티 일반산업단지',
      lat: 35.17,
      lng: 129.128,
      isPublic: true,
    })
    expect(res.errors).toHaveLength(0)
    expect(res.created?.id).toBe('mat-006')
    expect(res.created?.unit).toBe('개')
    expect(res.items).toHaveLength(INITIAL_SYNTHETIC_MATERIALS.length + 1)
  })

  it('returns existing list unchanged when validation fails', () => {
    const res = registerMaterial(INITIAL_SYNTHETIC_MATERIALS, {
      name: '',
      type: 'steel',
      condition: 'A',
      quantity: -5,
      unit: '본',
      district: '센텀시티',
      lat: 35.17,
      lng: 129.128,
      isPublic: true,
    })
    expect(res.created).toBeUndefined()
    expect(res.items).toBe(INITIAL_SYNTHETIC_MATERIALS)
    expect(res.errors.length).toBeGreaterThan(0)
  })
})
