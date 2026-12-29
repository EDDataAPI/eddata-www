import { useEffect, useState } from 'react'
import Link from 'next/link'
import { API_BASE_URL } from 'lib/consts'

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
    <div style={{ padding: '1rem 1.5rem', width: '100%' }}>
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
        <table className='table--animated' style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Ring</th>
              <th>Type</th>
              <th>Reserve</th>
              <th style={{ textAlign: 'right' }}>Arrival</th>
              <th>Mining Hotspots</th>
            </tr>
          </thead>
          <tbody>
            {rings.map(r => (
              <tr key={r.ringName}>
                <td>{r.ringName}</td>
                <td>{r.ringClass || '—'}</td>
                <td>{r.reserveLevel || '—'}</td>
                <td style={{ textAlign: 'right' }}>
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
                            padding: '0.15rem 0.45rem',
                            border: '1px solid var(--color-primary)',
                            fontSize: '0.85rem'
                          }}
                        >
                          {h.commodity} ×{h.hotspotCount}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <span className='text-muted'>No hotspots scanned</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default SystemRings
