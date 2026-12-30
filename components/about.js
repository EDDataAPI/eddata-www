import { useState, useEffect } from 'react'
import Link from 'next/link'
import Package from 'package.json'

import { API_BASE_URL } from 'lib/consts'

function About({ toggle }) {
  const [version, setVersion] = useState()

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/v2/version`)
        if (res.ok) {
          const data = await res.json()
          if (data?.version) {
            setVersion({ version: data.version })
          }
        }
      } catch (e) {
        console.error(e)
      }
    })()
  }, [])

  return (
    <div
      style={{
        width: '100%',
        boxSizing: 'border-box',
        padding: '0.5rem 1.5rem 4rem 1.5rem'
      }}
    >
      <p>
        EDData OS v{Package.version}
        <span className='muted'>{' | '}</span>
        <a
          href='https://github.com/EDDataAPI/eddata-api'
          rel='noreferrer'
          target='_blank'
        >
          API v{version?.version ?? '1.2.0'}
        </a>
      </p>

      <div className='heading--with-underline'>
        <h2>About EDData</h2>
      </div>
      <p>
        EDData provides open, real-time trade data, commodity market telemetry,
        fleet carrier listings, and star system information for{' '}
        <a
          href='https://www.elitedangerous.com/'
          rel='noreferrer'
          target='_blank'
        >
          Elite Dangerous
        </a>
        .
      </p>
      <p>
        All market and navigation updates are ingested live from the
        player-driven{' '}
        <a href='https://eddn.edcd.io' rel='noreferrer' target='_blank'>
          EDDN
        </a>{' '}
        network operated by{' '}
        <a href='https://edcd.github.io/' rel='noreferrer' target='_blank'>
          EDCD
        </a>
        . Additional star system data is enriched via{' '}
        <a href='https://edsm.net' rel='noreferrer' target='_blank'>
          EDSM
        </a>{' '}
        and{' '}
        <a href='https://spansh.co.uk' rel='noreferrer' target='_blank'>
          Spansh
        </a>
        .
      </p>

      <div className='heading--with-underline'>
        <h2>Resources & Support</h2>
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          alignItems: 'center',
          margin: '1rem 0 1.5rem 0'
        }}
      >
        <Link
          href='/cockpit'
          className='button'
          onClick={() => toggle && toggle(false)}
          style={{ padding: '0.4rem 0.9rem' }}
        >
          EDData Cockpit (Windows App)
        </Link>
        <Link
          href='/api-docs'
          className='button'
          onClick={() => toggle && toggle(false)}
          style={{ padding: '0.4rem 0.9rem' }}
        >
          API Documentation
        </Link>
        <Link
          href='/status'
          className='button'
          onClick={() => toggle && toggle(false)}
          style={{ padding: '0.4rem 0.9rem' }}
        >
          System Status
        </Link>
        <a
          href='https://status.eddata.app'
          rel='noreferrer'
          target='_blank'
          className='button'
          style={{ padding: '0.4rem 0.9rem' }}
        >
          Live Uptime Monitor
        </a>
        <a
          href='https://metrics.eddata.app'
          rel='noreferrer'
          target='_blank'
          className='button'
          style={{ padding: '0.4rem 0.9rem' }}
        >
          Live Grafana Metrics
        </a>
        <Link
          href='/downloads'
          className='button'
          onClick={() => toggle && toggle(false)}
          style={{ padding: '0.4rem 0.9rem' }}
        >
          Source Code & Data
        </Link>
        <a
          href='https://github.com/EDDataAPI'
          rel='noreferrer'
          target='_blank'
          className='button'
          style={{ padding: '0.4rem 0.9rem' }}
        >
          GitHub (EDDataAPI)
        </a>
        <a
          href='https://donate.goover.dev'
          rel='noreferrer'
          target='_blank'
          className='button'
          style={{ padding: '0.4rem 0.9rem' }}
        >
          Support / Donate
        </a>
      </div>

      <div className='heading--with-underline'>
        <h2>EDData Cockpit (Desktop &amp; Second-Screen HUD)</h2>
      </div>
      <p>
        <strong>EDData Cockpit</strong> is a lightweight Pure-Rust Windows
        companion app &amp; second-screen HUD (~5 MB, instant startup) with live
        journal monitoring, Cargo Auto-Sell, A↔B Trade Loops, Mining Hotspots,
        Trailblazers Colonisation Supply, Flight Session Telemetry, Tablet QR
        Second-Screen, and an optional opt-in EDDN uploader.{' '}
        <Link href='/cockpit' onClick={() => toggle && toggle(false)}>
          Learn more &amp; download
        </Link>
        .
      </p>

      <div className='heading--with-underline'>
        <h2>EDData Discord Bot (16 Slash Commands)</h2>
      </div>
      <p>
        Bring live Elite Dangerous telemetry directly into your squadron Discord
        server with <strong>EDData Bot</strong> — featuring Discord Components
        v2 HUD cards, generated telemetry charts, Frontier Commander profile
        linking, automated GalNet news feeds, and a built-in service uptime
        alert channel.
      </p>
      <div
        className='rc-table data-table data-table--striped'
        style={{ margin: '0.75rem 0 1.5rem 0' }}
      >
        <table style={{ width: '100%' }}>
          <thead>
            <tr>
              <th className='text-left'>Command</th>
              <th className='text-left'>Description</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>/sell</code> &amp; <code>/buy</code>
              </td>
              <td>
                Best nearby or galaxy-wide stations to sell or buy any commodity
                (pad, carrier &amp; Powerplay filters)
              </td>
            </tr>
            <tr>
              <td>
                <code>/commodity</code>
              </td>
              <td>
                Live market spread, stock, demand, and top buy/sell stations for
                any commodity
              </td>
            </tr>
            <tr>
              <td>
                <code>/loop</code>
              </td>
              <td>
                Highest-profit A↔B round-trip trade loops near your system
              </td>
            </tr>
            <tr>
              <td>
                <code>/mining</code>
              </td>
              <td>
                Nearest planetary ring mining hotspots + best nearby sell
                markets (with separate <code>max_sell_distance</code>)
              </td>
            </tr>
            <tr>
              <td>
                <code>/colonisation</code>
              </td>
              <td>
                Nearest high-stock stations supplying Trailblazers construction
                materials (Steel, Titanium, CMM Composite, etc.)
              </td>
            </tr>
            <tr>
              <td>
                <code>/materials</code>
              </td>
              <td>
                Nearest Material Trader matched by category (Raw, Manufactured,
                Encoded) and station economy
              </td>
            </tr>
            <tr>
              <td>
                <code>/system</code>
              </td>
              <td>
                System telemetry: coordinates, Galactic Codex region, Powerplay
                + freshness timestamp, stations &amp; mining rings
              </td>
            </tr>
            <tr>
              <td>
                <code>/nearest</code>
              </td>
              <td>
                Nearest station for all 17 services (Material Trader, Tech
                Broker, Vista Genomics, Pioneer Supplies, Engineer, etc.)
              </td>
            </tr>
            <tr>
              <td>
                <code>/ship</code> &amp; <code>/module</code>
              </td>
              <td>
                Nearest shipyards and outfitting stations selling any ship or
                module (with live autocomplete)
              </td>
            </tr>
            <tr>
              <td>
                <code>/carriers</code>
              </td>
              <td>Live Fleet Carriers in a system or across the bubble</td>
            </tr>
            <tr>
              <td>
                <code>/galnet</code>
              </td>
              <td>Latest GalNet news articles</td>
            </tr>
            <tr>
              <td>
                <code>/profile</code>
              </td>
              <td>
                Link your Frontier Commander for automatic live system
                detection, default pad &amp; carrier settings
              </td>
            </tr>
            <tr>
              <td>
                <code>/setup</code>
              </td>
              <td>
                Server admins: configure home system, automated GalNet feed
                channel, and live uptime alert channel
              </td>
            </tr>
            <tr>
              <td>
                <code>/status</code>
              </td>
              <td>
                Live EDData platform health, versions, and database statistics
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className='heading--with-underline'>
        <h2>Legal</h2>
      </div>
      <p className='clear'>
        Source code is published under the GNU Affero General Public License
        (AGPL-3.0).
      </p>
      <p>
        This site uses{' '}
        <a
          href='https://github.com/EDCD/FDevIDs'
          rel='noreferrer'
          target='_blank'
        >
          metadata
        </a>{' '}
        curated by{' '}
        <a href='https://github.com/EDCD' rel='noreferrer' target='_blank'>
          EDCD
        </a>{' '}
        and includes text based on content from the{' '}
        <a
          href='https://elite-dangerous.fandom.com'
          rel='noreferrer'
          target='_blank'
        >
          Elite Dangerous Wiki
        </a>
        , licensed under{' '}
        <a
          href='https://www.fandom.com/licensing'
          rel='noreferrer'
          target='_blank'
        >
          CC BY-SA
        </a>
        .
      </p>
      <p>
        Elite Dangerous is copyright Frontier Developments plc. This software is
        not endorsed by nor reflects the views or opinions of Frontier
        Developments and no employee of Frontier Developments was involved in
        the making of it.
      </p>
    </div>
  )
}

export default About
