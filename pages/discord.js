import { useEffect, useContext, useState, useMemo } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'

const HIGHLIGHTS = [
  {
    title: 'Components v2 HUD Cards',
    text: 'Rich dark-themed Elite Dangerous HUD cards with live prices, pad badges, distances, and generated telemetry PNG charts.'
  },
  {
    title: 'Frontier Commander Linking',
    text: 'Link your Frontier account via /profile to auto-detect your current star system, preferred landing pad size, and carrier filter.'
  },
  {
    title: 'Automated GalNet & Uptime Feeds',
    text: 'Configure a server channel with /setup to receive automated GalNet news articles and live EDData service status alerts.'
  }
]

const COMMANDS = [
  {
    cmd: '/sell',
    category: 'trading',
    categoryLabel: 'Trading',
    description:
      'Find the best nearby or galaxy-wide stations to sell any commodity (with pad, Fleet Carrier & Powerplay filters).'
  },
  {
    cmd: '/buy',
    category: 'trading',
    categoryLabel: 'Trading',
    description:
      'Find the cheapest high-stock stations to buy any commodity near your reference system.'
  },
  {
    cmd: '/commodity',
    category: 'trading',
    categoryLabel: 'Trading',
    description:
      'Live market spread, stock, demand, and top buy/sell stations for any commodity.'
  },
  {
    cmd: '/loop',
    category: 'trading',
    categoryLabel: 'Trading',
    description:
      'Highest-profit A↔B round-trip trade loops near your current or chosen system.'
  },
  {
    cmd: '/colonisation',
    category: 'trading',
    categoryLabel: 'Trading',
    description:
      'Nearest high-stock non-carrier stations supplying Trailblazers construction materials (Steel, Titanium, CMM Composite, etc.).'
  },
  {
    cmd: '/mining',
    category: 'mining',
    categoryLabel: 'Mining & Systems',
    description:
      'Nearest planetary ring mining hotspots paired with the best nearby live sell markets (separate max_sell_distance).'
  },
  {
    cmd: '/system',
    category: 'mining',
    categoryLabel: 'Mining & Systems',
    description:
      'Full star system telemetry: coordinates, Galactic Codex region, Powerplay status + freshness, stations & rings.'
  },
  {
    cmd: '/materials',
    category: 'services',
    categoryLabel: 'Ships & Services',
    description:
      'Nearest Material Trader filtered by category (Raw, Manufactured, Encoded) and matching station economy.'
  },
  {
    cmd: '/nearest',
    category: 'services',
    categoryLabel: 'Ships & Services',
    description:
      'Locate the nearest station for all 17 services (Material Trader, Tech Broker, Vista Genomics, Pioneer Supplies, Engineer, etc.).'
  },
  {
    cmd: '/ship',
    category: 'services',
    categoryLabel: 'Ships & Services',
    description:
      'Find the nearest shipyards selling any Elite Dangerous ship with live autocomplete.'
  },
  {
    cmd: '/module',
    category: 'services',
    categoryLabel: 'Ships & Services',
    description:
      'Find the nearest outfitting stations stocking any ship module with live autocomplete.'
  },
  {
    cmd: '/carriers',
    category: 'services',
    categoryLabel: 'Ships & Services',
    description:
      'Browse live Fleet Carriers in a specific system or across the bubble.'
  },
  {
    cmd: '/galnet',
    category: 'setup',
    categoryLabel: 'Setup & Status',
    description: 'Read the latest GalNet news articles directly in Discord.'
  },
  {
    cmd: '/profile',
    category: 'setup',
    categoryLabel: 'Setup & Status',
    description:
      'Link your Frontier Commander account for automatic live system detection and personal search defaults.'
  },
  {
    cmd: '/setup',
    category: 'setup',
    categoryLabel: 'Setup & Status',
    description:
      'Server admins: configure default home system, automated GalNet news channel, and live uptime alert channel.'
  },
  {
    cmd: '/status',
    category: 'setup',
    categoryLabel: 'Setup & Status',
    description:
      'Live EDData platform health, service versions, EDDN stream status, and database statistics.'
  }
]

const CATEGORIES = [
  { id: 'all', label: 'All Commands' },
  { id: 'trading', label: 'Trading' },
  { id: 'mining', label: 'Mining & Systems' },
  { id: 'services', label: 'Ships & Services' },
  { id: 'setup', label: 'Setup & Status' }
]

function DiscordPage() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [category, setCategory] = useState('all')
  const [filter, setFilter] = useState('')

  useEffect(() => {
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      {
        name: 'Discord Bot',
        path: '/discord',
        icon: 'icarus-terminal-notifications'
      }
    ])
  }, [setNavigationPath])

  const filteredCommands = useMemo(() => {
    const q = filter.trim().toLowerCase()
    return COMMANDS.filter(item => {
      if (category !== 'all' && item.category !== category) {
        return false
      }
      if (!q) {
        return true
      }
      return (
        item.cmd.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      )
    })
  }, [category, filter])

  return (
    <Layout
      title='EDData Discord Bot - Elite Dangerous Slash Commands'
      description='Bring live Elite Dangerous trade, mining, shipyard, and GalNet telemetry to your Discord server with all 16 EDData Bot slash commands.'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/discord' />
      </Head>

      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-notifications' />
              EDData Discord Bot
            </h1>
          </div>
          <p className='ed-page__subtitle'>
            Bring live Elite Dangerous market, mining, colonisation, shipyard,
            and GalNet telemetry directly into your squadron Discord server.
          </p>
        </div>

        <div className='ed-kpi-grid'>
          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>Slash Commands</span>
            <span className='ed-kpi-card__value'>{COMMANDS.length}</span>
            <span className='ed-kpi-card__sub'>
              Trade, Mining, Ships, Services &amp; Admin
            </span>
          </div>
          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>UI Format</span>
            <span className='ed-kpi-card__value'>Components v2</span>
            <span className='ed-kpi-card__sub'>
              HUD cards &amp; generated telemetry charts
            </span>
          </div>
          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>Live Data</span>
            <span className='ed-kpi-card__value'>api.eddata.app</span>
            <span className='ed-kpi-card__sub'>
              Real-time EDDN market &amp; ring feeds
            </span>
          </div>
          <div className='ed-kpi-card'>
            <span className='ed-kpi-card__label'>Open Source</span>
            <span className='ed-kpi-card__value'>Self-Hostable</span>
            <span className='ed-kpi-card__sub'>
              Docker image on ghcr.io/eddataapi
            </span>
          </div>
        </div>

        <div className='ed-card-grid'>
          {HIGHLIGHTS.map(item => (
            <div key={item.title} className='ed-card'>
              <div>
                <h2 className='ed-card__title'>{item.title}</h2>
                <p className='ed-card__body' style={{ marginTop: '0.5rem' }}>
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className='ed-panel'>
          <div className='ed-panel__header'>
            <h2 className='ed-panel__title'>Slash Command Reference</h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <a
                href='https://github.com/EDDataAPI/eddata-discord'
                target='_blank'
                rel='noreferrer'
                className='button'
              >
                GitHub Repository
              </a>
              <Link href='/about' className='button'>
                Back to About
              </Link>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              marginBottom: '1rem'
            }}
          >
            <div className='ed-tabs' role='tablist' style={{ marginBottom: 0 }}>
              {CATEGORIES.map(c => {
                const count =
                  c.id === 'all'
                    ? COMMANDS.length
                    : COMMANDS.filter(x => x.category === c.id).length
                return (
                  <button
                    key={c.id}
                    type='button'
                    role='tab'
                    aria-selected={category === c.id}
                    className={`ed-tab ${category === c.id ? 'ed-tab--active' : ''}`}
                    onClick={() => setCategory(c.id)}
                  >
                    {c.label}
                    <span className='ed-tab__count'>{count}</span>
                  </button>
                )
              })}
            </div>

            <input
              type='search'
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder='Filter commands...'
              aria-label='Filter slash commands'
              style={{ minWidth: '220px', flex: '0 1 280px' }}
            />
          </div>

          {filteredCommands.length === 0 ? (
            <div className='ed-empty'>
              No commands match <strong>{filter}</strong>.
            </div>
          ) : (
            <div className='ed-table-card'>
              <div className='rc-table data-table data-table--striped'>
                <div className='rc-table-container'>
                  <div className='rc-table-content'>
                    <table style={{ width: '100%' }}>
                      <thead className='rc-table-thead'>
                        <tr>
                          <th style={{ textAlign: 'left', width: '160px' }}>
                            Command
                          </th>
                          <th style={{ textAlign: 'left', width: '160px' }}>
                            Category
                          </th>
                          <th style={{ textAlign: 'left' }}>Description</th>
                        </tr>
                      </thead>
                      <tbody className='rc-table-tbody'>
                        {filteredCommands.map(item => (
                          <tr key={item.cmd}>
                            <td>
                              <code className='ed-code'>{item.cmd}</code>
                            </td>
                            <td>
                              <span className='ed-badge ed-badge--muted'>
                                {item.categoryLabel}
                              </span>
                            </td>
                            <td>{item.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default DiscordPage
