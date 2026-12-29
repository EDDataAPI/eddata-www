/**
 * Analytics endpoint for Web Vitals data
 */

const ALLOWED_METRICS = new Set([
  'CLS',
  'FCP',
  'FID',
  'INP',
  'LCP',
  'TTFB',
  'Next.js-hydration',
  'Next.js-route-change-to-render',
  'Next.js-render'
])
const ALLOWED_RATINGS = new Set(['good', 'needs-improvement', 'poor'])

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const payload =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const { name, value, rating, id } = payload

    if (
      !ALLOWED_METRICS.has(name) ||
      typeof value !== 'number' ||
      !Number.isFinite(value)
    ) {
      return res.status(400).json({ error: 'Invalid Web Vitals payload' })
    }

    const safeRating = ALLOWED_RATINGS.has(rating) ? rating : 'unknown'
    const safeId = typeof id === 'string' ? id.slice(0, 64) : ''

    if (process.env.NODE_ENV !== 'production') {
      console.log('Web Vitals:', {
        name,
        value: Math.round(value * 1000) / 1000,
        rating: safeRating,
        id: safeId
      })
    }

    return res.status(200).json({ success: true })
  } catch {
    return res.status(400).json({ error: 'Failed to process analytics data' })
  }
}
