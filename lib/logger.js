/**
 * Structured logging and error handling utilities powered by Pino
 */

const pino = require('pino')
const Package = require('../package.json')

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'eddata-www' },
  timestamp: pino.stdTimeFunctions.isoTime
})

/**
 * Performance monitoring utilities
 */
const performanceMarks = new Map()

function performanceMark(name) {
  performanceMarks.set(name, performance.now())
}

function getPerformanceDuration(startMark) {
  const start = performanceMarks.get(startMark)
  if (!start) {
    return 0
  }
  return Math.round(performance.now() - start)
}

function getMemoryInfo() {
  const mem = process.memoryUsage()
  return {
    heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
    heapTotal: Math.round(mem.heapTotal / 1024 / 1024),
    rss: Math.round(mem.rss / 1024 / 1024),
    external: Math.round(mem.external / 1024 / 1024)
  }
}

/**
 * Error types for better error handling
 */
class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = isOperational
    Error.captureStackTrace(this, this.constructor)
  }
}

class ValidationError extends AppError {
  constructor(message) {
    super(message, 400, true)
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404, true)
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401, true)
  }
}

/**
 * Log application startup
 */
function logStartup() {
  logger.info(
    {
      version: Package.version,
      env: process.env.NODE_ENV || 'development',
      node: process.version
    },
    `EDData WWW v${Package.version} starting`
  )
}

/**
 * Log memory usage and performance metrics
 */
function logPerformanceMetrics(startMark = 'app-start') {
  const mem = getMemoryInfo()
  const duration = getPerformanceDuration(startMark)

  logger.info(
    {
      runtimeMs: duration,
      heapUsedMB: mem.heapUsed,
      heapTotalMB: mem.heapTotal,
      rssMB: mem.rss
    },
    'Performance Metrics'
  )
}

module.exports = {
  logger,

  // Performance
  performanceMark,
  getPerformanceDuration,
  getMemoryInfo,
  logPerformanceMetrics,

  // Errors
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,

  // Logging
  logStartup
}
