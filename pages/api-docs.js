import { useState, useEffect, useContext } from 'react'
import Head from 'next/head'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'

const DEFAULT_PARAM_VALUES = {
  systemName: 'Sol',
  systemAddress: '10477373803',
  commodityName: 'tritium',
  searchTerm: 'Sol',
  marketId: '3228826880',
  service: 'interstellarFactors'
}

function extractParams(path) {
  const matches = path.match(/\{([^}]+)\}/g) || []
  return matches.map(m => m.slice(1, -1))
}

function buildResolvedPath(path, values) {
  return path.replace(/\{([^}]+)\}/g, (_, key) =>
    encodeURIComponent(values[key] || DEFAULT_PARAM_VALUES[key] || key)
  )
}

export default function ApiDocsPage() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [endpoints, setEndpoints] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activePath, setActivePath] = useState(null)
  const [paramValues, setParamValues] = useState({})
  const [tryResult, setTryResult] = useState(null)
  const [tryLoading, setTryLoading] = useState(false)

  useEffect(() => {
    setMounted(true)
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      {
        name: 'API Documentation',
        path: '/api-docs',
        icon: 'icarus-terminal-table-inspector'
      }
    ])
    loadEndpoints()
  }, [setNavigationPath])

  const loadEndpoints = async () => {
    setLoading(true)
    try {
      const endpointsRes = await fetch(`${API_BASE_URL}/v2/endpoints`)
      if (endpointsRes.ok) {
        const data = await endpointsRes.json()
        setEndpoints(data)
      } else {
        setEndpoints({
          error: `Failed to load endpoints (HTTP ${endpointsRes.status})`
        })
      }
    } catch {
      setEndpoints({
        error: 'Failed to load API documentation — network error'
      })
    }
    setLoading(false)
  }

  const toggleTryPanel = endpoint => {
    if (activePath === endpoint.path) {
      setActivePath(null)
      setTryResult(null)
      return
    }
    const params = extractParams(endpoint.path)
    const initial = {}
    params.forEach(p => {
      initial[p] = DEFAULT_PARAM_VALUES[p] || ''
    })
    setParamValues(initial)
    setActivePath(endpoint.path)
    setTryResult(null)
  }

  const executeEndpoint = async endpoint => {
    const baseUrl = endpoints?.baseUrl || API_BASE_URL
    const resolvedPath = buildResolvedPath(endpoint.path, paramValues)
    const url = `${baseUrl}${resolvedPath}`
    setTryLoading(true)
    const started = performance.now()
    try {
      const res = await fetch(url)
      const durationMs = Math.round(performance.now() - started)
      const rawText = await res.text()
      let formatted = rawText
      try {
        formatted = JSON.stringify(JSON.parse(rawText), null, 2)
      } catch {}
      if (formatted.length > 6000) {
        formatted = `${formatted.slice(0, 6000)}\n\n... (truncated, ${formatted.length.toLocaleString()} chars total)`
      }
      setTryResult({
        url,
        status: res.status,
        ok: res.ok,
        durationMs,
        body: formatted
      })
    } catch (err) {
      setTryResult({
        url,
        status: 0,
        ok: false,
        durationMs: Math.round(performance.now() - started),
        body: `Request failed: ${err.message}`
      })
    }
    setTryLoading(false)
  }

  if (!mounted) {
    return null
  }

  const baseUrl = endpoints?.baseUrl || API_BASE_URL
  const categories = endpoints?.categories
    ? Object.entries(endpoints.categories)
    : []
  const queryLower = searchQuery.trim().toLowerCase()

  const filteredCategories = categories
    .filter(([cat]) => selectedCategory === 'all' || cat === selectedCategory)
    .map(([cat, list]) => [
      cat,
      list.filter(
        ep =>
          !queryLower ||
          ep.path.toLowerCase().includes(queryLower) ||
          (ep.description || '').toLowerCase().includes(queryLower)
      )
    ])
    .filter(([, list]) => list.length > 0)

  const getMethodStyle = method => {
    switch (method?.toUpperCase()) {
      case 'GET':
        return {
          background: 'rgba(13, 211, 255, 0.14)',
          border: '1px solid var(--color-info, #0dd3ff)',
          color: 'var(--color-info, #0dd3ff)'
        }
      case 'POST':
        return {
          background: 'rgba(255, 113, 0, 0.16)',
          border: '1px solid var(--color-primary-5, #ff7100)',
          color: 'var(--color-primary-5, #ff7100)'
        }
      default:
        return {
          background: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid var(--color-primary-3)',
          color: 'var(--color-text-light)'
        }
    }
  }

  return (
    <Layout
      title='API Documentation - EDData'
      description='Interactive REST API reference for EDData Elite Dangerous trade and exploration data'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/api-docs' />
      </Head>

      <div
        className='fx__fade-in scrollable'
        style={{
          padding: '1rem 1.5rem 4rem 1.5rem',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            borderBottom: '0.2rem solid var(--color-primary-2)',
            paddingBottom: '0.75rem'
          }}
        >
          <h1 className='heading--with-icon' style={{ margin: 0 }}>
            <i className='icon icarus-terminal-table-inspector' />
            API Documentation
          </h1>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'nowrap' }}>
            <a
              href={`${baseUrl}/openapi.json`}
              target='_blank'
              rel='noopener noreferrer'
              className='button'
            >
              <i className='icarus-terminal-download' />
              <span>OpenAPI 3.1 JSON</span>
            </a>
            <a
              href={`${baseUrl}/openapi.yaml`}
              target='_blank'
              rel='noopener noreferrer'
              className='button'
            >
              <i className='icarus-terminal-download' />
              <span>OpenAPI 3.1 YAML</span>
            </a>
            <button
              onClick={loadEndpoints}
              disabled={loading}
              className='button'
            >
              <i className='icarus-terminal-refresh' />
              <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Base URL & Summary HUD Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            margin: '1.25rem 0',
            padding: '1rem 1.25rem',
            border: '1px solid var(--color-primary-3)',
            borderLeft: '3px solid var(--color-primary-5)',
            background: 'rgba(255, 113, 0, 0.05)'
          }}
        >
          <div>
            <div
              className='muted text-uppercase'
              style={{ fontSize: '0.75rem', letterSpacing: '0.08em' }}
            >
              Base URL
            </div>
            <code
              style={{
                color: 'var(--color-info, #0dd3ff)',
                fontSize: '0.95rem',
                fontWeight: 'bold'
              }}
            >
              {baseUrl}
            </code>
          </div>
          <div>
            <div
              className='muted text-uppercase'
              style={{ fontSize: '0.75rem', letterSpacing: '0.08em' }}
            >
              API Version
            </div>
            <strong style={{ color: 'var(--color-primary-5)' }}>
              v{endpoints?.version || '1.2.0'}
            </strong>
          </div>
          <div>
            <div
              className='muted text-uppercase'
              style={{ fontSize: '0.75rem', letterSpacing: '0.08em' }}
            >
              Available Endpoints
            </div>
            <strong>{endpoints?.totalEndpoints ?? '—'}</strong>
          </div>
          <div>
            <div
              className='muted text-uppercase'
              style={{ fontSize: '0.75rem', letterSpacing: '0.08em' }}
            >
              Format & Rate Limit
            </div>
            <span>JSON • 180 req/min</span>
          </div>
        </div>

        {/* Filter & Search Bar */}
        {categories.length > 0 && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}
          >
            <input
              type='text'
              placeholder='Filter endpoints by path or description...'
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                flex: '1 1 260px',
                padding: '0.5rem 0.75rem',
                background: 'rgba(0, 0, 0, 0.45)',
                border: '1px solid var(--color-primary-3)',
                color: 'var(--color-text-light)'
              }}
            />
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.35rem',
                alignItems: 'center'
              }}
            >
              <button
                onClick={() => setSelectedCategory('all')}
                className={`button ${selectedCategory === 'all' ? 'button--active' : ''}`}
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.82rem' }}
              >
                All ({endpoints?.totalEndpoints || 0})
              </button>
              {categories.map(([cat, list]) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`button ${selectedCategory === cat ? 'button--active' : ''}`}
                  style={{
                    padding: '0.35rem 0.85rem',
                    fontSize: '0.82rem',
                    textTransform: 'uppercase'
                  }}
                >
                  {cat} ({list.length})
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className='loading-bar' style={{ margin: '2rem 0' }} />
        )}

        {!loading && endpoints?.error && (
          <div
            style={{
              padding: '1.25rem',
              border: '1px solid var(--color-negative, #ff3333)',
              background: 'rgba(255, 51, 51, 0.08)',
              color: 'var(--color-negative, #ff3333)'
            }}
          >
            <i
              className='icarus-terminal-warning'
              style={{ marginRight: '0.5rem' }}
            />
            {endpoints.error}
          </div>
        )}

        {!loading &&
          filteredCategories.map(([category, endpointList]) => (
            <div key={category} style={{ marginBottom: '2rem' }}>
              <div className='heading--with-underline'>
                <h2 className='text-uppercase' style={{ fontSize: '1.1rem' }}>
                  {category}
                </h2>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  marginTop: '0.75rem'
                }}
              >
                {endpointList.map(endpoint => {
                  const isOpen = activePath === endpoint.path
                  const params = extractParams(endpoint.path)
                  const resolvedPath = buildResolvedPath(
                    endpoint.path,
                    paramValues
                  )

                  return (
                    <div
                      key={`${endpoint.method}:${endpoint.path}`}
                      style={{
                        border: isOpen
                          ? '1px solid var(--color-primary-5)'
                          : '1px solid var(--color-primary-2)',
                        background: isOpen
                          ? 'rgba(255, 113, 0, 0.07)'
                          : 'rgba(0, 0, 0, 0.35)'
                      }}
                    >
                      <div
                        onClick={() => toggleTryPanel(endpoint)}
                        style={{
                          padding: '0.75rem 1rem',
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        <span
                          style={{
                            ...getMethodStyle(endpoint.method),
                            padding: '0.2rem 0.55rem',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            letterSpacing: '0.06em',
                            minWidth: '52px',
                            textAlign: 'center'
                          }}
                        >
                          {endpoint.method}
                        </span>
                        <code
                          style={{
                            fontFamily: 'monospace',
                            color: 'var(--color-primary-5)',
                            fontSize: '0.95rem',
                            wordBreak: 'break-all'
                          }}
                        >
                          {endpoint.path}
                        </code>
                        <span
                          className='muted'
                          style={{ flex: '1 1 220px', fontSize: '0.88rem' }}
                        >
                          {endpoint.description}
                        </span>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--color-info, #0dd3ff)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em'
                          }}
                        >
                          {isOpen ? 'Close ▲' : 'Try It ▼'}
                        </span>
                      </div>

                      {isOpen && (
                        <div
                          style={{
                            borderTop: '1px dashed var(--color-primary-3)',
                            padding: '1rem',
                            background: 'rgba(0, 0, 0, 0.45)'
                          }}
                        >
                          {params.length > 0 && (
                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns:
                                  'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: '0.75rem',
                                marginBottom: '0.85rem'
                              }}
                            >
                              {params.map(param => (
                                <div key={param}>
                                  <label
                                    className='muted text-uppercase'
                                    style={{
                                      display: 'block',
                                      fontSize: '0.72rem',
                                      marginBottom: '0.25rem'
                                    }}
                                  >
                                    {param}
                                  </label>
                                  <input
                                    type='text'
                                    value={paramValues[param] || ''}
                                    onChange={e =>
                                      setParamValues(prev => ({
                                        ...prev,
                                        [param]: e.target.value
                                      }))
                                    }
                                    style={{
                                      width: '100%',
                                      padding: '0.4rem 0.6rem',
                                      background: 'rgba(0, 0, 0, 0.6)',
                                      border:
                                        '1px solid var(--color-primary-3)',
                                      color: 'var(--color-text-light)'
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                          )}

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '0.75rem',
                              marginBottom: '0.75rem'
                            }}
                          >
                            <button
                              onClick={() => executeEndpoint(endpoint)}
                              disabled={tryLoading}
                              className='button'
                              style={{ padding: '0.4rem 1rem' }}
                            >
                              {tryLoading ? 'Sending...' : 'Send Request'}
                            </button>
                            <code
                              className='muted'
                              style={{
                                fontSize: '0.82rem',
                                wordBreak: 'break-all'
                              }}
                            >
                              curl -s &quot;{baseUrl}
                              {resolvedPath}&quot;
                            </code>
                          </div>

                          {tryResult && (
                            <div style={{ marginTop: '0.75rem' }}>
                              <div
                                style={{
                                  display: 'flex',
                                  gap: '1rem',
                                  alignItems: 'center',
                                  marginBottom: '0.4rem',
                                  fontSize: '0.82rem'
                                }}
                              >
                                <span
                                  style={{
                                    color: tryResult.ok
                                      ? 'var(--color-positive, #89ff52)'
                                      : 'var(--color-negative, #ff3333)',
                                    fontWeight: 'bold'
                                  }}
                                >
                                  HTTP {tryResult.status}
                                </span>
                                <span className='muted'>
                                  {tryResult.durationMs}ms
                                </span>
                              </div>
                              <pre
                                style={{
                                  maxHeight: '320px',
                                  overflow: 'auto',
                                  padding: '0.75rem',
                                  margin: 0,
                                  background: 'rgba(0, 0, 0, 0.7)',
                                  border: '1px solid var(--color-primary-2)',
                                  fontSize: '0.8rem',
                                  color: 'var(--color-text-light)',
                                  whiteSpace: 'pre-wrap',
                                  wordBreak: 'break-word'
                                }}
                              >
                                {tryResult.body}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
      </div>
    </Layout>
  )
}
