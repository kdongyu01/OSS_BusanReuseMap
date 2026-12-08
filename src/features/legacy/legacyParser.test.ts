import { describe, expect, it } from 'vitest'
import { parseLegacyMaterialCsv } from './legacyParser'

describe('legacy CSV parser refactoring safety', () => {
  it('parses valid rows while ignoring headers, blank lines, and malformed rows', () => {
    const csv = [
      'name,type,quantity,district',
      '아연각관, STEEL , 30 , 센텀시티',
      '',
      '잘못된행,wood',
      '수량오류,wood,0,센텀시티',
      '합판18T,wood,15,해운대',
    ].join('\n')

    expect(parseLegacyMaterialCsv(csv)).toEqual([
      { name: '아연각관', type: 'steel', quantity: 30, district: '센텀시티' },
      { name: '합판18T', type: 'wood', quantity: 15, district: '해운대' },
    ])
  })

  it('preserves commas and escaped quotes inside quoted CSV fields', () => {
    const csv = [
      'name,type,quantity,district',
      '"아연 ""특수"" 각관",steel,12,"센텀시티, 해운대구"',
    ].join('\n')

    expect(parseLegacyMaterialCsv(csv)).toEqual([
      { name: '아연 "특수" 각관', type: 'steel', quantity: 12, district: '센텀시티, 해운대구' },
    ])
  })

  it('returns empty array for empty input', () => {
    expect(parseLegacyMaterialCsv('')).toEqual([])
    expect(parseLegacyMaterialCsv('   \n  ')).toEqual([])
  })
})
