import { useEffect, useContext, useState, useCallback } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'

const SHIP_DISPLAY_NAMES = {
  adder: 'Adder',
  anaconda: 'Anaconda',
  asp: 'Asp Explorer',
  asp_scout: 'Asp Scout',
  belugaliner: 'Beluga Liner',
  cobramkiii: 'Cobra Mk III',
  cobramkiv: 'Cobra Mk IV',
  cobramkv: 'Cobra Mk V',
  corsair: 'Corsair',
  cutter: 'Imperial Cutter',
  diamondback: 'Diamondback Scout',
  diamondbackxl: 'Diamondback Explorer',
  dolphin: 'Dolphin',
  eagle: 'Eagle',
  empire_courier: 'Imperial Courier',
  empire_eagle: 'Imperial Eagle',
  empire_trader: 'Imperial Clipper',
  federation_corvette: 'Federal Corvette',
  federation_dropship: 'Federal Dropship',
  federation_dropship_mkii: 'Federal Assault Ship',
  federation_gunship: 'Federal Gunship',
  ferdelance: 'Fer-de-Lance',
  hauler: 'Hauler',
  independant_trader: 'Keelback',
  krait_light: 'Krait Phantom',
  krait_mkii: 'Krait Mk II',
  mamba: 'Mamba',
  mandalay: 'Mandalay',
  orca: 'Orca',
  panthermkii: 'Panther Clipper Mk II',
  python: 'Python',
  python_nx: 'Python Mk II',
  sidewinder: 'Sidewinder',
  type6: 'Type-6 Transporter',
  type7: 'Type-7 Transporter',
  type8: 'Type-8 Transporter',
  type_8: 'Type-8 Transporter',
  type9: 'Type-9 Heavy',
  type9_military: 'Type-10 Defender',
  typex: 'Alliance Chieftain',
  typex_2: 'Alliance Crusader',
  typex_3: 'Alliance Challenger',
  viper: 'Viper Mk III',
  viper_mkiv: 'Viper Mk IV',
  vulture: 'Vulture'
}

function formatCatalogLabel(raw, mode = 'ship') {
  if (!raw) {
    return ''
  }
  const key = String(raw).trim().toLowerCase()
  if (mode === 'ship' && SHIP_DISPLAY_NAMES[key]) {
    return SHIP_DISPLAY_NAMES[key]
  }
  const sizeMatch = key.match(/size(\d+)/)
  const classMatch = key.match(/class(\d+)/)
  const classLetters = { 1: 'E', 2: 'D', 3: 'C', 4: 'B', 5: 'A' }
  const prefix = sizeMatch
    ? `${sizeMatch[1]}${classMatch ? classLetters[Number(classMatch[1])] || classMatch[1] : ''} `
    : ''
  const body = key
    .replace(/^(int|hpt)_/, '')
    .replace(/_size\d+/g, '')
    .replace(/_class\d+/g, '')
    .replace(/hyperdrive_overcharge/g, 'Frame Shift Drive (SCO)')
    .replace(/hyperdrive/g, 'Frame Shift Drive')
    .replace(/powerplant/g, 'Power Plant')
    .replace(/powerdistributor/g, 'Power Distributor')
    .replace(/shieldgenerator/g, 'Shield Generator')
    .replace(/dronecontrol/g, 'Limpet Controller')
    .replace(/cargorack/g, 'Cargo Rack')
    .replace(/fuelscoop/g, 'Fuel Scoop')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, c => c.toUpperCase())
  return `${prefix}${body}`.trim()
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

function ShipyardPage() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [mode, setMode] = useState('ship')
  const [query, setQuery] = useState('')
  const [systemName, setSystemName] = useState('Sol')
  const [maxDistance, setMaxDistance] = useState(150)
  const [catalog, setCatalog] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      {
        name: 'Shipyard & Outfitting',
        path: '/shipyard',
        icon: 'icarus-terminal-ship'
      }
    ])
  }, [setNavigationPath])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const url =
          mode === 'ship'
            ? `${API_BASE_URL}/v2/shipyard/ships`
            : `${API_BASE_URL}/v2/outfitting/modules?limit=100`
        const res = await fetch(url)
        if (!cancelled && res.ok) {
          const rows = await res.json()
          setCatalog(Array.isArray(rows) ? rows : [])
          if (rows.length > 0 && !query) {
            setQuery(mode === 'ship' ? rows[0].shipName : rows[0].moduleName)
          }
        }
      } catch {
        if (!cancelled) {
          setCatalog([])
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [mode])

  const searchStations = useCallback(
    async itemOverride => {
      const target = (itemOverride ?? query).trim().toLowerCase()
      if (!target) {
        return
      }
      setLoading(true)
      setError(null)
      try {
        const qs = new URLSearchParams({ limit: '50' })
        if (systemName.trim()) {
          qs.set('systemName', systemName.trim())
          qs.set('maxDistance', String(maxDistance || 150))
        }
        const endpoint =
          mode === 'ship'
            ? `/v2/shipyard/ship/${encodeURIComponent(target)}`
            : `/v2/outfitting/module/${encodeURIComponent(target)}`
        const res = await fetch(`${API_BASE_URL}${endpoint}?${qs.toString()}`)
        const json = await res.json()
        if (!res.ok) {
          throw new Error(json?.error || `HTTP ${res.status}`)
        }
        setResults(Array.isArray(json.results) ? json.results : [])
      } catch (err) {
        setError(err.message || 'Search failed')
        setResults([])
      } finally {
        setLoading(false)
      }
    },
    [mode, query, systemName, maxDistance]
  )

  return (
    <Layout
      title='Shipyard & Outfitting Finder - EDData'
      description='Find stations selling specific ships and outfitting modules in Elite Dangerous.'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/shipyard' />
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
            <i className='icon icarus-terminal-ship' />
            Shipyard &amp; Outfitting Finder
          </h1>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
          <button
            type='button'
            className={`button ${mode === 'ship' ? '--active' : ''}`}
            onClick={() => {
              setMode('ship')
              setQuery('')
              setResults([])
            }}
          >
            Shipyard (Ships)
          </button>
          <button
            type='button'
            className={`button ${mode === 'module' ? '--active' : ''}`}
            onClick={() => {
              setMode('module')
              setQuery('')
              setResults([])
            }}
          >
            Outfitting (Modules)
          </button>
        </div>

        <form
          onSubmit={e => {
            e.preventDefault()
            searchStations()
          }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '0.75rem',
            marginBottom: '1.25rem',
            alignItems: 'end'
          }}
        >
          <div>
            <label htmlFor='shipyard-item' className='text-uppercase'>
              {mode === 'ship' ? 'Ship Name' : 'Module Name'}
            </label>
            <input
              id='shipyard-item'
              list='shipyard-catalog'
              type='text'
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={
                mode === 'ship'
                  ? 'e.g. python_nx, mandalay, anaconda'
                  : 'e.g. int_hyperdrive_overcharge_size5_class5'
              }
              style={{ width: '100%' }}
            />
            <datalist id='shipyard-catalog'>
              {catalog.map(c => {
                const name = mode === 'ship' ? c.shipName : c.moduleName
                return (
                  <option key={name} value={name}>
                    {formatCatalogLabel(name, mode)}
                  </option>
                )
              })}
            </datalist>
          </div>

          <div>
            <label htmlFor='shipyard-system' className='text-uppercase'>
              Reference System
            </label>
            <input
              id='shipyard-system'
              type='text'
              value={systemName}
              onChange={e => setSystemName(e.target.value)}
              placeholder='e.g. Sol'
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label htmlFor='shipyard-distance' className='text-uppercase'>
              Max Distance (Ly)
            </label>
            <input
              id='shipyard-distance'
              type='number'
              min={10}
              max={2000}
              value={maxDistance}
              onChange={e => setMaxDistance(Number(e.target.value) || 150)}
              style={{ width: '100%' }}
            />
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

        {error && <p className='text-danger'>{error}</p>}

        {!loading && results.length === 0 && !error && (
          <p className='text-muted'>
            Select a {mode === 'ship' ? 'ship' : 'module'} and click Search
            Stations. Data populates continuously from live EDDN shipyard/2 and
            outfitting/2 telemetry.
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
                      <th style={{ textAlign: 'left' }}>Station</th>
                      <th style={{ textAlign: 'left' }}>System</th>
                      <th style={{ textAlign: 'left' }}>Type</th>
                      <th style={{ textAlign: 'center' }}>Pad</th>
                      <th style={{ textAlign: 'right' }}>Arrival</th>
                      <th style={{ textAlign: 'right' }}>Distance</th>
                    </tr>
                  </thead>
                  <tbody className='rc-table-tbody'>
                    {results.map(r => (
                      <tr key={r.marketId}>
                        <td>{r.stationName}</td>
                        <td>
                          <Link
                            href={`/system/${encodeURIComponent(r.systemName)}`}
                          >
                            {r.systemName}
                          </Link>
                        </td>
                        <td>{r.stationType || '—'}</td>
                        <td style={{ textAlign: 'center' }}>
                          {formatPad(r.maxLandingPadSize)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {Number.isFinite(r.distanceToArrival)
                            ? `${Math.round(r.distanceToArrival).toLocaleString()} Ls`
                            : '—'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {r.distance !== null ? `${r.distance} Ly` : '—'}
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

export default ShipyardPage
