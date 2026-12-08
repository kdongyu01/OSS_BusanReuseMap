export interface LegacyMaterialRow {
  name: string
  type: string
  quantity: number
  district: string
}

/**
 * 레거시 CSV 문자열 파서 (리팩토링 버전)
 * - 빈 줄, 앞뒤 공백, 헤더 행, 잘못된 수량 행을 안전하게 필터링합니다.
 */
export function parseLegacyMaterialCsv(csvText: string): LegacyMaterialRow[] {
  if (!csvText || !csvText.trim()) return []

  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const rows: LegacyMaterialRow[] = []
  for (const line of lines) {
    const cols = line.split(',').map((part) => part.trim())
    if (cols.length < 4) continue
    if (cols[0].toLowerCase() === 'name' && cols[1].toLowerCase() === 'type') continue

    const quantity = Number(cols[2])
    if (!cols[0] || !cols[1] || !Number.isFinite(quantity) || quantity <= 0) continue

    rows.push({
      name: cols[0],
      type: cols[1].toLowerCase(),
      quantity,
      district: cols[3],
    })
  }
  return rows
}
