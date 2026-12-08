export type MaterialType = 'steel' | 'wood' | 'plastic' | 'aluminum' | 'packaging'
export type MaterialCondition = 'A' | 'B' | 'C'

export interface SurplusMaterial {
  id: string
  name: string
  type: MaterialType
  condition: MaterialCondition
  quantity: number
  unit: string
  district: string
  lat: number
  lng: number
  isPublic: boolean
  isSynthetic: boolean
}

export interface NewMaterialInput {
  name: string
  type: MaterialType
  condition: MaterialCondition
  quantity: number
  unit: string
  district: string
  lat: number
  lng: number
  isPublic: boolean
  isSynthetic?: boolean
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

export const INITIAL_SYNTHETIC_MATERIALS: SurplusMaterial[] = [
  {
    id: 'mat-001',
    name: '아연도금 각파이프 50x50',
    type: 'steel',
    condition: 'A',
    quantity: 45,
    unit: '본',
    district: '센텀시티 일반산업단지',
    lat: 35.1714,
    lng: 129.1282,
    isPublic: true,
    isSynthetic: true,
  },
  {
    id: 'mat-002',
    name: '자작나무 합판 18T 잔재',
    type: 'wood',
    condition: 'A',
    quantity: 28,
    unit: '장',
    district: '센텀시티 일반산업단지',
    lat: 35.1731,
    lng: 129.1305,
    isPublic: true,
    isSynthetic: true,
  },
  {
    id: 'mat-003',
    name: 'HDPE 사출 성형용 펠릿',
    type: 'plastic',
    condition: 'B',
    quantity: 120,
    unit: 'kg',
    district: '센텀시티 일반산업단지',
    lat: 35.1696,
    lng: 129.1264,
    isPublic: true,
    isSynthetic: true,
  },
  {
    id: 'mat-004',
    name: '알루미늄 프로파일 4040',
    type: 'aluminum',
    condition: 'A',
    quantity: 60,
    unit: 'm',
    district: '센텀시티 일반산업단지',
    lat: 35.1742,
    lng: 129.1271,
    isPublic: true,
    isSynthetic: true,
  },
  {
    id: 'mat-005',
    name: '수출용 강화 골판지 팔레트',
    type: 'packaging',
    condition: 'B',
    quantity: 35,
    unit: '개',
    district: '해운대 보조 시범구역',
    lat: 35.1668,
    lng: 129.1332,
    isPublic: true,
    isSynthetic: true,
  },
]

const VALID_TYPES = new Set<MaterialType>(['steel', 'wood', 'plastic', 'aluminum', 'packaging'])
const VALID_CONDITIONS = new Set<MaterialCondition>(['A', 'B', 'C'])

export function validateMaterialInput(input: NewMaterialInput): ValidationResult {
  const errors: string[] = []
  if (!input.name || input.name.trim().length < 2) {
    errors.push('자재명은 2자 이상 입력해야 합니다.')
  }
  if (!VALID_TYPES.has(input.type)) {
    errors.push('지원하지 않는 자재 유형입니다.')
  }
  if (!VALID_CONDITIONS.has(input.condition)) {
    errors.push('자재 상태는 A, B, C 중 하나여야 합니다.')
  }
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    errors.push('수량은 0보다 큰 숫자여야 합니다.')
  }
  if (!input.district || input.district.trim().length === 0) {
    errors.push('산업단지 또는 지역명을 입력해야 합니다.')
  }
  if (
    !Number.isFinite(input.lat) ||
    !Number.isFinite(input.lng) ||
    input.lat < 34.8 ||
    input.lat > 35.4 ||
    input.lng < 128.7 ||
    input.lng > 129.4
  ) {
    errors.push('부산권 좌표 범위를 벗어났습니다.')
  }
  if (!input.isPublic) {
    errors.push('공개 저장소 MVP에는 공개 가능한 자재만 등록할 수 있습니다.')
  }
  return { valid: errors.length === 0, errors }
}

export function registerMaterial(
  existing: SurplusMaterial[],
  input: NewMaterialInput,
): { items: SurplusMaterial[]; created?: SurplusMaterial; errors: string[] } {
  const validation = validateMaterialInput(input)
  if (!validation.valid) {
    return { items: existing, errors: validation.errors }
  }
  // 목록 길이가 아니라 기존 최대 번호를 기준으로 발급해 삭제·정렬 후에도 ID가 충돌하지 않게 한다.
  const maxNumber = existing.reduce((max, item) => {
    const parsed = Number(item.id.replace(/^mat-/, ''))
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max
  }, 0)
  const nextNumber = maxNumber + 1
  const created: SurplusMaterial = {
    id: `mat-${String(nextNumber).padStart(3, '0')}`,
    name: input.name.trim(),
    type: input.type,
    condition: input.condition,
    quantity: input.quantity,
    unit: input.unit.trim() || '개',
    district: input.district.trim(),
    lat: input.lat,
    lng: input.lng,
    isPublic: input.isPublic,
    isSynthetic: input.isSynthetic ?? true,
  }
  return { items: [created, ...existing], created, errors: [] }
}
