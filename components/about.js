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
