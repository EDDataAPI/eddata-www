# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed (1.2.0)
- Replaced manual Prometheus text formatting in `pages/api/metrics.js` with `@prometheus-io/client` (`Registry`, `Counter`, `collectDefaultMetrics`).
- Replaced custom `console` timestamp monkey-patching in `lib/logger.js` with `pino` structured logging.
- Replaced vendored 1,212-line `lib/sfxr.js` with the maintained `jsfxr` package in `lib/sounds.js` and removed legacy ESLint overrides.

### Changed
- Switched domain, sitemap, Traefik rules, and CSP `connect-src` to `eddata.app`.
- Migrated `Dockerfile` to Debian 13 (`node:26-trixie-slim`) with `NODE_OPTIONS="--max-old-space-size=512"` for 8GB RAM servers.
- Updated GitHub Actions workflow to Node.js 26, latest action major versions, `npm audit`, and `aquasecurity/trivy-action@v0.36.0`.
- Upgraded Next.js to `^16.5.3`, React to `^19.3.1`, `@react-three/fiber` to `^9.8.2`, and all minor/patch dependencies.

### Security
- Fixed critical SSRF and allowlist-bypass vulnerability in `pages/api/proxy/[...path].js` (removed `'/'` empty-prefix bypass, added path-traversal & same-origin validation, 10s timeout, and strict domain CORS).
- Added strict Web Vitals input validation and `Cache-Control: no-store` to `pages/api/analytics.js`, `/api/health`, `/api/status`, and `/api/metrics`.
- Resolved critical Next.js, PostCSS, Sharp, Sentry, and transitive vulnerabilities via dependency upgrades (`@sentry/nextjs@^11.29.0`, `web-vitals@^6.2.3`, `@types/node@^26.6.12`, `@types/react@^19.3.4`, `@commitlint/*@^21.3.0`, `@testing-library/jest-dom@^8.0.0`).

### Removed
- Removed Cloudflare Insights from CSP and Cloudflare cache purge job from CI workflow.
