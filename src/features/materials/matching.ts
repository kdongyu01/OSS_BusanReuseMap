import type { MaterialCondition, MaterialType, SurplusMaterial } from './catalog'

export interface MaterialNeed {
  type: MaterialType
  minCondition?: MaterialCondition
  minQuantity: number
  preferredDistrict?: string
}

export interface MatchCandidate {
  material: SurplusMaterial
  score: number
  reasons: {
    typeMatch: boolean
    conditionMatch: boolean
    quantityMatch: boolean
    districtMatch: boolean
  }
}

const CONDITION_RANK: Record<MaterialCondition, number> = { A: 3, B: 2, C: 1 }

export function calculateMatchScore(need: MaterialNeed, material: SurplusMaterial): MatchCandidate {
  const typeMatch = material.type === need.type
  const conditionMatch = !need.minCondition || CONDITION_RANK[material.condition] >= CONDITION_RANK[need.minCondition]
  const quantityMatch = material.quantity >= need.minQuantity
  const districtMatch = !need.preferredDistrict || material.district.includes(need.preferredDistrict)

  const score =
    (typeMatch ? 45 : 0) +
    (conditionMatch ? 20 : 0) +
    (quantityMatch ? 25 : 0) +
    (districtMatch ? 10 : 0)

  return {
    material,
    score,
    reasons: { typeMatch, conditionMatch, quantityMatch, districtMatch },
  }
}

export function rankMatchCandidates(
  materials: SurplusMaterial[],
  need: MaterialNeed,
  minScore = 45,
): MatchCandidate[] {
  return materials
    .filter((item) => item.isPublic)
    .map((item) => calculateMatchScore(need, item))
    .filter((candidate) => candidate.score >= minScore)
    .sort((a, b) => b.score - a.score || b.material.quantity - a.material.quantity)
}
