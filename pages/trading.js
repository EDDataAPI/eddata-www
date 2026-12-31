import { useEffect, useContext, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import Layout from 'components/layout'
import { NavigationContext } from 'lib/context'
import { API_BASE_URL } from 'lib/consts'
import commodities from 'lib/commodities/commodities'

const EXTRA_COMMODITY_NAMES = {
  periclasedunite: 'Periclase Dunite',
  diamond: 'Low Temperature Diamonds',
  lowtemperaturediamond: 'Low Temperature Diamonds',
  opal: 'Void Opals'
}

function formatCommodityName(slug) {
  if (!slug) {
    return 'Unknown'
  }
  const key = slug.toLowerCase()
  return (
    commodities?.[key]?.name ||
    EXTRA_COMMODITY_NAMES[key] ||
    key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
  )
}

function Trading() {
  const [, setNavigationPath] = useContext(NavigationContext)
  const [commodityTicker, setCommodityTicker] = useState()
  const [loading, setLoading] = useState(true)
  const [loopSystem, setLoopSystem] = useState('Sol')
  const [maxHop, setMaxHop] = useState(40)
  const [minPad, setMinPad] = useState(3)
  const [loops, setLoops] = useState([])
  const [loopsLoading, setLoopsLoading] = useState(false)

  const fetchLoops = async () => {
    setLoopsLoading(true)
    try {
      const qs = new URLSearchParams({
        maxHopDistance: String(maxHop || 40),
        minLandingPadSize: String(minPad || 3),
        limit: '10'
      })
      if (loopSystem.trim()) {
        qs.set('systemName', loopSystem.trim())
        qs.set('maxDistance', '150')
      }
      const res = await fetch(`${API_BASE_URL}/v2/trade/loops?${qs.toString()}`)
      if (res.ok) {
        const json = await res.json()
        setLoops(Array.isArray(json.results) ? json.results : [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoopsLoading(false)
    }
  }

  useEffect(() => {
    setNavigationPath([
      { name: 'Home', path: '/', icon: 'icarus-terminal-home' },
      { name: 'Trading', path: '/trading', icon: 'icarus-terminal-cargo' }
    ])
    fetchLoops()
    ;(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/v2/news/commodities`)
        if (res.ok) {
          const ticker = await res.json()
          setCommodityTicker(ticker)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  return (
    <Layout
      title='Trading Dashboard - EDData'
      description='Best trading opportunities in Elite Dangerous'
    >
      <Head>
        <link rel='canonical' href='https://eddata.app/trading' />
      </Head>
      <div className='ed-page fx__fade-in scrollable'>
        <div className='ed-page__header'>
          <div className='heading--with-underline' style={{ marginBottom: 0 }}>
            <h1 className='heading--with-icon'>
              <i className='icon icarus-terminal-cargo' />
              Trading Dashboard
            </h1>
          </div>
          <p className='ed-page__subtitle'>
            Find high-profit A↔B round-trip trade loops and live market
            opportunities across the bubble.
          </p>
        </div>

        <div className='ed-panel'>
          <div className='ed-panel__header'>
            <h2 className='ed-panel__title'>Best A↔B Round-Trip Trade Loops</h2>
          </div>
          <form
            onSubmit={e => {
              e.preventDefault()
              fetchLoops()
            }}
            className='ed-filter-grid ed-filter-grid--primary'
          >
            <div className='ed-field'>
              <label htmlFor='loop-system' className='ed-field__label'>
                Reference System
              </label>
              <input
                id='loop-system'
                type='text'
                value={loopSystem}
                onChange={e => setLoopSystem(e.target.value)}
                placeholder='e.g. Sol (empty = Galaxy)'
              />
            </div>
            <div className='ed-field'>
              <label htmlFor='loop-hop' className='ed-field__label'>
                Max Hop (Ly)
              </label>
              <input
                id='loop-hop'
                type='number'
                min={5}
                max={200}
                value={maxHop}
                onChange={e => setMaxHop(Number(e.target.value) || 40)}
              />
            </div>
            <div className='ed-field'>
              <label htmlFor='loop-pad' className='ed-field__label'>
                Min Pad Size
              </label>
              <select
                id='loop-pad'
                value={minPad}
                onChange={e => setMinPad(Number(e.target.value))}
              >
                <option value={3}>Large (L)</option>
                <option value={2}>Medium (M+)</option>
                <option value={1}>Small (S+)</option>
              </select>
            </div>
            <div className='ed-field'>
              <button
                type='submit'
                className='button ed-submit-btn'
                disabled={loopsLoading}
              >
                {loopsLoading ? 'Searching…' : 'Find Loops'}
              </button>
            </div>
          </form>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          {loops.length > 0 && (
            <div
              className='rc-table data-table data-table--striped'
              style={{ overflowX: 'auto', width: '100%' }}
            >
              <div className='rc-table-container'>
                <div className='rc-table-content'>
                  <table style={{ width: '100%' }}>
                    <thead className='rc-table-thead'>
                      <tr>
                        <th style={{ textAlign: 'left' }}>
                          Station A ↔ Station B
                        </th>
                        <th style={{ textAlign: 'left' }}>Leg 1 (A → B)</th>
                        <th style={{ textAlign: 'left' }}>Leg 2 (B → A)</th>
                        <th style={{ textAlign: 'right' }}>Hop</th>
                        <th style={{ textAlign: 'right' }}>Total Profit / T</th>
                      </tr>
                    </thead>
                    <tbody className='rc-table-tbody'>
                      {loops.map((loop, idx) => (
                        <tr
                          key={`${loop.leg1.from.marketId}-${loop.leg1.to.marketId}-${idx}`}
                        >
                          <td>
                            <strong>{loop.leg1.from.stationName}</strong> (
                            <Link
                              href={`/system/${encodeURIComponent(loop.leg1.from.systemName)}`}
                            >
                              {loop.leg1.from.systemName}
                            </Link>
                            ) ↔ <strong>{loop.leg1.to.stationName}</strong> (
                            <Link
                              href={`/system/${encodeURIComponent(loop.leg1.to.systemName)}`}
                            >
                              {loop.leg1.to.systemName}
                            </Link>
                            )
                          </td>
                          <td>
                            {formatCommodityName(loop.leg1.commodityName)} (+
                            {Number(
                              loop.leg1.profitPerTon
                            ).toLocaleString()}{' '}
                            CR)
                          </td>
                          <td>
                            {formatCommodityName(loop.leg2.commodityName)} (+
                            {Number(
                              loop.leg2.profitPerTon
                            ).toLocaleString()}{' '}
                            CR)
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {loop.hopDistance} Ly
                          </td>
                          <td
                            style={{ textAlign: 'right', fontWeight: 'bold' }}
                          >
                            +{Number(loop.totalProfitPerTon).toLocaleString()}{' '}
                            CR
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {loading && (
          <div className='loading-bar' style={{ margin: '2rem 0' }} />
        )}

        {!loading && !commodityTicker && (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p className='text-muted'>
              <i
                className='icarus-terminal-alert'
                style={{ marginRight: '.5rem' }}
              />
              Trading data currently unavailable. Please check back later.
            </p>
          </div>
        )}

        {commodityTicker && (
          <>
            <div className='heading--with-underline'>
              <h2 className='text-uppercase'>
                <i
                  className='icarus-terminal-cargo-sell'
                  style={{ marginRight: '0.5rem' }}
                />
                Hot Trades (Top 20)
              </h2>
            </div>
            <p className='text-muted'>
              Best current trading opportunities sorted by absolute profit
            </p>
            <div className='rc-table data-table data-table--striped'>
              <div className='rc-table-container'>
                <div className='rc-table-content'>
                  <table>
                    <thead className='rc-table-thead'>
                      <tr>
                        <th style={{ textAlign: 'left' }}>Commodity</th>
                        <th style={{ textAlign: 'right' }}>Profit</th>
                        <th style={{ textAlign: 'right' }}>Buy Price</th>
                        <th style={{ textAlign: 'right' }}>Sell Price</th>
                        <th style={{ textAlign: 'right' }}>Stock</th>
                        <th style={{ textAlign: 'right' }}>Demand</th>
                      </tr>
                    </thead>
                    <tbody className='rc-table-tbody'>
                      {commodityTicker.hotTrades &&
                      commodityTicker.hotTrades.length > 0 ? (
                        commodityTicker.hotTrades.map((trade, i) => (
                          <tr key={`hot-trade-${i}`}>
                            <td>
                              <Link
                                href={`/commodity/${trade.commodity.toLowerCase()}`}
                              >
                                {formatCommodityName(trade.commodity)}
                              </Link>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span className='text-positive'>
                                +{trade.profit?.toLocaleString() ?? 0} CR
                              </span>
                              <br />
                              <small className='text-muted'>
                                {trade.profitPercent?.toFixed(1) ?? 0}%
                              </small>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {trade.buy?.price?.toLocaleString() ?? 0} CR
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {trade.sell?.price?.toLocaleString() ?? 0} CR
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {trade.buy?.stock?.toLocaleString() ?? 0}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {trade.sell?.demand?.toLocaleString() ?? 0}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={6}
                            className='text-center text-muted'
                            style={{ padding: '1.5rem' }}
                          >
                            No qualifying high-margin trade routes detected yet
                            as live EDDN market data populates.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div
              className='heading--with-underline'
              style={{ marginTop: '2rem' }}
            >
              <h2 className='text-uppercase'>
                <i
                  className='icarus-terminal-star'
                  style={{ marginRight: '0.5rem' }}
                />
                High Value Commodities
              </h2>
            </div>
            <p className='text-muted'>
              Luxury goods with highest prices in the galaxy
            </p>
            <div className='rc-table data-table data-table--striped'>
              <div className='rc-table-container'>
                <div className='rc-table-content'>
                  <table>
                    <thead className='rc-table-thead'>
                      <tr>
                        <th style={{ textAlign: 'left' }}>Commodity</th>
                        <th style={{ textAlign: 'right' }}>Max Price</th>
                        <th style={{ textAlign: 'right' }}>Markets</th>
                        <th style={{ textAlign: 'right' }}>Total Stock</th>
                        <th style={{ textAlign: 'right' }}>Total Demand</th>
                      </tr>
                    </thead>
                    <tbody className='rc-table-tbody'>
                      {commodityTicker.highValue &&
                        commodityTicker.highValue.map((commodity, i) => (
                          <tr key={`high-value-${i}`}>
                            <td>
                              <Link
                                href={`/commodity/${commodity.commodity.toLowerCase()}`}
                              >
                                {formatCommodityName(commodity.commodity)}
                              </Link>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span className='text-warning'>
                                {commodity.maxPrice?.toLocaleString() ?? 0} CR
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {commodity.markets?.toLocaleString() ?? 0}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {commodity.totalStock?.toLocaleString() ?? 0}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {commodity.totalDemand?.toLocaleString() ?? 0}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div
              className='heading--with-underline'
              style={{ marginTop: '2rem' }}
            >
              <h2 className='text-uppercase'>
                <i
                  className='icarus-terminal-signal'
                  style={{ marginRight: '0.5rem' }}
                />
                Most Active Commodities
              </h2>
            </div>
            <p className='text-muted'>
              Most traded commodities in the last 24 hours
            </p>
            <div className='rc-table data-table data-table--striped'>
              <div className='rc-table-container'>
                <div className='rc-table-content'>
                  <table>
                    <thead className='rc-table-thead'>
                      <tr>
                        <th style={{ textAlign: 'left' }}>Commodity</th>
                        <th style={{ textAlign: 'right' }}>Active Markets</th>
                        <th style={{ textAlign: 'right' }}>Avg Buy Price</th>
                        <th style={{ textAlign: 'right' }}>Avg Sell Price</th>
                        <th style={{ textAlign: 'right' }}>Total Stock</th>
                        <th style={{ textAlign: 'right' }}>Total Demand</th>
                      </tr>
                    </thead>
                    <tbody className='rc-table-tbody'>
                      {commodityTicker.mostActive &&
                        commodityTicker.mostActive.map((commodity, i) => (
                          <tr key={`most-active-${i}`}>
                            <td>
                              <Link
                                href={`/commodity/${commodity.commodity.toLowerCase()}`}
                              >
                                {formatCommodityName(commodity.commodity)}
                              </Link>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span className='text-info'>
                                {commodity.activeMarkets?.toLocaleString() ?? 0}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {commodity.avgBuyPrice?.toLocaleString() ?? 0} CR
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {commodity.avgSellPrice?.toLocaleString() ?? 0} CR
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {commodity.totalStock?.toLocaleString() ?? 0}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              {commodity.totalDemand?.toLocaleString() ?? 0}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {commodityTicker.timestamp && (
              <p
                className='text-center text-muted'
                style={{ marginTop: '2rem' }}
              >
                Last updated:{' '}
                {new Date(commodityTicker.timestamp).toLocaleString()}
              </p>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}

export default Trading
