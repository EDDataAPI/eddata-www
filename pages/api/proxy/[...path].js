/**
 * API Proxy to handle CORS issues with EDData API
 * Proxies validated GET requests from /api/proxy/* to https://api.eddata.app/*
 */

import { API_BASE_URL, EDDATA_DOMAIN } from '../../../lib/consts'

const ALLOWED_PREFIXES = [
  'v2/system/',
  'v2/news/',
  'v2/stats',
  'v2/endpoints',
  'v2/health',
  'v2/version',
  'v2/backup',
  'v2/commodities',
  'v2/market/',
  'v2/stations',
  'v2/commodity/',
  'v2/fleetcarrier/',
  'api/health'
]

const ALLOWED_EXACT = new Set([''])

function getAllowedCorsOrigin(req) {
  const origin = req.headers.origin
  if (!origin) {
    return null
  }
  const escapedDomain = EDDATA_DOMAIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const domainRegex = new RegExp(
    `^https:\\/\\/([a-z0-9-]+\\.)?${escapedDomain}$`
  )
  if (domainRegex.test(origin)) {
    return origin
  }
  if (
    process.env.NODE_ENV !== 'production' &&
    /^http:\/\/localhost:\d+$/.test(origin)
  ) {
    return origin
  }
  return null
}

export default async function handler(req, res) {
  const allowedOrigin = getAllowedCorsOrigin(req)
  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { path } = req.query
    const rawPath = Array.isArray(path) ? path.join('/') : String(path || '')
    const targetPath = rawPath.replace(/^\/+/, '')

    // Block path traversal, protocol-relative URLs, credentials, or backslashes
    if (
      targetPath.includes('..') ||
      targetPath.includes('\\') ||
      targetPath.includes('@') ||
      targetPath.includes('://')
    ) {
      return res.status(400).json({ error: 'Invalid proxy path' })
    }

    // Strict allowlist check (no empty-string prefix bypass)
    const isAllowed =
      ALLOWED_EXACT.has(targetPath) ||
      ALLOWED_PREFIXES.some(prefix => targetPath.startsWith(prefix))

    if (!isAllowed) {
      return res.status(403).json({ error: 'Endpoint not allowed' })
    }

    const baseUrl = new URL(API_BASE_URL)
    const finalUrl = new URL(targetPath, `${baseUrl.origin}/`)

    // Enforce same-origin target to prevent SSRF
    if (finalUrl.origin !== baseUrl.origin) {
      return res.status(403).json({ error: 'Invalid target origin' })
    }

    const queryString = new URLSearchParams()
    for (const [key, value] of Object.entries(req.query)) {
      if (key === 'path') {
        continue
      }
      if (Array.isArray(value)) {
        value.forEach(v => queryString.append(key, String(v)))
      } else if (value !== undefined) {
        queryString.set(key, String(value))
      }
    }
    finalUrl.search = queryString.toString()

    const apiResponse = await fetch(finalUrl.toString(), {
      method: 'GET',
      signal: AbortSignal.timeout(10000),
      headers: {
        'User-Agent': 'EDData-WWW-Proxy/1.0',
        Accept: 'application/json'
      }
    })

    const data = await apiResponse.text()

    const rawType = (
      apiResponse.headers.get('content-type') || ''
    ).toLowerCase()
    const safeType = rawType.startsWith('text/plain')
      ? 'text/plain; charset=utf-8'
      : 'application/json; charset=utf-8'
    res.setHeader('Content-Type', safeType)
    res.setHeader(
      'Cache-Control',
      apiResponse.ok
        ? 'public, max-age=300, stale-while-revalidate=600'
        : 'no-store'
    )

    return res.status(apiResponse.status).send(data)
  } catch (error) {
    console.error('[API Proxy] Error:', error.message)
    return res.status(502).json({
      error: 'Proxy request failed'
    })
  }
}
