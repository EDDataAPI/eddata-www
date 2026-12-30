import { useEffect, useState } from 'react'
import Link from 'next/link'
import { API_BASE_URL } from 'lib/consts'
import commodities from 'lib/commodities/commodities'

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

function formatMineralName(slug) {
  if (!slug) {
    return ''
  }
  const key = String(slug).toLowerCase()
  if (key === 'lowtemperaturediamond') {
    return 'Low Temperature Diamonds'
  }
  if (key === 'opal') {
    return 'Void Opals'
  }
  return commodities?.[key]?.name || slug.replace(/\b\w/g, c => c.toUpperCase())
}

function SystemRings({ system }) {
  const [rings, setRings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!system?.systemName) {
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/v2/system/name/${encodeURIComponent(system.systemName)}/rings`
        )
        if (!cancelled) {
          setRings(res.ok ? await res.json() : [])
        }
      } catch {
        if (!cancelled) {
          setRings([])
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [system?.systemName])

  return (
    <div
      style={{
        padding: '1rem 1.5rem',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      <div className='heading--with-underline'>
        <h2 className='heading--with-icon'>
          <i className='icon icarus-terminal-planet-ringed' />
          Planetary Rings &amp; Mining Hotspots — {system?.systemName}
        </h2>
      </div>

      {loading && (
        <div className='loading-bar' style={{ margin: '1.5rem 0' }} />
      )}

      {!loading && (!rings || rings.length === 0) && (
        <p className='text-muted'>
          No planetary rings recorded for this system yet.
        </p>
      )}

      {!loading && rings && rings.length > 0 && (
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
                    <th style={{ textAlign: 'left' }}>Type</th>
                    <th style={{ textAlign: 'left' }}>Reserve</th>
                    <th style={{ textAlign: 'right', paddingRight: '1.25rem' }}>
                      Arrival
                    </th>
                    <th style={{ textAlign: 'left' }}>Mining Hotspots</th>
                  </tr>
                </thead>
                <tbody className='rc-table-tbody'>
                  {rings.map(r => (
                    <tr key={r.ringName}>
                      <td>{r.ringName}</td>
                      <td>{formatRingClass(r.ringClass)}</td>
                      <td>{r.reserveLevel || '—'}</td>
                      <td
                        style={{ textAlign: 'right', paddingRight: '1.25rem' }}
                      >
                        {Number.isFinite(r.distanceToArrival)
                          ? `${Math.round(r.distanceToArrival).toLocaleString()} Ls`
                          : '—'}
                      </td>
                      <td>
                        {r.hotspots && r.hotspots.length > 0 ? (
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: '0.4rem'
                            }}
                          >
                            {r.hotspots.map(h => (
                              <Link
                                key={h.commodity}
                                href={`/mining?commodity=${encodeURIComponent(h.commodity)}&system=${encodeURIComponent(system.systemName)}`}
                                style={{
                                  padding: '0.15rem 0.5rem',
                                  border: '1px solid var(--color-primary)',
                                  fontSize: '0.85rem'
                                }}
                              >
                                {formatMineralName(h.commodity)} ×
                                {h.hotspotCount}
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <span className='text-muted'>
                            No hotspots scanned
                          </span>
                        )}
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
  )
}

export default SystemRings
