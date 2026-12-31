import { useState, useEffect } from 'react'
import Link from 'next/link'
import Package from 'package.json'
import { API_BASE_URL } from 'lib/consts'

function About({ toggle }) {
  const [apiVersion, setApiVersion] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/v2/version`)
        if (!cancelled && res.ok) {
          const data = await res.json()
          if (data?.version) {
            setApiVersion(data.version)
          }
        }
      } catch (e) {
        console.error(e)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const closeModal = () => {
    if (toggle) {
      toggle(false)
    }
  }

  return (
    <div className='ed-page fx__fade-in scrollable'>
      <div className='ed-page__header'>
        <div className='heading--with-underline' style={{ marginBottom: 0 }}>
          <h1 className='heading--with-icon'>
            <i className='icon icarus-terminal-info' />
            About EDData
          </h1>
        </div>
        <p className='ed-page__subtitle'>
          Open, real-time trade, mining, shipyard, and exploration telemetry for
          Elite Dangerous.
        </p>
      </div>

      <div className='ed-kpi-grid'>
        <div className='ed-kpi-card'>
          <span className='ed-kpi-card__label'>Web Platform</span>
          <span className='ed-kpi-card__value'>v{Package.version}</span>
          <span className='ed-kpi-card__sub'>eddata.app frontend</span>
        </div>
        <div className='ed-kpi-card'>
          <span className='ed-kpi-card__label'>REST API</span>
          <span className='ed-kpi-card__value'>
            {apiVersion ? `v${apiVersion}` : 'Online'}
          </span>
          <span className='ed-kpi-card__sub'>api.eddata.app/v2</span>
        </div>
        <div className='ed-kpi-card'>
          <span className='ed-kpi-card__label'>Data Feeds</span>
          <span className='ed-kpi-card__value'>EDDN Live</span>
          <span className='ed-kpi-card__sub'>
            Enriched via EDSM &amp; Spansh
          </span>
        </div>
        <div className='ed-kpi-card'>
          <span className='ed-kpi-card__label'>License</span>
          <span className='ed-kpi-card__value'>AGPL-3.0</span>
          <span className='ed-kpi-card__sub'>100% open source</span>
        </div>
      </div>

      <div className='ed-card-grid'>
        <div className='ed-card'>
          <div>
            <h2 className='ed-card__title'>
              <i className='icon icarus-terminal-ship' />
              EDData Cockpit
            </h2>
            <p className='ed-card__body' style={{ marginTop: '0.5rem' }}>
              Lightweight Pure-Rust Windows companion app &amp; second-screen
              tablet HUD (~5 MB) with live journal monitoring, Cargo Auto-Sell,
              Colonisation Supply, and opt-in EDDN uploader.
            </p>
          </div>
          <div className='ed-card__footer'>
            <Link href='/cockpit' className='button' onClick={closeModal}>
              Open Cockpit Page
            </Link>
          </div>
        </div>

        <div className='ed-card'>
          <div>
            <h2 className='ed-card__title'>
              <i className='icon icarus-terminal-notifications' />
              EDData Discord Bot
            </h2>
            <p className='ed-card__body' style={{ marginTop: '0.5rem' }}>
              Bring live trade, mining, shipyard, colonisation, GalNet news, and
              uptime alerts straight into your squadron Discord server with 16
              slash commands and Components v2 HUD cards.
            </p>
          </div>
          <div className='ed-card__footer'>
            <Link href='/discord' className='button' onClick={closeModal}>
              View All 16 Commands
            </Link>
          </div>
        </div>

        <div className='ed-card'>
          <div>
            <h2 className='ed-card__title'>
              <i className='icon icarus-terminal-table-inspector' />
              Open API &amp; Downloads
            </h2>
            <p className='ed-card__body' style={{ marginTop: '0.5rem' }}>
              Query live commodities, trade loops, ring hotspots, shipyards, and
              star systems over REST API v2, or download SQLite database
              snapshots for offline tooling.
            </p>
          </div>
          <div className='ed-card__footer'>
            <Link href='/api-docs' className='button' onClick={closeModal}>
              API Docs
            </Link>
            <Link href='/downloads' className='button' onClick={closeModal}>
              Data &amp; Source
            </Link>
          </div>
        </div>
      </div>

      <div className='ed-panel'>
        <div className='ed-panel__header'>
          <h2 className='ed-panel__title'>Platform &amp; Community Links</h2>
        </div>
        <div className='ed-link-grid'>
          <Link href='/status' className='ed-link-tile' onClick={closeModal}>
            <span>System Status</span>
            <span className='ed-badge ed-badge--pristine'>Live</span>
          </Link>
          <a
            href='https://status.eddata.app'
            rel='noreferrer'
            target='_blank'
            className='ed-link-tile'
          >
            <span>Uptime Monitor</span>
            <span className='ed-badge ed-badge--muted'>External</span>
          </a>
          <a
            href='https://metrics.eddata.app'
            rel='noreferrer'
            target='_blank'
            className='ed-link-tile'
          >
            <span>Grafana Metrics</span>
            <span className='ed-badge ed-badge--muted'>External</span>
          </a>
          <a
            href='https://github.com/EDDataAPI'
            rel='noreferrer'
            target='_blank'
            className='ed-link-tile'
          >
            <span>GitHub (EDDataAPI)</span>
            <span className='ed-badge ed-badge--muted'>Source</span>
          </a>
          <a
            href='https://donate.goover.dev'
            rel='noreferrer'
            target='_blank'
            className='ed-link-tile'
          >
            <span>Support / Donate</span>
            <span className='ed-badge ed-badge--accent'>Sponsor</span>
          </a>
        </div>
      </div>

      <div className='ed-panel'>
        <div className='ed-panel__header'>
          <h2 className='ed-panel__title'>Data Sources &amp; Legal</h2>
        </div>
        <p className='ed-card__body' style={{ marginBottom: '0.65rem' }}>
          Market, shipyard, outfitting, and navigation updates are ingested live
          from the community-driven{' '}
          <a href='https://eddn.edcd.io' rel='noreferrer' target='_blank'>
            EDDN
          </a>{' '}
          network operated by{' '}
          <a href='https://edcd.github.io/' rel='noreferrer' target='_blank'>
            EDCD
          </a>
          , enriched with{' '}
          <a href='https://edsm.net' rel='noreferrer' target='_blank'>
            EDSM
          </a>{' '}
          and{' '}
          <a href='https://spansh.co.uk' rel='noreferrer' target='_blank'>
            Spansh
          </a>
          , and metadata from{' '}
          <a
            href='https://github.com/EDCD/FDevIDs'
            rel='noreferrer'
            target='_blank'
          >
            FDevIDs
          </a>
          . Descriptive text includes material from the{' '}
          <a
            href='https://elite-dangerous.fandom.com'
            rel='noreferrer'
            target='_blank'
          >
            Elite Dangerous Wiki
          </a>{' '}
          (
          <a
            href='https://www.fandom.com/licensing'
            rel='noreferrer'
            target='_blank'
          >
            CC BY-SA
          </a>
          ).
        </p>
        <p
          className='ed-card__body'
          style={{ color: 'rgba(240, 240, 255, 0.55)', fontSize: '0.84rem' }}
        >
          Source code is licensed under GNU AGPL-3.0. Elite Dangerous is
          copyright Frontier Developments plc. EDData is an independent
          open-source project not endorsed by or affiliated with Frontier
          Developments.
        </p>
      </div>
    </div>
  )
}

export default About
