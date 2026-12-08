import type { SurplusMaterial } from './catalog'

export interface MaterialGeoJsonFeature {
  type: 'Feature'
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
  properties: Omit<SurplusMaterial, 'lat' | 'lng'>
}

export interface MaterialGeoJsonCollection {
  type: 'FeatureCollection'
  features: MaterialGeoJsonFeature[]
}

export interface BoundingBox {
  minLng: number
  minLat: number
  maxLng: number
  maxLat: number
}

export function toMaterialGeoJson(materials: SurplusMaterial[]): MaterialGeoJsonCollection {
  return {
    type: 'FeatureCollection',
    features: materials
      .filter((item) => item.isPublic)
      .map(({ lat, lng, ...properties }) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [lng, lat],
        },
        properties,
      })),
  }
}

export function computeBoundingBox(materials: SurplusMaterial[]): BoundingBox | null {
  const publicItems = materials.filter((item) => item.isPublic)
  if (publicItems.length === 0) return null

  return publicItems.reduce<BoundingBox>(
    (box, item) => ({
      minLng: Math.min(box.minLng, item.lng),
      minLat: Math.min(box.minLat, item.lat),
      maxLng: Math.max(box.maxLng, item.lng),
      maxLat: Math.max(box.maxLat, item.lat),
    }),
    {
      minLng: publicItems[0].lng,
      minLat: publicItems[0].lat,
      maxLng: publicItems[0].lng,
      maxLat: publicItems[0].lat,
    },
  )
}
