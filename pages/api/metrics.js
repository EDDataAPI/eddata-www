/**
 * Prometheus Metrics Endpoint
 * Powered by @prometheus-io/client
 */

import { Registry, Counter, collectDefaultMetrics } from '@prometheus-io/client'

function getMetricsStore() {
  if (!global.__eddataMetrics) {
    const registry = new Registry()
    collectDefaultMetrics({
      register: registry,
      prefix: 'eddata_www_'
    })

    const requestsCounter = new Counter({
      name: 'eddata_www_requests_total',
      help: 'Total number of HTTP requests',
      registers: [registry]
    })

    const errorsCounter = new Counter({
      name: 'eddata_www_errors_total',
      help: 'Total number of errors',
      registers: [registry]
    })

    global.__eddataMetrics = {
      registry,
      requestsCounter,
      errorsCounter
    }
  }
  return global.__eddataMetrics
}

// Middleware helpers to track requests and errors
export function trackRequest() {
  getMetricsStore().requestsCounter.inc()
}

export function trackError() {
  getMetricsStore().errorsCounter.inc()
}

function isPrivateIp(ip) {
  if (!ip) return false
  const clean = ip.replace(/^::ffff:/, '').trim()
  return (
    clean === '127.0.0.1' ||
    clean === '::1' ||
    clean.startsWith('10.') ||
    clean.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(clean)
  )
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end()
  }

  // Restrict Prometheus metrics strictly to direct internal Docker/private socket scrapes (reject proxied requests)
  if (req.headers['x-forwarded-for'] || req.headers['x-real-ip']) {
    return res.status(403).json({ error: 'Forbidden' })
  }
  const clientIp = req.socket?.remoteAddress
  if (!isPrivateIp(clientIp)) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  const { registry } = getMetricsStore()
  const metrics = await registry.metrics()

  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', registry.contentType)
  res.status(200).send(metrics)
}
