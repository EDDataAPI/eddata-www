# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Switched domain, sitemap, Traefik rules, and CSP `connect-src` to `eddata.app`.
- Migrated `Dockerfile` to Debian 13 (`node:26-trixie-slim`) with `NODE_OPTIONS="--max-old-space-size=512"` for 8GB RAM servers.
- Updated GitHub Actions workflow to Node.js 26, latest action major versions, `npm audit`, and `aquasecurity/trivy-action@v0.36.0`.
- Upgraded Next.js to `^16.5.3`, React to `^19.3.1`, `@react-three/fiber` to `^9.8.2`, and all minor/patch dependencies.

### Security
- Resolved critical Next.js, PostCSS, Sharp, and transitive vulnerabilities via dependency upgrades and `npm audit fix`.

### Removed
- Removed Cloudflare Insights from CSP and Cloudflare cache purge job from CI workflow.
