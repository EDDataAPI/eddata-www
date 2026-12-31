import listOfCommodities from 'lib/commodities/commodities.json'
import { API_BASE_URL } from 'lib/consts'

const COMMODITY_CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes
let COMMODITY_PRICE_DATA_CACHED_RESPONSE = null
let COMMODITY_PRICE_DATA_CACHED_AT = 0

// This coverts the list back into a simple array so I don't have to refactor
// all the code below (and everything that csonumes it) for now, as I'm already
// refactoring a lot in this step
const listOfCommoditiesAsArray = Object.keys(listOfCommodities).map(
  c => listOfCommodities[c]
)

async function getCommodityBySymbol(symbol) {
  const commoditiesWithPricing = await getCommoditiesWithPricing()
  return commoditiesWithPricing?.filter(
    c => c.symbol.toLowerCase() === symbol.toLowerCase()
  )?.[0]
}

async function getCommodityByName(name) {
  const commoditiesWithPricing = await getCommoditiesWithPricing()
  return commoditiesWithPricing?.filter(
    c => c.name.toLowerCase() === name.toLowerCase()
  )?.[0]
}

async function getCommodityBySymbolOrName(text) {
  const commodity = await getCommodityBySymbol(text)
  if (commodity) {
    return commodity
  } else {
    return getCommodityByName(text)
  }
}

async function getCommoditiesWithPricing(commoditiesWithPricingInput = null) {
  const cacheValid =
    COMMODITY_PRICE_DATA_CACHED_RESPONSE !== null &&
    Date.now() - COMMODITY_PRICE_DATA_CACHED_AT < COMMODITY_CACHE_TTL_MS
  let commoditiesWithPricing =
    commoditiesWithPricingInput ||
    (cacheValid ? COMMODITY_PRICE_DATA_CACHED_RESPONSE : null)
  if (commoditiesWithPricing === null) {
    try {
      const res = await fetch(`${API_BASE_URL}/v2/commodities`)
      if (res.ok) {
        COMMODITY_PRICE_DATA_CACHED_RESPONSE = await res.json()
        COMMODITY_PRICE_DATA_CACHED_AT = Date.now()
        commoditiesWithPricing = COMMODITY_PRICE_DATA_CACHED_RESPONSE
      } else {
        console.warn(`Failed to fetch commodities: ${res.status}`)
        commoditiesWithPricing = []
      }
    } catch (e) {
      console.error('Error fetching commodities:', e)
      commoditiesWithPricing = []
    }
  }

  // Ensure commoditiesWithPricing is an array
  if (!Array.isArray(commoditiesWithPricing)) {
    commoditiesWithPricing = []
  }

  // Blend canonical list of commodities with commodity info from server, if
  // the server has info about that commodity. The list on the server is likely
  // be a subset as not all commodities actively traded all the time.
  return listOfCommoditiesAsArray
    .map(commodityWithoutPricing => {
      const commodityWithPricing = commoditiesWithPricing.find(
        el =>
          el?.commodityName &&
          commodityWithoutPricing.symbol.toLowerCase() ===
            el.commodityName.toLowerCase()
      )
      // Always clone to avoid mutating the shared static commodities.json object
      const commodity = commodityWithPricing
        ? { ...commodityWithoutPricing, ...commodityWithPricing }
        : { ...commodityWithoutPricing }

      commodity.totalDemand = commodity.totalDemand || 0
      commodity.avgSellPrice = commodity.avgSellPrice || 0
      commodity.totalStock = commodity.totalStock || 0
      commodity.avgBuyPrice = commodity.avgBuyPrice || 0
      commodity.maxSellPrice = commodity.maxSellPrice || 0
      commodity.minBuyPrice = commodity.minBuyPrice || 0

      commodity.avgProfit = commodity.avgSellPrice - commodity.avgBuyPrice
      commodity.avgProfitMargin =
        commodity.avgBuyPrice > 0
          ? Math.floor((commodity.avgProfit / commodity.avgBuyPrice) * 100)
          : 0
      commodity.maxProfit = commodity.maxSellPrice - commodity.minBuyPrice
      return commodity
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export {
  getCommoditiesWithPricing,
  getCommodityBySymbol,
  getCommodityByName,
  getCommodityBySymbolOrName,
  listOfCommoditiesAsArray
}
