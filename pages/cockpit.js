import { useEffect, useContext } from 'react'
import Head from 'next/head'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'

const FEATURES = [
  {
    title: 'Pure-Rust Tauri v2 Desktop App (~5.3 MB)',
    text: 'Native Windows WebView2 shell with embedded Axum HTTP/WebSocket server, instant startup, system tray controls, and persistent window position.'
  },
  {
    title: 'Live EDData HUD Tab',
    text: '1-click Cargo Auto-Sell from your active ship hold, A↔B Trade Loops, Mining Hotspots + Best Sell, Trailblazers Colonisation Supply, and all 17 Nearest Services.'
  },
  {
    title: 'Second-Screen & Tablet Mode (QR Code)',
    text: 'Scan the built-in QR code in Settings from any iPad, tablet, phone, or second monitor on your LAN to mirror the live cockpit HUD.'
  },
  {
    title: 'Flight Session & Exploration Telemetry',
    text: 'Tracks jumps, light-years travelled, scanned bodies, high-value worlds (ELW/WW/AW/Terraformable), Exobiology scans, trade profit, and bounties.'
  },
  {
    title: 'Opt-in EDDN Live Uploader',
    text: 'Optionally submit sanitized FSDJump, Location, Docked, and SAASignalsFound events directly to EDDN without needing a separate background tool.'
  },
  {
    title: 'Offline Galactic Codex Regions & Voice Alerts',
    text: 'Instant offline Galactic Codex Region lookup plus native Windows SAPI voice announcements.'
  }
]

function CockpitPage() {
  const [, setNavigationPath] = useContext(NavigationContext)

  useEffect(() => {
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      { name: 'EDData Cockpit', path: '/cockpit', icon: 'icarus-terminal-ship' }
    ])
  }, [])

  return (
    <Layout
      title='EDData Cockpit - Pure-Rust Elite Dangerous Companion App'
      description='Download EDData Cockpit: Pure-Rust Tauri v2 Windows companion app and second-screen HUD for Elite Dangerous'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/cockpit' />
      </Head>
      <div
        className='fx__fade-in scrollable'
        style={{ padding: '1rem 1.5rem 3rem 1.5rem', maxWidth: '1100px' }}
      >
        <div className='heading--with-underline'>
          <h1 className='heading--with-icon'>
            <i className='icon icarus-terminal-ship' />
            EDData Cockpit (Windows Desktop &amp; Second-Screen HUD)
          </h1>
        </div>

        <p style={{ fontSize: '1.1rem', lineHeight: 1.6 }}>
          <strong>EDData Cockpit</strong> is my lightweight, open-source
          Pure-Rust companion app for <strong>Elite Dangerous</strong>. It
          watches your local game journals in real time and combines the classic
          tactical HUD with live <strong>api.eddata.app</strong> trade, mining,
          colonisation, and station telemetry.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            margin: '1.25rem 0 2rem 0'
          }}
        >
          <a
            href='https://github.com/EDDataAPI/eddata-cockpit/releases/latest'
            target='_blank'
            rel='noreferrer'
            className='button button--large'
            style={{ padding: '0.6rem 1.25rem' }}
          >
            Download Latest Release (Windows x64)
          </a>
          <a
            href='https://github.com/EDDataAPI/eddata-cockpit'
            target='_blank'
            rel='noreferrer'
            className='button'
            style={{ padding: '0.6rem 1.25rem' }}
          >
            View Source on GitHub
          </a>
        </div>

        <div className='heading--with-underline'>
          <h2 className='text-uppercase'>Key Features</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1rem',
            marginTop: '1rem'
          }}
        >
          {FEATURES.map(f => (
            <div
              key={f.title}
              style={{
                padding: '1rem',
                border: '1px solid var(--color-primary-dark)',
                background: 'rgba(255, 113, 0, 0.04)'
              }}
            >
              <h3 className='text-primary' style={{ marginTop: 0 }}>
                {f.title}
              </h3>
              <p style={{ marginBottom: 0 }}>{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default CockpitPage
