import { useState, useEffect, useContext } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'

const HUD_CARD_STYLE = {
  border: '1px solid var(--color-primary-3)',
  borderTop: '2px solid var(--color-primary-5)',
  padding: '1.25rem',
  background: 'rgba(0, 0, 0, 0.4)'
}

const STAT_TILE_STYLE = {
  border: '1px solid var(--color-primary-2)',
  borderLeft: '3px solid var(--color-primary-5)',
  padding: '1.25rem',
  background: 'rgba(255, 113, 0, 0.04)'
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '—'
  }
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  if (days > 0) {
    return `${days}d ${hours}h ${mins}m`
  }
  return `${hours}h ${mins}m`
}

function formatPercentage(part, whole) {
  if (!whole || whole === 0 || !part) {
    return '0.0'
  }
  return Math.min(100, (part / whole) * 100).toFixed(1)
}

export default function StatusPage() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [localStatus, setLocalStatus] = useState(null)
  const [apiStatus, setApiStatus] = useState(null)
  const [apiPerformance, setApiPerformance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      { name: 'System Status', path: '/status', icon: 'icarus-terminal-signal' }
    ])
    loadStatusData()
  }, [setNavigationPath])

  const loadStatusData = async () => {
    setLoading(true)
    const performanceStart = performance.now()

    try {
      const localRes = await fetch('/api/status')
      if (localRes.ok) {
        setLocalStatus(await localRes.json())
      } else {
        setLocalStatus({ error: `Frontend status HTTP ${localRes.status}` })
      }
    } catch {
      setLocalStatus({ error: 'Failed to load frontend status' })
    }

    try {
      const healthStart = performance.now()
      const [v2HealthRes, dbRes, statsRes, versionRes, dbSizeRes] =
        await Promise.all([
          fetch(`${API_BASE_URL}/v2/health`).catch(() => null),
          fetch(`${API_BASE_URL}/api/health/database`).catch(() => null),
          fetch(`${API_BASE_URL}/v2/stats`).catch(() => null),
          fetch(`${API_BASE_URL}/v2/version`).catch(() => null),
          fetch(`${API_BASE_URL}/v2/stats/database/size`).catch(() => null)
        ])
      const healthMs = Math.round(performance.now() - healthStart)
      const totalMs = Math.round(performance.now() - performanceStart)

      const v2HealthData = v2HealthRes?.ok ? await v2HealthRes.json() : null
      const dbData = dbRes?.ok ? await dbRes.json() : null
      const statsData = statsRes?.ok ? await statsRes.json() : null
      const versionData = versionRes?.ok ? await versionRes.json() : null
      const dbSizeData = dbSizeRes?.ok ? await dbSizeRes.json() : null

      setApiPerformance({
        totalResponseTime: totalMs,
        healthResponseTime: `${healthMs}ms`,
        lastCheck: new Date().toISOString()
      })

      if (v2HealthData || dbData || statsData) {
        setApiStatus({
          service: 'EDData API',
          status:
            v2HealthData?.status === 'ok' || dbData?.database?.connected
              ? 'healthy'
              : 'degraded',
          version: versionData?.version || '1.2.0',
          uptime: v2HealthData?.uptime ?? null,
          timestamp: v2HealthData?.timestamp || new Date().toISOString(),
          database: dbData?.database || null,
          statistics: statsData || null,
          databaseSize: dbSizeData?.summary || null
        })
      } else {
        setApiStatus({ error: 'EDData API unreachable' })
      }
    } catch {
      setApiStatus({ error: 'Failed to load API status' })
    }

    setLoading(false)
  }

  if (!mounted) {
    return null
  }

  const stats = apiStatus?.statistics || {}
  const liveDb = apiStatus?.database || {}
  const systemsCount = Math.max(stats.systems || 0, liveDb.systems || 0)
  const stationsCount = Math.max(
    stats.stations?.stations || 0,
    liveDb.stations || 0
  )
  const carriersCount = stats.stations?.carriers || 0
  const tradeOrdersCount = stats.trade?.orders || 0
  const marketsCount = stats.trade?.markets || 0
  const poiCount = stats.pointsOfInterest || 0

  return (
    <Layout
      title='System Status - EDData'
      description='Live system health, API telemetry, and database statistics for EDData'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/status' />
      </Head>

      <div
        className='fx__fade-in scrollable'
        style={{ padding: '1rem 1.5rem 4rem 1.5rem', maxWidth: '1400px' }}
      >
        <div
          className='heading--with-underline'
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <h1 className='heading--with-icon' style={{ margin: 0 }}>
            <i className='icon icarus-terminal-signal' />
            System Status
          </h1>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <a
              href='https://status.eddata.app'
              target='_blank'
              rel='noopener noreferrer'
              className='button'
              style={{ padding: '0.4rem 1rem' }}
            >
              <i
                className='icarus-terminal-signal'
                style={{ marginRight: '0.4rem' }}
              />
              Live Uptime Monitor
            </a>
            <button
              onClick={loadStatusData}
              disabled={loading}
              className='button'
              style={{ padding: '0.4rem 1rem' }}
            >
              <i
                className='icarus-terminal-refresh'
                style={{ marginRight: '0.4rem' }}
              />
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Service Health Cards */}
        <div
          style={{
            display: 'grid',
            gap: '1.25rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            marginTop: '1.5rem'
          }}
        >
          {/* Frontend Card */}
          <div style={HUD_CARD_STYLE}>
            <h3
              className='text-uppercase'
              style={{
                margin: '0 0 1rem 0',
                color: 'var(--color-primary-5)',
                fontSize: '1rem'
              }}
            >
              <i
                className='icarus-terminal-home'
                style={{ marginRight: '0.5rem' }}
              />
              Frontend (eddata-www)
            </h3>
            {localStatus?.error ? (
              <div style={{ color: 'var(--color-negative, #ff3333)' }}>
                {localStatus.error}
              </div>
            ) : localStatus ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  fontSize: '0.92rem'
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>Status</span>
                  <span
                    style={{
                      color: 'var(--color-info, #0dd3ff)',
                      fontWeight: 'bold'
                    }}
                  >
                    ONLINE
                  </span>
                </div>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>Version</span>
                  <span>v{localStatus.version}</span>
                </div>
                {localStatus.uptime?.formatted && (
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <span className='muted'>Uptime</span>
                    <span>{localStatus.uptime.formatted}</span>
                  </div>
                )}
                {localStatus.environment && (
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <span className='muted'>Environment</span>
                    <span className='text-uppercase'>
                      {localStatus.environment}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className='muted'>Loading...</div>
            )}
          </div>

          {/* API Backend Card */}
          <div style={HUD_CARD_STYLE}>
            <h3
              className='text-uppercase'
              style={{
                margin: '0 0 1rem 0',
                color: 'var(--color-primary-5)',
                fontSize: '1rem'
              }}
            >
              <i
                className='icarus-terminal-table-inspector'
                style={{ marginRight: '0.5rem' }}
              />
              API Backend (eddata-api)
            </h3>
            {apiStatus?.error ? (
              <div style={{ color: 'var(--color-negative, #ff3333)' }}>
                {apiStatus.error}
              </div>
            ) : apiStatus ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  fontSize: '0.92rem'
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>Status</span>
                  <span
                    style={{
                      color:
                        apiStatus.status === 'healthy'
                          ? 'var(--color-info, #0dd3ff)'
                          : 'var(--color-primary-5)',
                      fontWeight: 'bold'
                    }}
                  >
                    {apiStatus.status === 'healthy' ? 'ONLINE' : 'DEGRADED'}
                  </span>
                </div>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>Version</span>
                  <span>v{apiStatus.version}</span>
                </div>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>Uptime</span>
                  <span>{formatDuration(apiStatus.uptime)}</span>
                </div>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>SQLite Databases</span>
                  <span
                    style={{
                      color: liveDb.connected
                        ? 'var(--color-info, #0dd3ff)'
                        : 'var(--color-negative, #ff3333)'
                    }}
                  >
                    {liveDb.connected ? 'CONNECTED' : 'DISCONNECTED'}
                  </span>
                </div>
              </div>
            ) : (
              <div className='muted'>Loading...</div>
            )}
          </div>

          {/* Telemetry & Latency Card */}
          <div style={HUD_CARD_STYLE}>
            <h3
              className='text-uppercase'
              style={{
                margin: '0 0 1rem 0',
                color: 'var(--color-primary-5)',
                fontSize: '1rem'
              }}
            >
              <i
                className='icarus-terminal-system-orbits'
                style={{ marginRight: '0.5rem' }}
              />
              API Telemetry
            </h3>
            {apiPerformance ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  fontSize: '0.92rem'
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>Total Response Time</span>
                  <span style={{ color: 'var(--color-info, #0dd3ff)' }}>
                    {apiPerformance.totalResponseTime}ms
                  </span>
                </div>
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>API Round-Trip</span>
                  <span>{apiPerformance.healthResponseTime}</span>
                </div>
                {apiStatus?.databaseSize?.totalSizeFormatted && (
                  <div
                    style={{ display: 'flex', justifyContent: 'space-between' }}
                  >
                    <span className='muted'>Database Footprint</span>
                    <span>{apiStatus.databaseSize.totalSizeFormatted}</span>
                  </div>
                )}
                <div
                  style={{ display: 'flex', justifyContent: 'space-between' }}
                >
                  <span className='muted'>Last Check</span>
                  <span>
                    {new Date(apiPerformance.lastCheck).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ) : (
              <div className='muted'>Loading...</div>
            )}
          </div>
        </div>

        {/* Database Statistics */}
        {apiStatus && !apiStatus.error && (
          <div style={{ marginTop: '2.25rem' }}>
            <div className='heading--with-underline'>
              <h2 className='text-uppercase'>Database Statistics</h2>
            </div>

            <div
              style={{
                display: 'grid',
                gap: '1rem',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                marginTop: '1rem'
              }}
            >
              <div style={STAT_TILE_STYLE}>
                <div
                  className='muted text-uppercase'
                  style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}
                >
                  <i
                    className='icarus-terminal-star'
                    style={{ marginRight: '0.4rem' }}
                  />
                  Star Systems
                </div>
                <div
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 'bold',
                    marginTop: '0.35rem'
                  }}
                >
                  {systemsCount.toLocaleString()}
                </div>
              </div>

              <div style={STAT_TILE_STYLE}>
                <div
                  className='muted text-uppercase'
                  style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}
                >
                  <i
                    className='icarus-terminal-coriolis-starport'
                    style={{ marginRight: '0.4rem' }}
                  />
                  Stations
                </div>
                <div
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 'bold',
                    marginTop: '0.35rem'
                  }}
                >
                  {stationsCount.toLocaleString()}
                </div>
                {stats.stations?.updatedInLast24Hours > 0 && (
                  <small className='muted'>
                    {stats.stations.updatedInLast24Hours.toLocaleString()}{' '}
                    updated in 24h (
                    {formatPercentage(
                      stats.stations.updatedInLast24Hours,
                      stationsCount
                    )}
                    %)
                  </small>
                )}
              </div>

              <div style={STAT_TILE_STYLE}>
                <div
                  className='muted text-uppercase'
                  style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}
                >
                  <i
                    className='icarus-terminal-fleet-carrier'
                    style={{ marginRight: '0.4rem' }}
                  />
                  Fleet Carriers
                </div>
                <div
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 'bold',
                    marginTop: '0.35rem'
                  }}
                >
                  {carriersCount.toLocaleString()}
                </div>
              </div>

              <div style={STAT_TILE_STYLE}>
                <div
                  className='muted text-uppercase'
                  style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}
                >
                  <i
                    className='icarus-terminal-cargo'
                    style={{ marginRight: '0.4rem' }}
                  />
                  Trade Orders
                </div>
                <div
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 'bold',
                    marginTop: '0.35rem'
                  }}
                >
                  {tradeOrdersCount.toLocaleString()}
                </div>
                {stats.trade?.updatedInLast24Hours > 0 && (
                  <small className='muted'>
                    {stats.trade.updatedInLast24Hours.toLocaleString()} updated
                    in 24h (
                    {formatPercentage(
                      stats.trade.updatedInLast24Hours,
                      tradeOrdersCount
                    )}
                    %)
                  </small>
                )}
              </div>

              <div style={STAT_TILE_STYLE}>
                <div
                  className='muted text-uppercase'
                  style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}
                >
                  <i
                    className='icarus-terminal-orbis-starport'
                    style={{ marginRight: '0.4rem' }}
                  />
                  Active Markets
                </div>
                <div
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 'bold',
                    marginTop: '0.35rem'
                  }}
                >
                  {marketsCount.toLocaleString()}
                </div>
                {stats.trade?.uniqueCommodities > 0 && (
                  <small className='muted'>
                    {stats.trade.uniqueCommodities} unique commodities
                  </small>
                )}
              </div>

              <div style={STAT_TILE_STYLE}>
                <div
                  className='muted text-uppercase'
                  style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}
                >
                  <i
                    className='icarus-terminal-poi'
                    style={{ marginRight: '0.4rem' }}
                  />
                  Points of Interest
                </div>
                <div
                  style={{
                    fontSize: '1.85rem',
                    fontWeight: 'bold',
                    marginTop: '0.35rem'
                  }}
                >
                  {poiCount.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Links */}
        <div
          style={{
            marginTop: '2.25rem',
            padding: '1.25rem',
            border: '1px solid var(--color-primary-2)',
            background: 'rgba(0, 0, 0, 0.35)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center'
          }}
        >
          <span
            className='muted text-uppercase'
            style={{ fontSize: '0.8rem', marginRight: '0.5rem' }}
          >
            Quick Links:
          </span>
          <a
            href='https://status.eddata.app'
            target='_blank'
            rel='noopener noreferrer'
            className='button'
            style={{ padding: '0.35rem 0.85rem', fontSize: '0.85rem' }}
          >
            status.eddata.app (Uptime Kuma)
          </a>
          <Link
            href='/api-docs'
            className='button'
            style={{ padding: '0.35rem 0.85rem', fontSize: '0.85rem' }}
          >
            API Documentation
          </Link>
          <Link
            href='/downloads'
            className='button'
            style={{ padding: '0.35rem 0.85rem', fontSize: '0.85rem' }}
          >
            Downloads & Source
          </Link>
          <Link
            href='/about'
            className='button'
            style={{ padding: '0.35rem 0.85rem', fontSize: '0.85rem' }}
          >
            About EDData
          </Link>
        </div>
      </div>
    </Layout>
  )
}
