import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getCsrfToken } from 'lib/auth'
import { getCmdrInfo } from 'lib/cmdr'
import hexToAscii from 'lib/utils/hex-to-ascii'
import StationIcon from 'components/station-icon'
import CopyOnClick from 'components/copy-on-click'
import { formatShipName } from 'lib/shipyard-catalog'
import { API_BASE_URL, SIGN_IN_URL, SIGN_OUT_URL } from 'lib/consts'
import { loadCache, saveCache, deleteCache } from 'lib/cache'

const SERVICE_STATION_TYPES = [
  'Coriolis',
  'Ocellus',
  'Orbis',
  'AsteroidBase',
  'Outpost',
  'MegaShip',
  'StrongholdCarrier',
  'CraterPort',
  'CraterOutpost'
]

function pickBestStation(list) {
  if (!Array.isArray(list) || list.length === 0) {
    return null
  }
  const standard = list.filter(s =>
    SERVICE_STATION_TYPES.includes(s.stationType)
  )
  const inSystem = standard.find(s => s.distance === 0)
  if (inSystem) {
    return { station: inSystem, inSystem: true }
  }
  const nearby = standard.find(s => s.distance > 0)
  if (nearby) {
    return { station: nearby, inSystem: false }
  }
  const carrier = list.find(s => s.stationType === 'FleetCarrier')
  if (carrier) {
    return { station: carrier, inSystem: carrier.distance === 0 }
  }
  return null
}

function Cmdr() {
  const [signedIn, setSignedIn] = useState()
  const [maintanceMode, setMaintanceMode] = useState()
  const [csrfToken, setCsrfToken] = useState()
  const [cmdrProfile, setCmdrProfile] = useState(loadCache('cmdrProfile'))
  const [cmdrFleetCarrier, setCmdrFleetCarrier] = useState(
    loadCache('cmdrFleetCarrier')
  )
  const [nearestServices, setNearestServices] = useState(
    loadCache('cmdrNearestServices')
  )

  const updateNearestServices = async _cmdrProfile => {
    const [
      blackMarket,
      interstellarFactors,
      materialTrader,
      shipyard,
      technologyBroker,
      universalCartographics
    ] = await Promise.all([
      getNearestService(_cmdrProfile.lastSystem.name, 'black-market'),
      getNearestService(_cmdrProfile.lastSystem.name, 'interstellar-factors'),
      getNearestService(_cmdrProfile.lastSystem.name, 'material-trader'),
      getNearestService(_cmdrProfile.lastSystem.name, 'shipyard'),
      getNearestService(_cmdrProfile.lastSystem.name, 'technology-broker'),
      getNearestService(_cmdrProfile.lastSystem.name, 'universal-cartographics')
    ])
    const _nearestServices = {
      'Black Market': blackMarket,
      'Interstellar Factors': interstellarFactors,
      'Material Trader': materialTrader,
      Shipyard: shipyard,
      'Technology Broker': technologyBroker,
      'Universal Cartographics': universalCartographics
    }
    setNearestServices(_nearestServices)
    saveCache('cmdrNearestServices', _nearestServices)
  }

  const updateFleetCarrier = async () => {
    const _fleetCarrier = await getCmdrInfo('fleetcarrier')
    setCmdrFleetCarrier(_fleetCarrier)
    saveCache('cmdrFleetCarrier', _fleetCarrier)
  }

  function clearCmdrCache() {
    deleteCache('cmdrProfile')
    deleteCache('cmdrFleetCarrier')
    deleteCache('cmdrNearestServices')
  }

  const updateCmdrProfile = async () => {
    const _cmdrProfile = await getCmdrInfo('profile')
    const _signedIn = !!_cmdrProfile?.commander?.id
    setSignedIn(_signedIn)
    if (_signedIn) {
      setMaintanceMode(false)
      setCmdrProfile(_cmdrProfile)
      saveCache('cmdrProfile', _cmdrProfile)
      updateFleetCarrier()
      updateNearestServices(_cmdrProfile)
    } else {
      const _maintanceMode = _cmdrProfile?.status === 418
      setMaintanceMode(_maintanceMode)
      clearCmdrCache()
    }
  }

  useEffect(() => {
    if (cmdrProfile !== undefined) {
      setSignedIn(true)
    }
    ;(async () => {
      await updateCmdrProfile()
      setCsrfToken(await getCsrfToken())
    })()
  }, [])

  const currentSystem = cmdrProfile?.lastSystem?.name || ''
  const activeShip = cmdrProfile?.ship?.name
    ? formatShipName(cmdrProfile.ship.name)
    : ''

  return (
    <div
      className={`home__cmdr scrollable ${signedIn === true ? 'home__cmdr--signed-in' : 'home__cmdr--not-signed-in'}`}
    >
      <div className='fx__fade-in'>
        {signedIn === true && cmdrProfile?.commander && (
          <>
            <div className='ed-panel' style={{ padding: '0.9rem 1rem' }}>
              <div
                className='ed-panel__header'
                style={{ marginBottom: '0.65rem', paddingBottom: '0.5rem' }}
              >
                <span className='ed-panel__title'>
                  CMDR {cmdrProfile.commander.name}
                </span>
                <Link
                  href='/profile'
                  className='ed-pill'
                  style={{ borderBottom: 'none', textDecoration: 'none' }}
                >
                  Profile →
                </Link>
              </div>

              <div className='ed-cmdr-stats'>
                <div className='ed-cmdr-row'>
                  <span className='ed-cmdr-row__label'>Credits</span>
                  <span
                    className='ed-cmdr-row__value'
                    style={{ color: 'var(--color-positive)' }}
                  >
                    {Number(
                      cmdrProfile.commander.credits || 0
                    ).toLocaleString()}{' '}
                    CR
                  </span>
                </div>

                {currentSystem && (
                  <div className='ed-cmdr-row'>
                    <span className='ed-cmdr-row__label'>System</span>
                    <span className='ed-cmdr-row__value ed-copy-link'>
                      <Link
                        href={`/system/${encodeURIComponent(currentSystem)}`}
                      >
                        {currentSystem}
                      </Link>
                      <CopyOnClick copyValue={currentSystem} />
                    </span>
                  </div>
                )}

                {activeShip && (
                  <div className='ed-cmdr-row'>
                    <span className='ed-cmdr-row__label'>Ship</span>
                    <span className='ed-cmdr-row__value'>
                      {activeShip}
                      {cmdrProfile?.ship?.shipName
                        ? ` (${cmdrProfile.ship.shipName})`
                        : ''}
                    </span>
                  </div>
                )}

                {cmdrFleetCarrier?.name && (
                  <div className='ed-cmdr-row'>
                    <span className='ed-cmdr-row__label'>Carrier</span>
                    <span className='ed-cmdr-row__value'>
                      {hexToAscii(cmdrFleetCarrier.name.vanityName)}{' '}
                      <span className='muted'>
                        {cmdrFleetCarrier.name.callsign}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {nearestServices && (
              <div className='ed-panel' style={{ padding: '0.9rem 1rem' }}>
                <div
                  className='ed-panel__header'
                  style={{ marginBottom: '0.65rem', paddingBottom: '0.5rem' }}
                >
                  <span className='ed-panel__title'>Nearest Services</span>
                  <button
                    type='button'
                    className='ed-pill'
                    onClick={() => updateCmdrProfile()}
                    title='Refresh Commander data'
                  >
                    ↻
                  </button>
                </div>

                <div className='ed-service-list'>
                  {Object.entries(nearestServices).map(([service, list]) => {
                    const best = list?.error ? null : pickBestStation(list)
                    return (
                      <div key={service} className='ed-service-item'>
                        <div className='ed-service-item__top'>
                          <span className='ed-service-item__name'>
                            {service}
                          </span>
                          {best ? (
                            <span
                              className={`ed-badge ${best.inSystem ? 'ed-badge--pristine' : 'ed-badge--muted'}`}
                            >
                              {best.inSystem
                                ? `${Math.round(best.station.distanceToArrival || 0).toLocaleString()} Ls`
                                : `${best.station.distance.toLocaleString()} Ly`}
                            </span>
                          ) : (
                            <span className='ed-badge ed-badge--muted'>—</span>
                          )}
                        </div>
                        {best ? (
                          <div className='ed-service-item__station'>
                            <StationIcon station={best.station}>
                              <span>{best.station.stationName}</span>
                            </StationIcon>
                            {!best.inSystem && best.station.systemName && (
                              <span className='ed-service-item__sys'>
                                {' · '}
                                <Link
                                  href={`/system/${best.station.systemAddress || encodeURIComponent(best.station.systemName)}`}
                                >
                                  {best.station.systemName}
                                </Link>
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className='ed-service-item__empty'>
                            {list?.error || 'No nearby station'}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {csrfToken && (
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <button
                  type='button'
                  className='ed-pill'
                  onClick={async () => {
                    try {
                      const response = await fetch(SIGN_OUT_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ csrfToken })
                      })
                      clearCmdrCache()
                      if (response.redirected) {
                        window.location.href = response.url
                      } else {
                        window.location.reload()
                      }
                    } catch (error) {
                      console.error('Sign out failed:', error)
                      window.location.reload()
                    }
                  }}
                >
                  Sign Out
                </button>
              </div>
            )}
          </>
        )}

        {signedIn === false && (
          <div className='ed-panel' style={{ padding: '1.15rem 1rem' }}>
            {maintanceMode === true ? (
              <>
                <div className='ed-panel__header'>
                  <span className='ed-panel__title'>System Offline</span>
                  <span className='ed-badge ed-badge--hotspot-high'>
                    HTTP 418
                  </span>
                </div>
                <p
                  className='ed-card__body'
                  style={{ fontSize: '0.85rem', marginBottom: '0.75rem' }}
                >
                  Elite Dangerous servers are offline for scheduled weekly
                  Thursday maintenance.
                </p>
                <a
                  target='_blank'
                  href='https://forums.frontier.co.uk/forums/elite-dangerous-news/'
                  rel='noreferrer'
                  className='button'
                  style={{ width: '100%' }}
                >
                  Frontier News
                </a>
              </>
            ) : (
              <>
                <div className='ed-panel__header'>
                  <span className='ed-panel__title'>Commander Access</span>
                  <span className='ed-badge ed-badge--muted'>Guest</span>
                </div>
                <p
                  className='ed-card__body'
                  style={{ fontSize: '0.85rem', marginBottom: '0.9rem' }}
                >
                  Sign in with Frontier to view your live location, ship,
                  nearest services, and synced profile settings.
                </p>
                <button
                  type='button'
                  className='button'
                  style={{ width: '100%' }}
                  onClick={() => {
                    window.location.href = SIGN_IN_URL
                  }}
                >
                  Sign In with Frontier
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

async function getNearestService(systemName, service) {
  try {
    const url = `${API_BASE_URL}/v2/system/name/${systemName}/nearest/${service}?minLandingPadSize=3`
    const res = await fetch(url)
    if (res.ok) {
      return await res.json()
    }
    return {
      error: `Unavailable (${res.status})`,
      service
    }
  } catch {
    return { error: 'Unavailable', service }
  }
}

export default Cmdr
