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

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end()
  }

  // Restrict Prometheus metrics to direct internal Docker network scrapes
  if (req.headers['x-forwarded-for']) {
    return res.status(403).json({ error: 'Forbidden' })
  }

  const { registry } = getMetricsStore()
  const metrics = await registry.metrics()

  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Type', registry.contentType)
  res.status(200).send(metrics)
}
