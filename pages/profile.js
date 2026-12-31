import { useEffect, useContext, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import toast from 'react-hot-toast'
import Layout from 'components/layout'
import CopyOnClick from 'components/copy-on-click'
import ThemeSettings from 'components/theme-settings'
import { NavigationContext } from 'lib/context'
import { SIGN_IN_URL, SIGN_OUT_URL, AUTH_BASE_URL } from 'lib/consts'
import { getCsrfToken } from 'lib/auth'
import { getCmdrInfo } from 'lib/cmdr'
import { deleteCache, loadCache, saveCache } from 'lib/cache'
import { formatShipName } from 'lib/shipyard-catalog'
import {
  DEFAULT_PREFERENCES,
  THEME_PRESETS,
  applyThemeToDocument,
  fetchAccountPreferences,
  loadLocalPreferences,
  saveAccountPreferences,
  saveLocalPreferences
} from 'lib/preferences'

function ProfilePage() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [signedIn, setSignedIn] = useState(false)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [cmdrProfile, setCmdrProfile] = useState(null)
  const [fleetCarrier, setFleetCarrier] = useState(null)
  const [csrfToken, setCsrfToken] = useState(null)
  const [prefs, setPrefs] = useState(DEFAULT_PREFERENCES)
  const [saving, setSaving] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState(null)
  const [showAdvancedColors, setShowAdvancedColors] = useState(false)

  useEffect(() => {
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      {
        name: 'Profile & Settings',
        path: '/profile',
        icon: 'icarus-terminal-engineer'
      }
    ])
  }, [setNavigationPath])

  useEffect(() => {
    setPrefs(loadLocalPreferences())
    const cachedProfile = loadCache('cmdrProfile')
    const cachedCarrier = loadCache('cmdrFleetCarrier')
    if (cachedProfile?.commander?.id) {
      setCmdrProfile(cachedProfile)
      setSignedIn(true)
    }
    if (cachedCarrier) {
      setFleetCarrier(cachedCarrier)
    }

    ;(async () => {
      try {
        const [profile, csrf, remotePrefs] = await Promise.all([
          getCmdrInfo('profile'),
          getCsrfToken(),
          fetchAccountPreferences()
        ])
        setCsrfToken(csrf)

        if (profile?.commander?.id) {
          setSignedIn(true)
          setCmdrProfile(profile)
          saveCache('cmdrProfile', profile)
          const carrier = await getCmdrInfo('fleetcarrier')
          if (carrier) {
            setFleetCarrier(carrier)
            saveCache('cmdrFleetCarrier', carrier)
          }
        } else {
          setSignedIn(false)
          setCmdrProfile(null)
        }

        if (remotePrefs?.preferences) {
          setPrefs(remotePrefs.preferences)
          setLastSyncedAt(remotePrefs.updatedAt || null)
        }
      } finally {
        setLoadingProfile(false)
      }
    })()
  }, [])

  const applyThemePreset = preset => {
    const next = {
      ...prefs,
      theme: {
        preset: preset.id,
        hue: preset.hue,
        saturation: preset.saturation,
        contrast: preset.contrast,
        highlightHueShift: preset.highlightHueShift
      }
    }
    setPrefs(next)
    applyThemeToDocument(next.theme)
    saveLocalPreferences(next)
  }

  const resetTheme = () => {
    applyThemePreset(THEME_PRESETS[0])
    toast.success('HUD theme reset to Classic Amber')
  }

  const handleSavePreferences = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      // Pick up any custom color changes made in ThemeSettings
      let nextPrefs = { ...prefs }
      if (showAdvancedColors && typeof window !== 'undefined') {
        try {
          const rawTheme = window.localStorage.getItem('theme-settings')
          if (rawTheme) {
            const parsed = JSON.parse(rawTheme)
            nextPrefs = {
              ...nextPrefs,
              theme: {
                preset: 'custom',
                hue: Number(parsed.hue ?? nextPrefs.theme.hue),
                saturation: Number(
                  parsed.saturation ?? nextPrefs.theme.saturation
                ),
                contrast: Number(parsed.contrast ?? nextPrefs.theme.contrast),
                highlightHueShift: Number(
                  parsed.highlightHueShift ?? nextPrefs.theme.highlightHueShift
                )
              }
            }
          }
        } catch {
          // ignore
        }
      }

      if (signedIn) {
        const result = await saveAccountPreferences(nextPrefs)
        setPrefs(result.preferences || nextPrefs)
        setLastSyncedAt(result.updatedAt || new Date().toISOString())
        toast.success('Settings saved to your Commander account')
      } else {
        saveLocalPreferences(nextPrefs)
        applyThemeToDocument(nextPrefs.theme)
        setPrefs(nextPrefs)
        toast.success('Settings saved locally in this browser')
      }
    } catch {
      toast.error('Failed to sync settings to server — saved locally')
      saveLocalPreferences(prefs)
    } finally {
      setSaving(false)
    }
  }

  const handleRefreshFrontier = async () => {
    try {
      await fetch(`${AUTH_BASE_URL}/auth/cmdr/delete`, {
        method: 'POST',
        credentials: 'include'
      })
      deleteCache('cmdrProfile')
      deleteCache('cmdrFleetCarrier')
      deleteCache('cmdrNearestServices')
      const freshProfile = await getCmdrInfo('profile')
      if (freshProfile?.commander?.id) {
        setCmdrProfile(freshProfile)
        saveCache('cmdrProfile', freshProfile)
        toast.success('Commander profile refreshed from Frontier')
      }
    } catch {
      toast.error('Failed to refresh Frontier data')
    }
  }

  const currentSystem = cmdrProfile?.lastSystem?.name || ''
  const currentShipRaw = cmdrProfile?.ship?.name || ''
  const currentShipDisplay = currentShipRaw
    ? formatShipName(currentShipRaw)
    : '—'
  const currentShipCustomName = cmdrProfile?.ship?.shipName || ''

  return (
    <Layout
      title='Commander Profile & Settings - EDData'
      description='Manage your Frontier Commander profile, synced search defaults, and HUD appearance on EDData.'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/profile' />
      </Head>

      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-engineer' />
              Commander Profile &amp; Settings
            </h1>
          </div>
          <p className='ed-page__subtitle'>
            {signedIn && cmdrProfile?.commander?.name
              ? `Signed in as CMDR ${cmdrProfile.commander.name}. Your preferences sync automatically with your account.`
              : 'Sign in with Frontier Developments to sync your Commander telemetry and settings across devices.'}
          </p>
        </div>

        {!loadingProfile && !signedIn && (
          <div className='ed-panel'>
            <div className='ed-panel__header'>
              <h2 className='ed-panel__title'>Frontier Account Sign-In</h2>
              <span className='ed-badge ed-badge--muted'>Not Signed In</span>
            </div>
            <p className='ed-card__body' style={{ marginBottom: '1rem' }}>
              Connect your Elite Dangerous Frontier account via OAuth2 to view
              your live Commander status, active ship, Fleet Carrier, and store
              all EDData settings securely in your profile.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <a href={SIGN_IN_URL} className='button'>
                Sign In with Frontier
              </a>
              <Link href='/about' className='button'>
                Learn About EDData
              </Link>
            </div>
          </div>
        )}

        {signedIn && cmdrProfile?.commander && (
          <div className='ed-kpi-grid'>
            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>Commander</span>
              <span className='ed-kpi-card__value'>
                CMDR {cmdrProfile.commander.name}
              </span>
              <span className='ed-kpi-card__sub'>
                {fleetCarrier?.name?.callsign
                  ? `Carrier: ${fleetCarrier.name.callsign}`
                  : 'Frontier OAuth Active'}
              </span>
            </div>

            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>Credit Balance</span>
              <span
                className='ed-kpi-card__value'
                style={{ color: 'var(--color-positive)' }}
              >
                {Number(cmdrProfile.commander.credits || 0).toLocaleString()} CR
              </span>
              <span className='ed-kpi-card__sub'>Live Frontier CAPI</span>
            </div>

            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>Current System</span>
              <span className='ed-kpi-card__value'>
                {currentSystem ? (
                  <span className='ed-copy-link'>
                    <Link href={`/system/${encodeURIComponent(currentSystem)}`}>
                      {currentSystem}
                    </Link>
                    <CopyOnClick>{currentSystem}</CopyOnClick>
                  </span>
                ) : (
                  '—'
                )}
              </span>
              <span className='ed-kpi-card__sub'>
                {cmdrProfile?.lastStarport?.name || 'In space'}
              </span>
            </div>

            <div className='ed-kpi-card'>
              <span className='ed-kpi-card__label'>Active Ship</span>
              <span className='ed-kpi-card__value'>{currentShipDisplay}</span>
              <span className='ed-kpi-card__sub'>
                {currentShipCustomName || 'Frontier Hangar'}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSavePreferences}>
          <div className='ed-settings-grid'>
            <div className='ed-panel' style={{ marginBottom: 0 }}>
              <div className='ed-panel__header'>
                <h2 className='ed-panel__title'>
                  Navigation &amp; Search Defaults
                </h2>
                {signedIn && (
                  <span className='ed-badge ed-badge--pristine'>
                    Account Sync
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem'
                }}
              >
                <div className='ed-field'>
                  <label htmlFor='pref-system' className='ed-field__label'>
                    Default Reference System
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      id='pref-system'
                      type='text'
                      value={prefs.defaultSystem}
                      onChange={e =>
                        setPrefs(p => ({ ...p, defaultSystem: e.target.value }))
                      }
                      placeholder='e.g. Sol'
                    />
                    {currentSystem && (
                      <button
                        type='button'
                        className='button'
                        style={{ margin: 0, flexShrink: 0 }}
                        onClick={() =>
                          setPrefs(p => ({
                            ...p,
                            defaultSystem: currentSystem
                          }))
                        }
                      >
                        Use Current
                      </button>
                    )}
                  </div>
                </div>

                <div className='ed-field'>
                  <label htmlFor='pref-pad' className='ed-field__label'>
                    Preferred Landing Pad Size
                  </label>
                  <select
                    id='pref-pad'
                    value={prefs.preferredPadSize}
                    onChange={e =>
                      setPrefs(p => ({
                        ...p,
                        preferredPadSize: Number(e.target.value)
                      }))
                    }
                  >
                    <option value={3}>Large (L) — All Starports</option>
                    <option value={2}>
                      Medium (M+) — Outposts &amp; Ports
                    </option>
                    <option value={1}>Small (S+) — Any Pad</option>
                  </select>
                </div>

                <label className='ed-toggle-row'>
                  <span className='ed-toggle-row__info'>
                    <span className='ed-toggle-row__title'>
                      Include Fleet Carriers in Trade Results
                    </span>
                    <span className='ed-toggle-row__desc'>
                      Show player-owned Fleet Carriers by default in market
                      searches
                    </span>
                  </span>
                  <input
                    type='checkbox'
                    checked={Boolean(prefs.includeFleetCarriers)}
                    onChange={e =>
                      setPrefs(p => ({
                        ...p,
                        includeFleetCarriers: e.target.checked
                      }))
                    }
                  />
                </label>

                <label className='ed-toggle-row'>
                  <span className='ed-toggle-row__info'>
                    <span className='ed-toggle-row__title'>
                      HUD Sound Effects
                    </span>
                    <span className='ed-toggle-row__desc'>
                      Subtle terminal audio feedback when navigating views
                    </span>
                  </span>
                  <input
                    type='checkbox'
                    checked={Boolean(prefs.soundEffects)}
                    onChange={e =>
                      setPrefs(p => ({ ...p, soundEffects: e.target.checked }))
                    }
                  />
                </label>
              </div>
            </div>

            <div className='ed-panel' style={{ marginBottom: 0 }}>
              <div className='ed-panel__header'>
                <h2 className='ed-panel__title'>HUD Appearance &amp; Theme</h2>
                <button type='button' className='ed-pill' onClick={resetTheme}>
                  Reset Default
                </button>
              </div>

              <p
                className='ed-card__body'
                style={{ marginBottom: '0.85rem', fontSize: '0.85rem' }}
              >
                Choose a curated Elite Dangerous HUD preset, or expand custom
                fine-tuning below.
              </p>

              <div className='ed-theme-grid'>
                {THEME_PRESETS.map(preset => {
                  const isActive = prefs.theme?.preset === preset.id
                  return (
                    <button
                      key={preset.id}
                      type='button'
                      className={`ed-theme-card ${isActive ? 'ed-theme-card--active' : ''}`}
                      onClick={() => applyThemePreset(preset)}
                    >
                      <span
                        className='ed-theme-card__swatch'
                        style={{ background: preset.swatch }}
                      />
                      <span className='ed-theme-card__name'>{preset.name}</span>
                    </button>
                  )
                })}
              </div>

              <div style={{ marginTop: '0.75rem' }}>
                <button
                  type='button'
                  className='ed-pill'
                  onClick={() => setShowAdvancedColors(v => !v)}
                >
                  {showAdvancedColors
                    ? 'Hide Custom Color Picker ▲'
                    : 'Custom Color Fine-Tuning ▼'}
                </button>
              </div>

              {showAdvancedColors && (
                <div
                  style={{
                    marginTop: '0.85rem',
                    paddingTop: '0.85rem',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)'
                  }}
                >
                  <ThemeSettings />
                </div>
              )}
            </div>
          </div>

          <div
            className='ed-panel'
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem'
            }}
          >
            <span className='ed-section-meta'>
              {signedIn
                ? lastSyncedAt
                  ? `Last synced to your account: ${new Date(lastSyncedAt).toLocaleString()}`
                  : 'Changes will be saved to your Frontier Commander account.'
                : 'Not signed in — settings are stored locally in this browser.'}
            </span>
            <button type='submit' className='button' disabled={saving}>
              {saving
                ? 'Saving…'
                : signedIn
                  ? 'Save Settings to Account'
                  : 'Save Settings Locally'}
            </button>
          </div>
        </form>

        {signedIn && (
          <div className='ed-panel'>
            <div className='ed-panel__header'>
              <h2 className='ed-panel__title'>Session &amp; Frontier Cache</h2>
            </div>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
                alignItems: 'center'
              }}
            >
              <button
                type='button'
                className='button'
                onClick={handleRefreshFrontier}
              >
                Refresh Frontier Data
              </button>
              {csrfToken && (
                <form action={SIGN_OUT_URL} method='POST' style={{ margin: 0 }}>
                  <input type='hidden' name='csrfToken' value={csrfToken} />
                  <button
                    type='submit'
                    className='button'
                    onClick={() => {
                      deleteCache('cmdrProfile')
                      deleteCache('cmdrFleetCarrier')
                      deleteCache('cmdrNearestServices')
                    }}
                  >
                    Sign Out
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default ProfilePage
