import { describe, expect, it } from 'vitest'
import { INITIAL_SYNTHETIC_MATERIALS } from './catalog'
import { computeBoundingBox, toMaterialGeoJson } from './geojson'

describe('materials geojson (TDD #4)', () => {
  it('converts public materials to GeoJSON FeatureCollection with [lng, lat] order', () => {
    const geojson = toMaterialGeoJson(INITIAL_SYNTHETIC_MATERIALS)
    expect(geojson.type).toBe('FeatureCollection')
    expect(geojson.features).toHaveLength(INITIAL_SYNTHETIC_MATERIALS.length)
    expect(geojson.features[0].geometry.coordinates).toEqual([
      INITIAL_SYNTHETIC_MATERIALS[0].lng,
      INITIAL_SYNTHETIC_MATERIALS[0].lat,
    ])
  })

  it('computes bounding box and returns null for empty input', () => {
    const box = computeBoundingBox(INITIAL_SYNTHETIC_MATERIALS)
    expect(box).not.toBeNull()
    expect(box!.minLat).toBeLessThan(box!.maxLat)
    expect(box!.minLng).toBeLessThan(box!.maxLng)
    expect(computeBoundingBox([])).toBeNull()
  })
})
