# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security
- Updated `dotenv` to `^18.0.10` and refreshed transitive dependencies in `package-lock.json` (`npm audit` = 0 vulnerabilities).

### Fixed (1.9.1)
- Resolved all remaining Microsoft Edge Tools `compat-api/css` warnings: removed unguarded `* { scrollbar-width: auto !important; }` in `css/index.css` (kept inside `@supports (scrollbar-width: auto)`), replaced `100dvh` with `100vh` in `css/components/header.css`, and replaced `text-wrap: pretty` and `:nth-child(... of .rc-table-row)` in `css/components/data-table.css`.

### Security & Fixed (1.9.0) — Deep Audit Hardening, Crash & Memory Leak Fixes
- **CRITICAL `/api/metrics` Auth Bypass Fix (`pages/api/metrics.js`):** Stopped trusting spoofable `X-Forwarded-For` headers; now strictly rejects proxied requests and verifies direct private/loopback `req.socket.remoteAddress`.
- **Proxy & Status Hardening (`pages/api/proxy/[...path].js`, `pages/api/status.js`):** Enforced safe `Content-Type` allowlist (`application/json` / `text/plain`), disabled caching (`no-store`) on non-2xx proxy responses, and stopped exposing internal Node.js version & heap/RSS telemetry on public `/api/status`.
- **Crash & Bug Fixes (`lib/utils/sytem-map-utils.js`, `lib/commodities.js`, `pages/fleetcarrier/cargo.js`, `pages/system/[[...slug]].js`, `pages/commodities/[[...slug]].js`, `pages/_app.js`, `lib/cache.js`, `components/input-with-autocomplete.js`):**
  - Escaped regex metacharacters in `system.systemName` (preventing `SyntaxError` crashes on systems like `BD+22 4939`) and fixed missing `.length` check.
  - Added 10-minute TTL to commodity price cache, cloned static commodity objects instead of mutating shared JSON, and defaulted numeric fields before profit/margin math (eliminating `NaN`/`Infinity`).
  - Fixed Fleet Carrier cargo aggregation (`+=` instead of no-op `+`) and removed full-page click-to-refetch.
  - Removed duplicate `getSystemImports()` IIFE on `/system`, added `Array.isArray` guards, fixed `/commodity/undefined` navigation, fixed `InputWithAutocomplete` event listener leak, fixed SVG click `className.includes` crash in `_app.js`, and fixed `deleteCache` `JSON.parse` bug.

### Changed (1.8.8)
- Restored the **Donate** button as a clean floating HUD button positioned above the bottom news ticker (`components/header.js`, `css/components/news-ticker.css`) so the live ticker runs completely unobstructed.
- Removed the last duplicate CSS property warnings in `css/components/header.css` and `css/index.css`.

### Changed (1.8.7)
- Removed the admin-only `REFRESH STATS` button on the Home page (`pages/index.js`, which always returned `401 Unauthorized` for public visitors) and replaced it with a clear *"Updated automatically every hour"* note under the timestamp.

### Fixed (1.8.6) — Full-Site 4-Eyes Audit & Polish
- **Bottom News Ticker (`components/header.js`, `css/components/news-ticker.css`):** Fixed `updateTicker()` to parse the live `{ hotTrades: [...] }` payload from `/v2/news/commodities` so market spreads scroll live in the footer bar again.
- **Zero-Overlap Donate Button (`components/header.js`, `pages/_app.js`):** Docked the **Donate** button cleanly inside the bottom news-ticker bar right next to the clock so it is always visible without overlapping `/api-docs` `TRY IT` buttons or the Home right sidebar.
- **Page Heading Icon Glitch (`css/elements/index.css`):** Removed the pale-peach `h1.heading--with-icon:after` triangle that clashed with page title icons.
- **Fleet Carriers & Raw IDs (`css/components/trading.css`, `lib/shipyard-catalog.js`, `pages/shipyard.js`, `pages/trading.js`):** Restyled Fleet Carrier docking badges to match the translucent HUD badge palette, added `Anaconda Mk II` (`anacondamkii`) ship metadata, formatted PascalCase station types (`Stronghold Carrier`, `Crater Outpost`), and formatted raw commodity slugs (`Periclase Dunite`, `Low Temperature Diamonds`).
- **Layout & Typos (`pages/downloads.js`, `pages/status.js`, `lib/commodities/commodity-categories.json`, `css/home.css`):** Wrapped `/downloads` and `/status` in `.ed-page` for consistent side margins, fixed the `"Extration"` → `"Extraction"` typo, and resolved all remaining CSS compatibility warnings (`-webkit-mask-*` in `css/home.css`, duplicate rules in `header.css`/`data-table.css`/`index.css`).

### Changed (1.8.5) — Home Commander Sidebar & Header Logo Polish
- Redesigned the Home left sidebar (`components/cmdr.js`) into two crisp `.ed-panel` HUD cards: a compact **Commander Card** (with `Profile →` link, credits, system + copy button, active ship, and carrier) and a compact **Nearest Services Card** (replacing the oversized legacy gradient table headers).
- Added clean left/right/bottom margins to the 3-column Home layout (`css/home.css`) so the Commander sidebar, Hot Trades, and right sidebar never touch the frame edges or overlap the floating Donate button.
- Adjusted `.header__logo h1 .icon` size and alignment in `css/components/header.css` so the wing emblem sits cleanly inside the `EDDATA` badge.

### Added (1.8.4) — Friendly Frontier Maintenance Auth Error Page
- Redesigned `/auth/error` (`pages/auth/error.js`) with the `.ed-page` / `.ed-panel` HUD layout and dedicated **Elite Dangerous Server Maintenance (HTTP 418)** messaging for Frontier's weekly Thursday tick.

### Fixed (1.8.3) — Live Browser QA Polish
- Fixed CSS compatibility and syntax diagnostics in `css/components/ed-ui.css`, `css/components/header.css`, `css/components/data-table.css`, `css/elements/dialog.css`, and `css/index.css` (`-webkit-backdrop-filter`, `aspect-ratio: auto`, `transition: none`, `transition: opacity 200ms`, removed empty ruleset & `xborder` typo).
- Fixed duplicate system names (`Owaha Owaha`) in `/mining`, `/shipyard`, and `/profile` by adding icon-only `copyValue` support to `components/copy-on-click.js`.
- Prevented the open Ship combobox dropdown on `/shipyard` from clipping before a search is run (`min-height: calc(100vh - 10rem)` and extra bottom padding on `.ed-page`).
- Stripped legacy angled `h2` banner styling from `.ed-card__title` and `.ed-panel__title` so card headers on `/discord`, `/about`, and `/cockpit` stay crisp and single-line.
- Formatted Home **Hot Trades** commodity names via `lib/commodities/commodities` (fixing raw slugs like `PERICLASEDUNITE`).

### Changed (1.8.2) — Compact Hot Trades Grid
- Redesigned the Home page **Hot Trades** widget (`pages/index.js`, `css/components/trading.css`) from oversized stacked blocks into a compact, scannable 2-column HUD grid with inline profit badges and tighter padding.

### Added (1.8.1) — Floating Donate Button & News Ticker Clock Fix
- Added a sleek, unobtrusive floating HUD **Donate** button (`.ed-donate-fab`, bottom-right above the news ticker linking to `https://donate.goover.dev`) in `pages/_app.js` and `css/components/ed-ui.css`.
- Fixed vertical clipping of the Elite Dangerous lore date (`31 DEC 3312`) inside the bottom-right `.news-ticker__clock` (`css/components/news-ticker.css`).

### Added (1.8.0) — Commander Profile & Synced Settings, Cleaner Header & Centered Side Margins
- **Commander Profile & Settings (`/profile`):** Added dedicated profile page (`pages/profile.js`) with live Frontier Commander overview (CMDR name, credits, current system, active ship with human-readable name, Fleet Carrier), 2-column synced settings (default reference system, preferred pad size, Fleet Carrier toggle, sound effects), curated 1-click HUD theme presets (*Classic Amber*, *Imperial Cyan*, *Federation Blue*, *Alliance Emerald*, *Crimson Tactical*) plus optional collapsible custom color fine-tuning, and Frontier cache/sign-out controls.
- **Account Preference Sync (`lib/preferences.js`, `pages/_app.js`):** Automatically syncs saved preferences with `eddata-auth` (`GET/PUT /auth/preferences`) when signed in, with seamless `localStorage` fallback.
- **Header Cleanup (`components/header.js`):** Removed cluttered Discord, API Docs, Donate, and floating color-picker Settings icons from the top bar; replaced them with a single clean **Commander Profile & Settings** (`/profile`) icon and active-route highlighting.
- **Consistent Side Margins (`css/components/ed-ui.css`, `css/layout.css`):** Constrained `.ed-page` to `max-width: 1200px` with responsive horizontal padding and added side breathing room to `.layout__content` so pages never stretch edge-to-edge.

### Added (1.7.1) — Dedicated Discord Bot Page & Clean About Redesign
- Added dedicated **`/discord`** page (`pages/discord.js`) with KPI summary, feature highlight cards, category filter tabs (`Trading`, `Mining & Systems`, `Ships & Services`, `Setup & Status`), live command search, and header navigation link.
- Completely redesigned **`/about`** (`components/about.js`, `pages/about.js`) into a clean, uncluttered HUD card layout (version KPI strip, 3 ecosystem cards linking to `/cockpit`, `/discord`, and `/api-docs`, structured link tiles, and compact legal/attribution panel) — removing the overloaded inline 16-command Discord table.
- Aligned **`/cockpit`** (`pages/cockpit.js`) with the shared `.ed-page` / `.ed-card-grid` HUD layout.

### Changed (1.7.0) — Global Typography Overhaul, Shipyard & Mining Redesign, Security Hardening
- **Global Typography & Layout Scale:** Normalized desktop root font size (`14px`–`16px` instead of `20px`–`24px`) in `css/responsive/desktop.css` and separated `Jura` display headings/labels from a clean readable sans-serif body/table font (`Inter` / system UI with normal weight & `tabular-nums`) in `css/elements/index.css` so pages, tables, and forms are no longer cramped.
- **Shipyard & Outfitting (`/shipyard`):** Replaced the native white `<datalist>` popup (which exposed raw internal EDDN IDs like `empire_eagle` / `python_nx`) with a custom dark-HUD `SearchableSelect` combobox (`components/searchable-select.js`) backed by a complete Elite Dangerous ship & module catalog (`lib/shipyard-catalog.js`) showing proper in-game ship names, manufacturers, landing pad sizes, roles, quick-pick popular ship pills, KPI summary cards, and copy-on-click system names.
- **Mining Hotspot Finder (`/mining`):** Reorganized the 8-field flat form into a structured `.ed-panel` with 1-click mining presets (`Platinum (Laser)`, `Monazite (Core)`, `Tritium (Carrier)`, etc.), primary/secondary filter rows, KPI summary strip, view switcher tabs (`Overview`, `Ring Hotspots`, `Best Sell Stations`), color-coded reserve/ring/pad/overlap badges, and copy-on-click system names.
- **Trading & Fleet Carriers (`/trading`, `/fleetcarriers`):** Unified filter bars into the shared `.ed-page` / `.ed-panel` HUD layout (`css/components/ed-ui.css`).

### Security (1.7.0)
- Added `SECURITY.md` and `.github/dependabot.yml` (npm, docker, github-actions).
- Hardened production `Dockerfile` (`apt-get upgrade -y` and stripped unused global `npm`/`corepack`/`yarn` binaries from the runtime stage to eliminate bundled `node-tar`/`glob`/`minimatch` Trivy CVEs).
- Configured `ignore-unfixed: true` on Trivy image scans in `.github/workflows/docker-publish.yml`.
- Added npm `overrides` for `css-what`, `domutils`, `glob`, `minimatch`, and `parse5` to resolve all Dependabot lockfile alerts (`npm audit` = 0 vulnerabilities).

### Added (1.6.0)
- Added dedicated **`/cockpit`** page showcasing **EDData Cockpit** (Pure-Rust Tauri v2 Windows companion app & second-screen HUD) with direct GitHub Releases download links.
- Added **EDData Cockpit** overview and complete **EDData Discord Bot** documentation (all 16 slash commands) inside the About / Info view (`components/about.js`), plus Live Grafana Metrics link.

### Changed (1.6.0)
- Promoted **🔥 Hot Trades** above Galnet News on the home page (`pages/index.js`) so live top trade spreads are immediately visible without scrolling past news articles.
- Suppressed noisy `npm notice` update banners during Docker builds via `ENV npm_config_update_notifier=false`.
- Removed obsolete manual `scripts/deploy.js`.

### Changed (1.5.4)
- Added human-readable Elite Dangerous ship & module display labels (`Python Mk II`, `Mandalay`, `5A Frame Shift Drive (SCO)`, etc.) in `pages/shipyard.js`.

### Fixed (1.5.3)
- Shortened search submit button labels and added horizontal padding (`padding: 0 1.25rem`) on `/mining`, `/trading`, and `/shipyard` so text never clips against the chamfered HUD button corners.

### Fixed (1.5.2)
- Read `estimatedSizeMB` in `pages/downloads.js` so disk space displays cleanly under `systems.db`, `stations.db`, and `trade.db`.

### Fixed (1.5.1)
- Styled `input[type='number']` in `css/components/trading.css` to match dark HUD text/select inputs across `/mining`, `/trading`, and `/shipyard`.
- Wrapped tables on `/mining`, `/shipyard`, `/trading` (Trade Loops), and `/system/[name]/rings` in the standard `rc-table data-table data-table--striped` container with `box-sizing: border-box` and `overflow-x: auto` to eliminate right-edge horizontal clipping and unstyled headers.
- Fixed `/downloads` database status sections to properly map `sizeMB` and `records` from `/v2/stats/database/size`.
- Formatted GalNet dates on `/news` to Elite Dangerous lore dates (`17 DEC 3312`) and formatted raw ring classes (`eRingClass_Metalic` → `Metallic`), minerals (`lowtemperaturediamond` → `Low Temperature Diamonds`, `opal` → `Void Opals`), and shipyard/outfitting labels.

### Added (1.5.0)
- Added `Max Sell Distance` filter to `/mining` (`pages/mining.js`) matching `eddata-api v1.6.4`.
- Added **Planetary Rings & Mining Hotspots** tab (`/system/[name]/rings`, `components/system/system-rings.js`).
- Added **A↔B Trade Loop Finder** to `/trading` (`pages/trading.js`) powered by `/v2/trade/loops`.
- Added **Shipyard & Outfitting Finder** (`/shipyard`, `pages/shipyard.js`) and header navigation link.

### Added (1.4.0)
- Added `/mining` (**Mining Hotspot Finder**) page (`pages/mining.js`) with mineral, reference system, max distance, ring type, reserve level, and minimum hotspot count filters alongside live top sell stations.
- Added Mining quick-access link in `components/header.js` (desktop toolbar & mobile menu).

### Fixed (1.3.8)
- Allowed private RFC1918/loopback IPs in `/api/metrics` so internal Docker Prometheus scrapes succeed even when Next.js sets `x-forwarded-for` to the container IP, while still returning `403 Forbidden` for public external traffic.

### Security (1.3.7)
- Restricted `/api/metrics` to internal Docker network scrapes (returns `403 Forbidden` when accessed externally via proxy).

### Fixed (1.3.6)
- Replaced deprecated `@-moz-document url-prefix()` with standard `@supports (-moz-appearance: none)` in `css/index.css` and cleaned empty rule in `css/overrides/firefox.css`.
- Fixed Jest test suite (`jest.config.js`, `jest.setup.js`, added `@testing-library/dom` devDependency, ignored `/e2e/` Playwright specs and `/.next/` standalone output).

### Security (1.3.5)
- Removed the publicly exposed debug page `pages/_test.js` and its sitemap exclusion.

### Changed (1.3.5)
- Removed orphaned `components/donate-button.js` (replaced by the native header Donate button).
- Removed unused dependencies (`@react-three/fiber`, `beasties`) and moved `cross-env` to `devDependencies`.

### Added (1.3.4)
- Added direct `OpenAPI 3.1 JSON` and `OpenAPI 3.1 YAML` buttons on `/api-docs` linking to `https://api.eddata.app/openapi.json` and `/openapi.yaml`.

### Fixed (1.3.3)
- Removed the `max-width: 45rem` cap on `.heading--with-underline` so `/about` and all full-width HUD pages span the entire viewport width cleanly.

### Fixed (1.3.2)
- Converted header search pill to a flexbox layout so the magnifying glass icon can never overlap the `"Search"` placeholder.
- Expanded `components/about.js` to full HUD width (`width: 100%`) so all 6 resource buttons sit on a single row on desktop.
- Guarded missing `systemName` on `/fleetcarriers` to render `Unknown` instead of linking to `/system/undefined`.

### Fixed (1.3.1)
- Fixed `.button` layout (`display: inline-flex`, `white-space: nowrap`) and header navigation flex row so buttons never wrap onto two lines.
- Expanded `/api-docs` and `/status` to full HUD width (`width: 100%`) and moved action buttons outside `.heading--with-underline` mask so `Refresh` & `Live Uptime Monitor` render at full contrast.
- Replaced floating `DonateButton` overlay with a native ED HUD Donate button directly in the header navigation bar linking to `https://donate.goover.dev`.
- Fixed header search input left-alignment and padding (`padding-left: 2.75rem`) so the magnifying glass icon never overlaps `"Search"`.

### Changed (1.3.0)
- Redesigned `/api-docs` in the Elite Dangerous HUD theme with category/search filters and an interactive "Try It" request runner + `curl` snippet per endpoint.
- Redesigned `/status` in the Elite Dangerous HUD theme, reconciled live database counts with cached stats, removed neon colors/emojis, and added a direct link to `https://status.eddata.app` (Uptime Kuma).
- Updated `DonateButton` to link directly to `https://donate.goover.dev` in ED HUD styling positioned cleanly above the bottom-right clock.
- Added the About page (`/about`) button to the desktop header bar, fixed Commodities nav links to `/commodities`, and expanded `components/about.js` with resource/support links.
- Formatted commodity display names on `/trading` using `lib/commodities/commodities` and added a clear empty-state message for Hot Trades.
- Updated `/downloads` to display live database size/table statistics from `/v2/stats/database/size` (eliminating `/v2/backup` 404) and fixed component count copy.

### Fixed (1.3.0)
- Fixed critical `/news` crash (`TypeError: Cannot read properties of undefined (reading 'replaceAll')`) by supporting `content`/`body`/`text` fields and guarding optional images/slugs.
- Fixed `POST /api/analytics` returning `400 Bad Request` on Next.js Web Vitals (`Next.js-hydration`, `Next.js-route-change-to-render`, `Next.js-render`).
- Fixed floating `"0"` text node on `/status` when `pointsOfInterest` is `0`.
- Fixed header search icon overlapping the `"Search"` placeholder text.
- Fixed typos (`occured` → `occurred` in `pages/500.js`, `ESDM` → `EDSM` in `components/about.js`).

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
