import { useEffect, useContext, useState, useCallback } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'
import { timeBetweenTimestamps } from 'lib/utils/dates'

const MINERALS = [
  { value: 'platinum', label: 'Platinum (Laser / Metallic)' },
  { value: 'monazite', label: 'Monazite (Core / Rocky)' },
  { value: 'musgravite', label: 'Musgravite (Core / Rocky)' },
  { value: 'alexandrite', label: 'Alexandrite (Core / Rocky & Icy)' },
  { value: 'painite', label: 'Painite (Laser / Metallic)' },
  { value: 'lowtemperaturediamond', label: 'Low Temperature Diamonds (Icy)' },
  { value: 'tritium', label: 'Tritium (Carrier Fuel / Icy)' },
  { value: 'opal', label: 'Void Opals (Core / Icy)' },
  { value: 'grandidierite', label: 'Grandidierite (Core / Icy)' },
  { value: 'benitoite', label: 'Benitoite (Core / Rocky)' },
  { value: 'serendibite', label: 'Serendibite (Core / Rocky)' },
  { value: 'rhodplumsite', label: 'Rhodplumsite (Core / Metal Rich)' },
  { value: 'osmium', label: 'Osmium (Laser / Metallic)' },
  { value: 'bromellite', label: 'Bromellite (Laser / Icy)' }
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
    return 'L'
  }
  if (size === 2) {
    return 'M'
  }
  if (size === 1) {
    return 'S'
  }
  return '?'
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

  return (
    <Layout
      title='Mining Hotspot Finder - EDData'
      description='Find Elite Dangerous planetary ring mining hotspots, Pristine rings, and top live sell stations.'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/mining' />
      </Head>

      <div
        className='fx__fade-in scrollable'
        style={{
          padding: '1rem 1.5rem',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div className='heading--with-underline'>
          <h1 className='heading--with-icon'>
            <i className='icon icarus-terminal-planet-ringed' />
            Mining Hotspot Finder
          </h1>
        </div>

        <form
          onSubmit={e => {
            e.preventDefault()
            fetchHotspots()
          }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.75rem',
            marginBottom: '1.25rem',
            alignItems: 'end',
            width: '100%',
            boxSizing: 'border-box'
          }}
        >
          <div>
            <label htmlFor='mining-mineral' className='text-uppercase'>
              Mineral
            </label>
            <select
              id='mining-mineral'
              value={commodity}
              onChange={e => setCommodity(e.target.value)}
              style={{ width: '100%' }}
            >
              {MINERALS.map(m => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor='mining-system' className='text-uppercase'>
              Reference System
            </label>
            <input
              id='mining-system'
              type='text'
              value={systemName}
              onChange={e => setSystemName(e.target.value)}
              placeholder='e.g. Sol (empty = Galaxy-wide)'
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label htmlFor='mining-distance' className='text-uppercase'>
              Max Ring Distance (Ly)
            </label>
            <input
              id='mining-distance'
              type='number'
              min={10}
              max={2000}
              value={maxDistance}
              onChange={e => setMaxDistance(Number(e.target.value) || 150)}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label htmlFor='mining-sell-distance' className='text-uppercase'>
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
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label htmlFor='mining-ring-class' className='text-uppercase'>
              Ring Type
            </label>
            <select
              id='mining-ring-class'
              value={ringClass}
              onChange={e => setRingClass(e.target.value)}
              style={{ width: '100%' }}
            >
              {RING_CLASSES.map(r => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor='mining-reserve' className='text-uppercase'>
              Reserve Level
            </label>
            <select
              id='mining-reserve'
              value={reserveLevel}
              onChange={e => setReserveLevel(e.target.value)}
              style={{ width: '100%' }}
            >
              {RESERVE_LEVELS.map(r => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor='mining-min-count' className='text-uppercase'>
              Min Hotspots
            </label>
            <select
              id='mining-min-count'
              value={minCount}
              onChange={e => setMinCount(Number(e.target.value))}
              style={{ width: '100%' }}
            >
              <option value={1}>1+ (Any)</option>
              <option value={2}>2+ (Double)</option>
              <option value={3}>3+ (Triple)</option>
              <option value={4}>4+ (Quad+)</option>
            </select>
          </div>

          <div>
            <button
              type='submit'
              className='button'
              style={{ width: '100%', padding: '0 1.25rem' }}
            >
              Search
            </button>
          </div>
        </form>

        {bestSell.length > 0 && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 className='text-uppercase' style={{ marginBottom: '0.5rem' }}>
              Best Live Sell Stations
            </h2>
            <div
              className='rc-table data-table data-table--striped'
              style={{ overflowX: 'auto', width: '100%' }}
            >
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
                      {bestSell.map(s => (
                        <tr key={s.marketId}>
                          <td>{s.stationName}</td>
                          <td>
                            <Link
                              href={`/system/${encodeURIComponent(s.systemName)}`}
                            >
                              {s.systemName}
                            </Link>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            {formatPad(s.maxLandingPadSize)}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {Number(s.sellPrice).toLocaleString()} CR
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {Number(s.demand).toLocaleString()}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {s.distance !== null ? `${s.distance} Ly` : '—'}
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

        <h2 className='text-uppercase' style={{ marginBottom: '0.5rem' }}>
          Planetary Ring Hotspots ({results.length})
        </h2>

        {error && (
          <p className='text-danger'>Failed to load mining hotspots: {error}</p>
        )}

        {!loading && results.length === 0 && !error && (
          <p className='text-muted'>
            No matching ring hotspots found. Try widening the distance radius or
            changing reserve / ring filters.
          </p>
        )}

        {results.length > 0 && (
          <div
            className='rc-table data-table data-table--striped'
            style={{ overflowX: 'auto', width: '100%' }}
          >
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
                        <td>{r.ringName}</td>
                        <td>
                          <Link
                            href={`/system/${encodeURIComponent(r.systemName)}`}
                          >
                            {r.systemName}
                          </Link>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                          ×{r.hotspotCount}
                        </td>
                        <td>{formatRingClass(r.ringClass)}</td>
                        <td>{r.reserveLevel || '—'}</td>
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
        )}
      </div>
    </Layout>
  )
}

export default MiningPage
