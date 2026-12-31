import { useState, useEffect, useContext } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import { NavigationContext } from 'lib/context'
import Layout from 'components/layout'
import { API_BASE_URL } from 'lib/consts'
import byteSize from 'byte-size'

const databaseDescription = {
  systems: 'Name and location of all star systems in the known galaxy',
  'systems.db': 'Name and location of all star systems in the known galaxy',
  trade: 'Buy and sell orders for commodities across live markets',
  'trade.db': 'Buy and sell orders for commodities across live markets',
  stations:
    'Stations, outposts, ports, settlements, megaships, shipyards, outfitting and fleet carriers',
  'stations.db':
    'Stations, outposts, ports, settlements, megaships, shipyards, outfitting and fleet carriers',
  locations: 'Planetary rings, mining hotspots and points of interest',
  'locations.db': 'Planetary rings, mining hotspots and points of interest'
}

function Downloads() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [databases, setDatabases] = useState()

  useEffect(() => {
    ;(async () => {
      setNavigationPath([
        {
          name: 'Downloads',
          path: '/downloads',
          icon: 'icarus-terminal-download'
        }
      ])
      try {
        const res = await fetch(`${API_BASE_URL}/v2/stats/database/size`)
        if (res.ok) {
          const data = await res.json()
          const dbs = Object.entries(data?.databases || {}).map(
            ([name, info]) => {
              const displayName = name.endsWith('.db') ? name : `${name}.db`
              const sizeMb =
                typeof info?.estimatedSizeMB === 'number'
                  ? info.estimatedSizeMB
                  : typeof info?.sizeMB === 'number'
                    ? info.sizeMB
                    : null
              const sizeBytes =
                info?.size ||
                (sizeMb !== null ? Math.round(sizeMb * 1024 * 1024) : 0)
              const tables =
                info?.tables && Object.keys(info.tables).length > 0
                  ? info.tables
                  : typeof info?.records === 'number'
                    ? { records: info.records }
                    : {}
              return {
                name: displayName,
                description:
                  databaseDescription?.[name] ||
                  databaseDescription?.[displayName] ||
                  '',
                size: sizeBytes,
                tables
              }
            }
          )
          setDatabases(dbs)
        }
      } catch (e) {
        console.error(e)
      }
    })()
  }, [setNavigationPath])

  return (
    <Layout
      title='Downloads for EDData software'
      description='Download bulk exports of data for the game Elite Dangerous from EDData'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/downloads' />
      </Head>
      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-download' />
              Downloads &amp; Source Code
            </h1>
          </div>
          <p className='ed-page__subtitle'>
            Open-source EDData repositories and live SQLite database statistics.
          </p>
        </div>
        <p>
          <Link href='/about'>About this software</Link>.
        </p>
        <div className='heading--with-underline'>
          <h2>Source Code</h2>
        </div>
        <p>
          The software consists of four components: this website, a REST API, a
          service that processes the live data stream from EDDN, and a Frontier
          OAuth authentication service.
        </p>
        <ul>
          <li>
            <a
              href='https://github.com/EDDataAPI/eddata-www'
              target='blank'
              className='link-no-underline'
            >
              EDData Website Source Code
            </a>
          </li>
          <li>
            <a
              href='https://github.com/EDDataAPI/eddata-api'
              rel='noreferrer'
              target='_blank'
            >
              EDData API Source Code
            </a>
          </li>
          <li>
            <a
              href='https://github.com/EDDataAPI/eddata-collector'
              rel='noreferrer'
              target='_blank'
            >
              EDData Collector Source Code
            </a>
          </li>
          <li>
            <a
              href='https://github.com/EDDataAPI/eddata-auth'
              target='blank'
              className='link-no-underline'
            >
              EDData Authentication Source Code
            </a>
          </li>
        </ul>
        <p />
        <div className='heading--with-underline'>
          <h2>Download Data</h2>
        </div>
        <p>
          Live database data is accessible in real time via the{' '}
          <Link href='/api-docs'>EDData REST API</Link>. Below is the current
          live status of the underlying SQLite databases:
        </p>
        {databases &&
          databases.map(database => (
            <div key={database.name}>
              <div className='heading--with-underline'>
                <h3>{database.name}</h3>
              </div>
              <p>
                <em>{database.description}</em>
              </p>
              <ul>
                {database.tables &&
                  Object.entries(database.tables).map(([k, v]) => (
                    <li
                      key={`${database.name}_${k}`}
                      style={{ textTransform: 'capitalize' }}
                    >
                      {' '}
                      {k}: {typeof v === 'number' ? v.toLocaleString() : v}
                    </li>
                  ))}
                {database?.size > 0 && (
                  <li>
                    Disk space: {byteSize(database.size).value}{' '}
                    {byteSize(database.size).unit}
                  </li>
                )}
              </ul>
            </div>
          ))}
      </div>
    </Layout>
  )
}

export default Downloads
