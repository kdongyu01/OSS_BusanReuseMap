import { useEffect, useMemo, useRef, useState } from 'react'
import { projectName, projectStatus } from './app'
import { assignVariant, createExperimentTracker } from './features/experiments/abTest'
import {
  DEFAULT_FLAG_CONFIG,
  evaluateAllFlags,
  parseEnvOverrides,
  type FlagKey,
} from './features/flags/featureFlags'
import {
  INITIAL_SYNTHETIC_MATERIALS,
  registerMaterial,
  type MaterialCondition,
  type MaterialType,
  type SurplusMaterial,
} from './features/materials/catalog'
import { filterMaterials } from './features/materials/filter'
import { toMaterialGeoJson } from './features/materials/geojson'
import { rankMatchCandidates } from './features/materials/matching'

const EXPERIMENT_ID = 'exp-match-card-v1'
const tracker = createExperimentTracker(EXPERIMENT_ID)

const TYPE_LABELS: Record<MaterialType, string> = {
  steel: '철강·금속',
  wood: '목재·합판',
  plastic: '플라스틱·수지',
  aluminum: '알루미늄',
  packaging: '포장·팔레트',
}

export function App() {
  const [userId, setUserId] = useState('centum-user-01')
  const [materials, setMaterials] = useState<SurplusMaterial[]>(INITIAL_SYNTHETIC_MATERIALS)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<MaterialType | 'all'>('all')
  const [conditionFilter, setConditionFilter] = useState<MaterialCondition | 'all'>('all')
  const [manualFlags, setManualFlags] = useState<Partial<Record<FlagKey, boolean>>>({})
  const [eventCount, setEventCount] = useState(0)
  const initialImpressionTracked = useRef(false)

  useEffect(() => {
    // StrictMode 개발 모드의 이중 effect 실행에서도 첫 노출 이벤트는 1회만 기록한다.
    if (initialImpressionTracked.current) return
    initialImpressionTracked.current = true
    tracker.track('centum-user-01', 'impression')
    setEventCount(tracker.getEvents().length)
  }, [])

  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<MaterialType>('steel')
  const [newCondition, setNewCondition] = useState<MaterialCondition>('A')
  const [newQuantity, setNewQuantity] = useState(10)
  const [formErrors, setFormErrors] = useState<string[]>([])
  const [lastRequestedId, setLastRequestedId] = useState<string | null>(null)

  const envOverrides = useMemo(
    () => parseEnvOverrides(import.meta.env as Record<string, string | undefined>),
    [],
  )

  const flags = useMemo(
    () =>
      evaluateAllFlags(
        { userId, segment: 'pilot' },
        DEFAULT_FLAG_CONFIG,
        { ...envOverrides, ...manualFlags },
      ),
    [userId, envOverrides, manualFlags],
  )

  const variant = useMemo(
    () => (flags.abMatchCardLayout ? assignVariant(EXPERIMENT_ID, userId) : 'control'),
    [flags.abMatchCardLayout, userId],
  )

  const filtered = useMemo(
    () =>
      filterMaterials(materials, {
        query,
        type: typeFilter,
        condition: conditionFilter,
      }),
    [materials, query, typeFilter, conditionFilter],
  )

  const geojson = useMemo(() => toMaterialGeoJson(filtered), [filtered])

  const matchRanks = useMemo(() => {
    // 유형을 선택하지 않으면 필요 자재 조건이 없으므로 임의 유형 기준 점수를 만들지 않는다.
    if (typeFilter === 'all') return new Map<string, number>()
    return new Map(
      rankMatchCandidates(
        filtered,
        { type: typeFilter, minCondition: 'B', minQuantity: 10, preferredDistrict: '센텀시티' },
        0,
      ).map((item) => [item.material.id, item.score]),
    )
  }, [filtered, typeFilter])

  function handleFilterChange(nextType: MaterialType | 'all') {
    setTypeFilter(nextType)
    tracker.track(userId, 'filter_applied', { type: nextType })
    setEventCount(tracker.getEvents().length)
  }

  function handleMatchRequest(materialId: string) {
    setLastRequestedId(materialId)
    tracker.track(userId, 'match_requested', { materialId })
    setEventCount(tracker.getEvents().length)
  }

  function handleRegister(event: React.FormEvent) {
    event.preventDefault()
    const result = registerMaterial(materials, {
      name: newName,
      type: newType,
      condition: newCondition,
      quantity: Number(newQuantity),
      unit: '개',
      district: '센텀시티 일반산업단지',
      lat: 35.1718,
      lng: 129.1289,
      isPublic: true,
      isSynthetic: true,
    })
    if (result.errors.length > 0) {
      setFormErrors(result.errors)
      return
    }
    setMaterials(result.items)
    setNewName('')
    setFormErrors([])
  }

  return (
    <main className="app-shell">
      <header className="hero" aria-labelledby="page-title">
        <p className="eyebrow">OSS 부산 지역문제 MVP · 시범 합성 데이터</p>
        <h1 id="page-title">{projectName}</h1>
        <p className="summary">
          부산 센텀시티 일반산업단지에서 발생하는 잔여자재와 필요한 자재를 연결하는 오픈소스 시제품입니다.
        </p>
        <div className="status-bar">
          <span className="status" role="status">
            <span className="status-dot" aria-hidden="true" />
            {projectStatus}
          </span>
          <span className="badge" data-testid="ab-variant">
            A/B 실험군: {variant}
          </span>
          <span className="badge" data-testid="event-count">
            추적 이벤트: {eventCount}건
          </span>
        </div>
      </header>

      <section className="panel" aria-label="Feature Flags 및 사용자 컨텍스트">
        <h2>Feature Flags & 실험 제어</h2>
        <div className="controls-row">
          <label>
            사용자 ID:
            <input
              aria-label="사용자 ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              onBlur={(e) => {
                const committedId = e.target.value.trim()
                if (!committedId) return
                tracker.track(committedId, 'impression')
                setEventCount(tracker.getEvents().length)
              }}
            />
          </label>
          {(['mapView', 'matchScoreBadge', 'quickRegisterForm'] as FlagKey[]).map((key) => (
            <label key={key} className="toggle">
              <input
                type="checkbox"
                checked={flags[key]}
                onChange={(e) =>
                  setManualFlags((prev) => ({ ...prev, [key]: e.target.checked }))
                }
              />
              {key}
            </label>
          ))}
        </div>
      </section>

      <section className="panel" aria-label="자재 검색 및 필터">
        <h2>잔여자재 탐색 ({filtered.length}건)</h2>
        <div className="controls-row">
          <input
            aria-label="자재 검색"
            placeholder="자재명 또는 산단명 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="자재 유형"
            value={typeFilter}
            onChange={(e) => handleFilterChange(e.target.value as MaterialType | 'all')}
          >
            <option value="all">전체 유형</option>
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="자재 상태"
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value as MaterialCondition | 'all')}
          >
            <option value="all">전체 상태</option>
            <option value="A">상태 A (양호)</option>
            <option value="B">상태 B (보통)</option>
            <option value="C">상태 C (가공 필요)</option>
          </select>
        </div>

        {flags.mapView && (
          <div className="map-preview" data-testid="map-preview">
            <strong>센텀시티 시범 지도 좌표 (GeoJSON {geojson.features.length}개 포인트)</strong>
            <div className="map-pins">
              {geojson.features.map((f) => (
                <span key={f.properties.id} className="pin">
                  📍 {f.properties.name} ({f.geometry.coordinates[1].toFixed(4)},{' '}
                  {f.geometry.coordinates[0].toFixed(4)})
                </span>
              ))}
            </div>
          </div>
        )}

        <ul className={`material-grid ${variant === 'treatment' ? 'treatment-grid' : ''}`}>
          {filtered.map((item) => {
            const score = matchRanks.get(item.id)
            return (
              <li key={item.id} className="material-card" data-testid={`card-${item.id}`}>
                <div className="card-head">
                  <strong>{item.name}</strong>
                  {flags.matchScoreBadge && score !== undefined && (
                    <span className="score-badge">매칭 {score}점</span>
                  )}
                </div>
                <p>
                  {TYPE_LABELS[item.type]} · 상태 {item.condition} · {item.quantity}
                  {item.unit}
                </p>
                <small>{item.district} (합성 데이터)</small>
                <button
                  type="button"
                  onClick={() => handleMatchRequest(item.id)}
                  className={variant === 'treatment' ? 'primary-btn' : 'secondary-btn'}
                >
                  {lastRequestedId === item.id ? '매칭 요청 기록됨' : '재사용 매칭 요청'}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {flags.quickRegisterForm && (
        <section className="panel" aria-label="잔여자재 등록">
          <h2>잔여자재 빠른 등록</h2>
          <form className="controls-row" onSubmit={handleRegister}>
            <input
              aria-label="등록 자재명"
              placeholder="예: 스테인리스 판재 2T"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <select
              aria-label="등록 유형"
              value={newType}
              onChange={(e) => setNewType(e.target.value as MaterialType)}
            >
              {Object.entries(TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="등록 상태"
              value={newCondition}
              onChange={(e) => setNewCondition(e.target.value as MaterialCondition)}
            >
              <option value="A">상태 A</option>
              <option value="B">상태 B</option>
              <option value="C">상태 C</option>
            </select>
            <input
              aria-label="등록 수량"
              type="number"
              min={1}
              value={newQuantity}
              onChange={(e) => setNewQuantity(Number(e.target.value))}
            />
            <button type="submit" className="primary-btn">
              자재 등록
            </button>
          </form>
          {formErrors.length > 0 && (
            <p role="alert" className="error-text">
              {formErrors.join(' ')}
            </p>
          )}
        </section>
      )}
    </main>
  )
}
