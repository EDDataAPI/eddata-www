import { useEffect, useContext, useState, useCallback, useMemo } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import SearchableSelect from 'components/searchable-select'
import CopyOnClick from 'components/copy-on-click'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'
import {
  POPULAR_SHIPS,
  formatCatalogLabel,
  formatShipName,
  getShipMeta,
  resolveShipOrModuleQuery
} from 'lib/shipyard-catalog'

function formatStationType(raw) {
  if (!raw) {
    return '—'
  }
  return String(raw)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .trim()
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

function padClassFromLetter(pad) {
  if (pad === 'L') {
    return 'ed-badge--pad-l'
  }
  if (pad === 'M') {
    return 'ed-badge--pad-m'
  }
  if (pad === 'S') {
    return 'ed-badge--pad-s'
  }
  return 'ed-badge--muted'
}

function ShipyardPage() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [mode, setMode] = useState('ship')
  const [selectedValue, setSelectedValue] = useState('')
  const [systemName, setSystemName] = useState('Sol')
  const [maxDistance, setMaxDistance] = useState(150)
  const [catalog, setCatalog] = useState([])
  const [results, setResults] = useState([])
  const [hasSearched, setHasSearched] = useState(false)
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
            : `${API_BASE_URL}/v2/outfitting/modules?limit=250`
        const res = await fetch(url)
        if (!cancelled && res.ok) {
          const rows = await res.json()
          setCatalog(Array.isArray(rows) ? rows : [])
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

  const comboboxOptions = useMemo(() => {
    return catalog
      .map(c => {
        const rawKey = mode === 'ship' ? c.shipName : c.moduleName
        const label = formatCatalogLabel(rawKey, mode)
        const stationCount =
          typeof c.stationCount === 'number'
            ? c.stationCount
            : typeof c.count === 'number'
              ? c.count
              : null

        if (mode === 'ship') {
          const meta = getShipMeta(rawKey)
          const badges = []
          if (meta?.pad) {
            badges.push({
              text: `${meta.pad} Pad`,
              className: padClassFromLetter(meta.pad)
            })
          }
          if (stationCount !== null) {
            badges.push({
              text: `${stationCount.toLocaleString()} stn`,
              className: 'ed-badge--muted'
            })
          }
          return {
            value: rawKey,
            label,
            subLabel: meta ? `${meta.manufacturer} · ${meta.role}` : undefined,
            keywords: meta
              ? `${meta.manufacturer} ${meta.role} ${meta.pad}`
              : '',
            badges
          }
        }

        const badges = []
        if (stationCount !== null) {
          badges.push({
            text: `${stationCount.toLocaleString()} stn`,
            className: 'ed-badge--muted'
          })
        }
        return {
          value: rawKey,
          label,
          keywords: rawKey,
          badges
        }
      })
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [catalog, mode])

  const searchStations = useCallback(
    async itemOverride => {
      const resolved = resolveShipOrModuleQuery(
        itemOverride ?? selectedValue,
        catalog,
        mode
      )
      if (!resolved) {
        return
      }
      setLoading(true)
      setError(null)
      setHasSearched(true)
      try {
        const qs = new URLSearchParams({ limit: '50' })
        if (systemName.trim()) {
          qs.set('systemName', systemName.trim())
          qs.set('maxDistance', String(maxDistance || 150))
        }
        const endpoint =
          mode === 'ship'
            ? `/v2/shipyard/ship/${encodeURIComponent(resolved)}`
            : `/v2/outfitting/module/${encodeURIComponent(resolved)}`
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
    [mode, selectedValue, catalog, systemName, maxDistance]
  )

  const handleModeSwitch = nextMode => {
    if (nextMode === mode) {
      return
    }
    setMode(nextMode)
    setSelectedValue('')
    setResults([])
    setHasSearched(false)
    setError(null)
  }

  const handleQuickPickShip = shipKey => {
    setSelectedValue(shipKey)
    searchStations(shipKey)
  }

  const selectedLabel = selectedValue
    ? formatCatalogLabel(selectedValue, mode)
    : ''
  const selectedShipMeta = mode === 'ship' ? getShipMeta(selectedValue) : null

  const nearestResult = useMemo(() => {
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

  const closestArrival = useMemo(() => {
    const withArr = results.filter(r => Number.isFinite(r.distanceToArrival))
    if (withArr.length === 0) {
      return null
    }
    return withArr.reduce((best, cur) =>
      cur.distanceToArrival < best.distanceToArrival ? cur : best
    )
  }, [results])

  return (
    <Layout
      title='Shipyard & Outfitting Finder - EDData'
      description='Find stations selling specific ships and outfitting modules in Elite Dangerous.'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/shipyard' />
      </Head>

      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-ship' />
              Shipyard &amp; Outfitting Finder
            </h1>
          </div>
          <p className='ed-page__subtitle'>
            Locate nearby starports selling specific ships or outfitting modules
            from live EDDN telemetry.
          </p>
        </div>

        <div className='ed-tabs' role='tablist'>
          <button
            type='button'
            role='tab'
            aria-selected={mode === 'ship'}
            className={`ed-tab ${mode === 'ship' ? 'ed-tab--active' : ''}`}
            onClick={() => handleModeSwitch('ship')}
          >
            <i className='icon icarus-terminal-ship' />
            Shipyard (Ships)
          </button>
          <button
            type='button'
            role='tab'
            aria-selected={mode === 'module'}
            className={`ed-tab ${mode === 'module' ? 'ed-tab--active' : ''}`}
            onClick={() => handleModeSwitch('module')}
          >
            <i className='icon icarus-terminal-wrench' />
            Outfitting (Modules)
          </button>
        </div>

        <div className='ed-panel'>
          {mode === 'ship' && (
            <>
              <div className='ed-pills'>
                <span className='ed-pills__label'>Popular Ships:</span>
                {POPULAR_SHIPS.map(shipKey => (
                  <button
                    key={shipKey}
                    type='button'
                    className={`ed-pill ${selectedValue.toLowerCase() === shipKey ? 'ed-pill--active' : ''}`}
                    onClick={() => handleQuickPickShip(shipKey)}
                  >
                    {formatShipName(shipKey)}
                  </button>
                ))}
              </div>
              <div className='ed-panel__divider' />
            </>
          )}

          <form
            onSubmit={e => {
              e.preventDefault()
              searchStations()
            }}
            className='ed-filter-grid ed-filter-grid--primary'
          >
            <div className='ed-field'>
              <label htmlFor='shipyard-item' className='ed-field__label'>
                {mode === 'ship' ? 'Ship' : 'Outfitting Module'}
              </label>
              <SearchableSelect
                id='shipyard-item'
                options={comboboxOptions}
                value={selectedValue}
                onChange={val => setSelectedValue(val)}
                ariaLabel={mode === 'ship' ? 'Select ship' : 'Select module'}
                placeholder={
                  mode === 'ship'
                    ? 'Search ship (e.g. Python Mk II, Mandalay, Imperial Eagle)...'
                    : 'Search module (e.g. 5A Frame Shift Drive (SCO), Power Plant)...'
                }
                emptyText={
                  mode === 'ship'
                    ? 'No matching ships found'
                    : 'No matching modules found'
                }
              />
            </div>

            <div className='ed-field'>
              <label htmlFor='shipyard-system' className='ed-field__label'>
                Reference System
              </label>
              <input
                id='shipyard-system'
                type='text'
                value={systemName}
                onChange={e => setSystemName(e.target.value)}
                placeholder='e.g. Sol (empty = Galaxy)'
              />
            </div>

            <div className='ed-field'>
              <label htmlFor='shipyard-distance' className='ed-field__label'>
                Max Distance (Ly)
              </label>
              <input
                id='shipyard-distance'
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
                disabled={loading || !selectedValue}
              >
                {loading ? 'Searching…' : 'Search'}
              </button>
            </div>
          </form>
        </div>

        {error && <div className='ed-error'>{error}</div>}

        {hasSearched && !loading && !error && (
          <div className='ed-kpi-grid'>
            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>
                Selected {mode === 'ship' ? 'Ship' : 'Module'}
              </span>
              <span className='ed-kpi-card__value'>{selectedLabel || '—'}</span>
              <span className='ed-kpi-card__sub'>
                {selectedShipMeta
                  ? `${selectedShipMeta.manufacturer} · ${selectedShipMeta.pad} Pad · ${selectedShipMeta.role}`
                  : mode === 'ship'
                    ? 'Shipyard Stock'
                    : 'Outfitting Stock'}
              </span>
            </div>

            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>Stations Found</span>
              <span className='ed-kpi-card__value'>
                {results.length.toLocaleString()}
              </span>
              <span className='ed-kpi-card__sub'>
                {systemName.trim()
                  ? `Within ${maxDistance} Ly of ${systemName.trim()}`
                  : 'Galaxy-wide search'}
              </span>
            </div>

            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>Nearest Station</span>
              <span className='ed-kpi-card__value'>
                {nearestResult ? `${nearestResult.distance} Ly` : '—'}
              </span>
              <span className='ed-kpi-card__sub'>
                {nearestResult
                  ? `${nearestResult.stationName} (${nearestResult.systemName})`
                  : 'No distance data'}
              </span>
            </div>

            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>Shortest Supercruise</span>
              <span className='ed-kpi-card__value'>
                {closestArrival
                  ? `${Math.round(closestArrival.distanceToArrival).toLocaleString()} Ls`
                  : '—'}
              </span>
              <span className='ed-kpi-card__sub'>
                {closestArrival ? closestArrival.stationName : '—'}
              </span>
            </div>
          </div>
        )}

        {!hasSearched && !loading && !error && (
          <div className='ed-empty'>
            Select a {mode === 'ship' ? 'ship' : 'module'} above (or pick a
            popular ship) and click <strong>Search</strong>. Stock updates
            continuously from live EDDN shipyard/2 and outfitting/2 telemetry.
          </div>
        )}

        {hasSearched && !loading && results.length === 0 && !error && (
          <div className='ed-empty'>
            No stations found selling <strong>{selectedLabel}</strong> within{' '}
            {maxDistance} Ly of {systemName || 'reference system'}. Try
            increasing the max distance or clearing the reference system.
          </div>
        )}

        {results.length > 0 && (
          <>
            <div className='ed-section-header'>
              <h2 className='ed-section-title'>
                Available Stations ({results.length})
              </h2>
              <span className='ed-section-meta'>
                Showing up to 50 closest stations
              </span>
            </div>

            <div className='ed-table-card'>
              <div className='rc-table data-table data-table--striped'>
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
                        {results.map(r => {
                          const pad = formatPad(r.maxLandingPadSize)
                          return (
                            <tr key={r.marketId}>
                              <td style={{ fontWeight: 500 }}>
                                {r.stationName}
                              </td>
                              <td>
                                <span className='ed-copy-link'>
                                  <Link
                                    href={`/system/${encodeURIComponent(r.systemName)}`}
                                  >
                                    {r.systemName}
                                  </Link>
                                  <CopyOnClick copyValue={r.systemName} />
                                </span>
                              </td>
                              <td>{formatStationType(r.stationType)}</td>
                              <td style={{ textAlign: 'center' }}>
                                <span className={`ed-badge ${pad.className}`}>
                                  {pad.label}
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
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}

export default ShipyardPage
