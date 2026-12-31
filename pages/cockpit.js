import { useEffect, useContext } from 'react'
import Head from 'next/head'
import Link from 'next/link'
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
  }, [setNavigationPath])

  return (
    <Layout
      title='EDData Cockpit - Pure-Rust Elite Dangerous Companion App'
      description='Download EDData Cockpit: Pure-Rust Tauri v2 Windows companion app and second-screen HUD for Elite Dangerous'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/cockpit' />
      </Head>
      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-ship' />
              EDData Cockpit
            </h1>
          </div>
          <p className='ed-page__subtitle'>
            Lightweight Pure-Rust Windows companion app &amp; second-screen HUD
            with live Elite Dangerous journal monitoring.
          </p>
        </div>

        <div className='ed-panel'>
          <p className='ed-card__body' style={{ marginBottom: '1rem' }}>
            <strong>EDData Cockpit</strong> watches your local Elite Dangerous
            journals in real time and combines the classic tactical HUD with
            live <strong>api.eddata.app</strong> trade, mining, colonisation,
            and station telemetry.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <a
              href='https://github.com/EDDataAPI/eddata-cockpit/releases/latest'
              target='_blank'
              rel='noreferrer'
              className='button'
            >
              Download Latest Release (Windows x64)
            </a>
            <a
              href='https://github.com/EDDataAPI/eddata-cockpit'
              target='_blank'
              rel='noreferrer'
              className='button'
            >
              View Source on GitHub
            </a>
            <Link href='/about' className='button'>
              Back to About
            </Link>
          </div>
        </div>

        <div className='ed-section-header'>
          <h2 className='ed-section-title'>Key Features</h2>
        </div>

        <div className='ed-card-grid'>
          {FEATURES.map(f => (
            <div key={f.title} className='ed-card'>
              <div>
                <h3 className='ed-card__title'>{f.title}</h3>
                <p className='ed-card__body' style={{ marginTop: '0.5rem' }}>
                  {f.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default CockpitPage
