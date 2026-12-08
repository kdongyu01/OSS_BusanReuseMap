import type { MaterialCondition, MaterialType, SurplusMaterial } from './catalog'

export interface MaterialFilter {
  query?: string
  type?: MaterialType | 'all'
  condition?: MaterialCondition | 'all'
  minQuantity?: number
  district?: string
}

export function filterMaterials(
  materials: SurplusMaterial[],
  filter: MaterialFilter,
): SurplusMaterial[] {
  const normalizedQuery = (filter.query ?? '').trim().toLowerCase()
  const normalizedDistrict = (filter.district ?? '').trim().toLowerCase()

  return materials.filter((item) => {
    if (!item.isPublic) return false
    if (filter.type && filter.type !== 'all' && item.type !== filter.type) return false
    if (filter.condition && filter.condition !== 'all' && item.condition !== filter.condition) return false
    if (filter.minQuantity !== undefined && item.quantity < filter.minQuantity) return false
    if (normalizedDistrict && !item.district.toLowerCase().includes(normalizedDistrict)) return false
    if (
      normalizedQuery &&
      !item.name.toLowerCase().includes(normalizedQuery) &&
      !item.district.toLowerCase().includes(normalizedQuery)
    ) {
      return false
    }
    return true
  })
}
