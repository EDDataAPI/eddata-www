import { useEffect, useContext, useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import SearchableSelect from 'components/searchable-select'
import CopyOnClick from 'components/copy-on-click'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'
import { timeBetweenTimestamps } from 'lib/utils/dates'

const MINERALS = [
  {
    value: 'platinum',
    label: 'Platinum',
    method: 'Laser',
    ringHint: 'Metallic',
    recommendedRing: 'Metallic'
  },
  {
    value: 'monazite',
    label: 'Monazite',
    method: 'Core',
    ringHint: 'Rocky',
    recommendedRing: 'Rocky'
  },
  {
    value: 'musgravite',
    label: 'Musgravite',
    method: 'Core',
    ringHint: 'Rocky',
    recommendedRing: 'Rocky'
  },
  {
    value: 'alexandrite',
    label: 'Alexandrite',
    method: 'Core',
    ringHint: 'Rocky & Icy',
    recommendedRing: ''
  },
  {
    value: 'painite',
    label: 'Painite',
    method: 'Laser',
    ringHint: 'Metallic',
    recommendedRing: 'Metallic'
  },
  {
    value: 'lowtemperaturediamond',
    label: 'Low Temperature Diamonds',
    method: 'Laser / Core',
    ringHint: 'Icy',
    recommendedRing: 'Icy'
  },
  {
    value: 'tritium',
    label: 'Tritium',
    method: 'Carrier Fuel',
    ringHint: 'Icy',
    recommendedRing: 'Icy'
  },
  {
    value: 'opal',
    label: 'Void Opals',
    method: 'Core',
    ringHint: 'Icy',
    recommendedRing: 'Icy'
  },
  {
    value: 'grandidierite',
    label: 'Grandidierite',
    method: 'Core',
    ringHint: 'Icy',
    recommendedRing: 'Icy'
  },
  {
    value: 'benitoite',
    label: 'Benitoite',
    method: 'Core',
    ringHint: 'Rocky',
    recommendedRing: 'Rocky'
  },
  {
    value: 'serendibite',
    label: 'Serendibite',
    method: 'Core',
    ringHint: 'Rocky',
    recommendedRing: 'Rocky'
  },
  {
    value: 'rhodplumsite',
    label: 'Rhodplumsite',
    method: 'Core',
    ringHint: 'Metal Rich',
    recommendedRing: 'MetalRich'
  },
  {
    value: 'osmium',
    label: 'Osmium',
    method: 'Laser',
    ringHint: 'Metallic',
    recommendedRing: 'Metallic'
  },
  {
    value: 'bromellite',
    label: 'Bromellite',
    method: 'Laser',
    ringHint: 'Icy',
    recommendedRing: 'Icy'
  }
]

const QUICK_PRESETS = [
  {
    label: 'Platinum (Laser)',
    commodity: 'platinum',
    ringClass: 'Metallic',
    reserveLevel: 'Pristine'
  },
  {
    label: 'Monazite (Core)',
    commodity: 'monazite',
    ringClass: 'Rocky',
    reserveLevel: ''
  },
  {
    label: 'Tritium (Carrier)',
    commodity: 'tritium',
    ringClass: 'Icy',
    reserveLevel: ''
  },
  {
    label: 'Painite (Laser)',
    commodity: 'painite',
    ringClass: 'Metallic',
    reserveLevel: 'Pristine'
  },
  {
    label: 'Void Opals (Core)',
    commodity: 'opal',
    ringClass: 'Icy',
    reserveLevel: ''
  },
  {
    label: 'Musgravite (Core)',
    commodity: 'musgravite',
    ringClass: 'Rocky',
    reserveLevel: ''
  }
]

const RING_CLASSES = [
  { value: '', label: 'All Ring Types' },
  { value: 'Metallic', label: 'Metallic' },
  { value: 'MetalRich', label: 'Metal Rich' },
  { value: 'Rocky', label: 'Rocky' },
  { value: 'Icy', label: 'Icy' }
]

const RESERVE_LEVELS = [
  { value: '', label: 'All Reserve Levels' },
  { value: 'Pristine', label: 'Pristine' },
  { value: 'Major', label: 'Major' },
  { value: 'Common', label: 'Common' },
  { value: 'Low', label: 'Low' },
  { value: 'Depleted', label: 'Depleted' }
]

function formatRingClass(raw) {
  if (!raw) {
    return '—'
  }
  const lower = String(raw).toLowerCase()
  if (lower.includes('metalrich') || lower.includes('metal rich')) {
    return 'Metal Rich'
  }
  if (lower.includes('metallic') || lower.includes('metalic')) {
    return 'Metallic'
  }
  if (lower.includes('rocky')) {
    return 'Rocky'
  }
  if (lower.includes('icy')) {
    return 'Icy'
  }
  return raw
}

function formatPad(size) {
  if (size === 3) {
    return { label: 'L', className: 'ed-badge--pad-l' }
  }
  if (size === 2) {
    return { label: 'M', className: 'ed-badge--pad-m' }
  }
  if (size === 1) {
    return { label: 'S', className: 'ed-badge--pad-s' }
  }
  return { label: '?', className: 'ed-badge--muted' }
}

function reserveBadgeClass(level) {
  const lower = String(level || '').toLowerCase()
  if (lower === 'pristine') {
    return 'ed-badge--pristine'
  }
  if (lower === 'major') {
    return 'ed-badge--major'
  }
  return 'ed-badge--muted'
}

function MiningPage() {
  const router = useRouter()
  const [, setNavigationPath] = useContext(NavigationContext)

  const [commodity, setCommodity] = useState('platinum')
  const [systemName, setSystemName] = useState('Sol')
  const [maxDistance, setMaxDistance] = useState(150)
  const [maxSellDistance, setMaxSellDistance] = useState('')
  const [ringClass, setRingClass] = useState('')
  const [reserveLevel, setReserveLevel] = useState('Pristine')
  const [minCount, setMinCount] = useState(1)
  const [activeView, setActiveView] = useState('both')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      { name: 'Mining', path: '/mining', icon: 'icarus-terminal-planet-ringed' }
    ])
  }, [setNavigationPath])

  useEffect(() => {
    if (router.isReady && typeof router.query.commodity === 'string') {
      setCommodity(router.query.commodity.toLowerCase())
    }
    if (router.isReady && typeof router.query.system === 'string') {
      setSystemName(router.query.system)
    }
  }, [router.isReady, router.query.commodity, router.query.system])

  const mineralOptions = useMemo(
    () =>
      MINERALS.map(m => ({
        value: m.value,
        label: m.label,
        subLabel: `${m.method} · ${m.ringHint}`,
        keywords: `${m.method} ${m.ringHint}`,
        badges: [{ text: m.method, className: 'ed-badge--accent' }]
      })),
    []
  )

  const activeMineral = useMemo(
    () => MINERALS.find(m => m.value === commodity) || MINERALS[0],
    [commodity]
  )

  const fetchHotspots = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const qs = new URLSearchParams()
      if (commodity) {
        qs.set('commodity', commodity)
      }
      if (systemName.trim()) {
        qs.set('systemName', systemName.trim())
        qs.set('maxDistance', String(maxDistance || 150))
        if (maxSellDistance !== '') {
          qs.set('maxSellDistance', String(maxSellDistance))
        }
      }
      if (ringClass) {
        qs.set('ringClass', ringClass)
      }
      if (reserveLevel) {
        qs.set('reserveLevel', reserveLevel)
      }
      if (minCount > 1) {
        qs.set('minCount', String(minCount))
      }
      qs.set('limit', '50')

      const res = await fetch(
        `${API_BASE_URL}/v2/mining/hotspots?${qs.toString()}`
      )
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }
      const json = await res.json()
      setData(json)
    } catch (err) {
      setError(err.message || 'Failed to load mining hotspots')
    } finally {
      setLoading(false)
    }
  }, [
    commodity,
    systemName,
    maxDistance,
    maxSellDistance,
    ringClass,
    reserveLevel,
    minCount
  ])

  useEffect(() => {
    fetchHotspots()
  }, [fetchHotspots])

  const results = data?.results || []
  const bestSell = data?.bestSell || []

  const topSellStation = bestSell.length > 0 ? bestSell[0] : null
  const nearestHotspot = useMemo(() => {
    const withDist = results.filter(
      r => r.distance !== null && r.distance !== undefined
    )
    if (withDist.length === 0) {
      return null
    }
    return withDist.reduce((best, cur) =>
      Number(cur.distance) < Number(best.distance) ? cur : best
    )
  }, [results])

  const maxOverlap = useMemo(() => {
    if (results.length === 0) {
      return 0
    }
    return results.reduce(
      (max, cur) => Math.max(max, Number(cur.hotspotCount) || 0),
      0
    )
  }, [results])

  const applyPreset = preset => {
    setCommodity(preset.commodity)
    setRingClass(preset.ringClass)
    setReserveLevel(preset.reserveLevel)
  }

  return (
    <Layout
      title='Mining Hotspot Finder - EDData'
      description='Find Elite Dangerous planetary ring mining hotspots, Pristine rings, and top live sell stations.'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/mining' />
      </Head>

      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-planet-ringed' />
              Mining Hotspot Finder
            </h1>
          </div>
          <p className='ed-page__subtitle'>
            Discover high-yield planetary ring hotspots alongside the highest
            live commodity sell stations.
          </p>
        </div>

        <div className='ed-panel'>
          <div className='ed-pills'>
            <span className='ed-pills__label'>Quick Presets:</span>
            {QUICK_PRESETS.map(preset => {
              const isActive =
                commodity === preset.commodity &&
                ringClass === preset.ringClass &&
                reserveLevel === preset.reserveLevel
              return (
                <button
                  key={preset.label}
                  type='button'
                  className={`ed-pill ${isActive ? 'ed-pill--active' : ''}`}
                  onClick={() => applyPreset(preset)}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>

          <div className='ed-panel__divider' />

          <form
            onSubmit={e => {
              e.preventDefault()
              fetchHotspots()
            }}
          >
            <div className='ed-filter-grid ed-filter-grid--primary'>
              <div className='ed-field'>
                <label htmlFor='mining-mineral' className='ed-field__label'>
                  Target Mineral
                </label>
                <SearchableSelect
                  id='mining-mineral'
                  options={mineralOptions}
                  value={commodity}
                  onChange={val => {
                    if (val) {
                      setCommodity(val)
                    }
                  }}
                  ariaLabel='Target Mineral'
                  placeholder='Select mineral (e.g. Platinum, Monazite, Tritium)...'
                  emptyText='No matching minerals'
                />
              </div>

              <div className='ed-field'>
                <label htmlFor='mining-system' className='ed-field__label'>
                  Reference System
                </label>
                <input
                  id='mining-system'
                  type='text'
                  value={systemName}
                  onChange={e => setSystemName(e.target.value)}
                  placeholder='e.g. Sol (empty = Galaxy)'
                />
              </div>

              <div className='ed-field'>
                <label htmlFor='mining-distance' className='ed-field__label'>
                  Max Ring Distance (Ly)
                </label>
                <input
                  id='mining-distance'
                  type='number'
                  min={10}
                  max={2000}
                  value={maxDistance}
                  onChange={e => setMaxDistance(Number(e.target.value) || 150)}
                />
              </div>

              <div className='ed-field'>
                <button
                  type='submit'
                  className='button ed-submit-btn'
                  disabled={loading}
                >
                  {loading ? 'Searching…' : 'Search'}
                </button>
              </div>
            </div>

            <div className='ed-panel__divider' />

            <div className='ed-filter-grid ed-filter-grid--secondary'>
              <div className='ed-field'>
                <label htmlFor='mining-ring-class' className='ed-field__label'>
                  Ring Type
                </label>
                <select
                  id='mining-ring-class'
                  value={ringClass}
                  onChange={e => setRingClass(e.target.value)}
                >
                  {RING_CLASSES.map(r => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className='ed-field'>
                <label htmlFor='mining-reserve' className='ed-field__label'>
                  Reserve Level
                </label>
                <select
                  id='mining-reserve'
                  value={reserveLevel}
                  onChange={e => setReserveLevel(e.target.value)}
                >
                  {RESERVE_LEVELS.map(r => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className='ed-field'>
                <label htmlFor='mining-min-count' className='ed-field__label'>
                  Min Hotspots
                </label>
                <select
                  id='mining-min-count'
                  value={minCount}
                  onChange={e => setMinCount(Number(e.target.value))}
                >
                  <option value={1}>1+ (Any)</option>
                  <option value={2}>2+ (Double)</option>
                  <option value={3}>3+ (Triple)</option>
                  <option value={4}>4+ (Quad+)</option>
                </select>
              </div>

              <div className='ed-field'>
                <label
                  htmlFor='mining-sell-distance'
                  className='ed-field__label'
                >
                  Max Sell Distance (Ly)
                </label>
                <input
                  id='mining-sell-distance'
                  type='number'
                  min={0}
                  max={2000}
                  value={maxSellDistance}
                  onChange={e => setMaxSellDistance(e.target.value)}
                  placeholder='Same as ring (0 = galaxy)'
                />
              </div>
            </div>
          </form>
        </div>

        <div className='ed-kpi-grid'>
          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>Target Mineral</span>
            <span className='ed-kpi-card__value'>{activeMineral.label}</span>
            <span className='ed-kpi-card__sub'>
              {activeMineral.method} · {activeMineral.ringHint}
            </span>
          </div>

          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>Ring Hotspots</span>
            <span className='ed-kpi-card__value'>
              {loading ? '…' : results.length.toLocaleString()}
            </span>
            <span className='ed-kpi-card__sub'>
              {maxOverlap > 0
                ? `Best overlap: ×${maxOverlap}`
                : 'No rings matched'}
            </span>
          </div>

          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>Top Live Sell Price</span>
            <span
              className='ed-kpi-card__value'
              style={{ color: 'var(--color-positive)' }}
            >
              {topSellStation
                ? `${Number(topSellStation.sellPrice).toLocaleString()} CR`
                : '—'}
            </span>
            <span className='ed-kpi-card__sub'>
              {topSellStation
                ? `${topSellStation.stationName} (${topSellStation.systemName})`
                : 'No live buyers in range'}
            </span>
          </div>

          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>Nearest Ring</span>
            <span className='ed-kpi-card__value'>
              {nearestHotspot ? `${nearestHotspot.distance} Ly` : '—'}
            </span>
            <span className='ed-kpi-card__sub'>
              {nearestHotspot ? nearestHotspot.systemName : '—'}
            </span>
          </div>
        </div>

        <div className='ed-tabs' role='tablist'>
          <button
            type='button'
            role='tab'
            aria-selected={activeView === 'both'}
            className={`ed-tab ${activeView === 'both' ? 'ed-tab--active' : ''}`}
            onClick={() => setActiveView('both')}
          >
            Overview
          </button>
          <button
            type='button'
            role='tab'
            aria-selected={activeView === 'hotspots'}
            className={`ed-tab ${activeView === 'hotspots' ? 'ed-tab--active' : ''}`}
            onClick={() => setActiveView('hotspots')}
          >
            Ring Hotspots
            <span className='ed-tab__count'>{results.length}</span>
          </button>
          <button
            type='button'
            role='tab'
            aria-selected={activeView === 'sell'}
            className={`ed-tab ${activeView === 'sell' ? 'ed-tab--active' : ''}`}
            onClick={() => setActiveView('sell')}
          >
            Best Sell Stations
            <span className='ed-tab__count'>{bestSell.length}</span>
          </button>
        </div>

        {error && (
          <div className='ed-error'>
            Failed to load mining hotspots: {error}
          </div>
        )}

        {(activeView === 'both' || activeView === 'sell') && (
          <div style={{ marginBottom: '1.5rem' }}>
            <div className='ed-section-header'>
              <h2 className='ed-section-title'>
                Best Live Sell Stations ({bestSell.length})
              </h2>
              <span className='ed-section-meta'>
                Highest live market demand for {activeMineral.label}
              </span>
            </div>

            {!loading && bestSell.length === 0 ? (
              <div className='ed-empty'>
                No live sell stations found in range. Try increasing Max Sell
                Distance or setting it to 0 for galaxy-wide buyers.
              </div>
            ) : (
              bestSell.length > 0 && (
                <div className='ed-table-card'>
                  <div className='rc-table data-table data-table--striped'>
                    <div className='rc-table-container'>
                      <div className='rc-table-content'>
                        <table style={{ width: '100%' }}>
                          <thead className='rc-table-thead'>
                            <tr>
                              <th style={{ textAlign: 'left' }}>Station</th>
                              <th style={{ textAlign: 'left' }}>System</th>
                              <th style={{ textAlign: 'center' }}>Pad</th>
                              <th style={{ textAlign: 'right' }}>Sell Price</th>
                              <th style={{ textAlign: 'right' }}>Demand</th>
                              <th style={{ textAlign: 'right' }}>Distance</th>
                            </tr>
                          </thead>
                          <tbody className='rc-table-tbody'>
                            {bestSell.map(s => {
                              const pad = formatPad(s.maxLandingPadSize)
                              return (
                                <tr key={s.marketId}>
                                  <td style={{ fontWeight: 500 }}>
                                    {s.stationName}
                                  </td>
                                  <td>
                                    <span className='ed-copy-link'>
                                      <Link
                                        href={`/system/${encodeURIComponent(s.systemName)}`}
                                      >
                                        {s.systemName}
                                      </Link>
                                      <CopyOnClick>{s.systemName}</CopyOnClick>
                                    </span>
                                  </td>
                                  <td style={{ textAlign: 'center' }}>
                                    <span
                                      className={`ed-badge ${pad.className}`}
                                    >
                                      {pad.label}
                                    </span>
                                  </td>
                                  <td
                                    style={{
                                      textAlign: 'right',
                                      color: 'var(--color-positive)',
                                      fontWeight: 600
                                    }}
                                  >
                                    {Number(s.sellPrice).toLocaleString()} CR
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    {Number(s.demand).toLocaleString()} t
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    {s.distance !== null
                                      ? `${s.distance} Ly`
                                      : '—'}
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {(activeView === 'both' || activeView === 'hotspots') && (
          <div>
            <div className='ed-section-header'>
              <h2 className='ed-section-title'>
                Planetary Ring Hotspots ({results.length})
              </h2>
              <span className='ed-section-meta'>
                Showing up to 50 closest matching rings
              </span>
            </div>

            {!loading && results.length === 0 && !error && (
              <div className='ed-empty'>
                No matching ring hotspots found. Try widening the distance
                radius or clearing the reserve / ring type filters.
              </div>
            )}

            {results.length > 0 && (
              <div className='ed-table-card'>
                <div className='rc-table data-table data-table--striped'>
                  <div className='rc-table-container'>
                    <div className='rc-table-content'>
                      <table style={{ width: '100%' }}>
                        <thead className='rc-table-thead'>
                          <tr>
                            <th style={{ textAlign: 'left' }}>Ring</th>
                            <th style={{ textAlign: 'left' }}>System</th>
                            <th style={{ textAlign: 'center' }}>Hotspots</th>
                            <th style={{ textAlign: 'left' }}>Ring Type</th>
                            <th style={{ textAlign: 'left' }}>Reserve</th>
                            <th style={{ textAlign: 'right' }}>Arrival</th>
                            <th style={{ textAlign: 'right' }}>Distance</th>
                            <th style={{ textAlign: 'right' }}>Updated</th>
                          </tr>
                        </thead>
                        <tbody className='rc-table-tbody'>
                          {results.map(r => (
                            <tr key={`${r.ringName}-${r.commodity}`}>
                              <td style={{ fontWeight: 500 }}>{r.ringName}</td>
                              <td>
                                <span className='ed-copy-link'>
                                  <Link
                                    href={`/system/${encodeURIComponent(r.systemName)}`}
                                  >
                                    {r.systemName}
                                  </Link>
                                  <CopyOnClick>{r.systemName}</CopyOnClick>
                                </span>
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <span
                                  className={`ed-badge ${Number(r.hotspotCount) >= 2 ? 'ed-badge--hotspot-high' : 'ed-badge--muted'}`}
                                >
                                  ×{r.hotspotCount}
                                </span>
                              </td>
                              <td>
                                <span className='ed-badge ed-badge--muted'>
                                  {formatRingClass(r.ringClass)}
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`ed-badge ${reserveBadgeClass(r.reserveLevel)}`}
                                >
                                  {r.reserveLevel || 'Unknown'}
                                </span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                {Number.isFinite(r.distanceToArrival)
                                  ? `${Math.round(r.distanceToArrival).toLocaleString()} Ls`
                                  : '—'}
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                {r.distance !== null ? `${r.distance} Ly` : '—'}
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                {r.updatedAt
                                  ? timeBetweenTimestamps(r.updatedAt)
                                  : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}

export default MiningPage
