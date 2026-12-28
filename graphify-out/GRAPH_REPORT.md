# Graph Report - ancala  (2026-12-28)

## Corpus Check
- 195 files · ~94,014 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 3, .woff2 3, .example 2)

## Summary
- 1429 nodes · 3449 edges · 74 communities (63 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7de82492`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- trip-planner.tsx
- client.tsx
- offline.ts
- ref_path
- Mountain data import
- Closure review agent
- db.js
- CI pipeline
- Server dependencies
- Review findings: medium
- sync-volcano-advisories.js
- Report photo uploads
- fit-check.py
- Fit check and news sweep — 24 Dec 2026
- Wildfire feed (satellite)
- Web dev tooling
- Web UI libraries
- Review findings: low
- translate.test.js
- Trails API
- Daily sync workflow
- sos-button.tsx
- lib/advisories.js
- TypeScript config
- Mountain stories
- Submissions store (Neon)
- Render hosting config
- UI component config
- Project README
- TelemetryView
- root-shell.tsx
- cn
- trail-directory.tsx
- types.ts
- report-form.tsx
- utils.ts
- Report API tests
- Session handoff notes
- Server scripts
- next
- Deploy guide
- Review findings: high
- checklists.tsx
- Review findings: critical
- Tailwind setup
- Web scripts
- db.js
- Next.js config
- PostCSS config
- ESLint config
- Research review notes
- community.tsx
- volunteers.js
- ridge.tsx
- api.ts
- skyline.test.mjs
- topo-map.tsx
- gallery.tsx
- @radix-ui/react-separator
- trail.tsx
- makeFormat
- CLAUDE.md
- .claude/CLAUDE.md
- cn
- leaflet
- server.ts
- telemetry.ts
- @radix-ui/react-dialog
- @radix-ui/react-progress
- (en)/trails/[slug]/telemetry/page.tsx
- ProgramPage
- telemetry.tsx
- @radix-ui/react-select

## God Nodes (most connected - your core abstractions)
1. `cn()` - 116 edges
2. `useT()` - 74 edges
3. `react` - 51 edges
4. `next` - 46 edges
5. `Link` - 36 edges
6. `TrailPage()` - 34 edges
7. `useFormat()` - 34 edges
8. `Directory()` - 29 edges
9. `Button` - 28 edges
10. `Medium` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Pin` --references--> `TrailStatus`  [EXTRACTED]
  web/components/archipelago-map.tsx → web/lib/trail-status.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/dialog.tsx → web/lib/utils.ts
- `badge()` --calls--> `cn()`  [EXTRACTED]
  web/components/telemetry/checkpoint-table.tsx → web/lib/utils.ts
- `CardDescription` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/card.tsx → web/lib/utils.ts
- `CardFooter` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/card.tsx → web/lib/utils.ts

## Import Cycles
- 2-file cycle: `server/db.js -> server/import-mountains.js -> server/db.js`

## Communities (74 total, 11 thin omitted)

### Community 0 - "trip-planner.tsx"
Cohesion: 0.25
Nodes (15): AccessBanner(), EmergencyPanel(), NATIONAL_EMERGENCY, usePlan(), addMinutes(), TripPlanner(), CardContent, CardDescription (+7 more)

### Community 1 - "client.tsx"
Cohesion: 0.05
Nodes (63): metadata, Page(), revalidate, metadata, Page(), revalidate, BrandLockup(), BrandMark() (+55 more)

### Community 2 - "offline.ts"
Cohesion: 0.15
Nodes (21): start(), splitLocale(), assetUrls(), clearPacks(), downloadAllPacks(), worker(), fetchJsonCached(), fetchWithRetry() (+13 more)

### Community 3 - "ref_path"
Cohesion: 0.07
Nodes (27): advPath, assert, fs, os, path, test, tmpDir, http (+19 more)

### Community 4 - "Mountain data import"
Cohesion: 0.13
Nodes (33): RFC-4180, seed(), ACCESS_STATUSES, buildProfile(), buildTrail(), checkAccessStatus(), clean(), CROWD_POPULARITY (+25 more)

### Community 5 - "Closure review agent"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, jobs, review, name, on, schedule (+26 more)

### Community 6 - "db.js"
Cohesion: 0.08
Nodes (25): express@^4.21.0, express, db, ACTIVE_VOLUNTEER_STATUSES, createMetricsReader(), MEASURED_METRICS, REPORTED_METRICS, express (+17 more)

### Community 7 - "CI pipeline"
Cohesion: 0.08
Nodes (28): name, runs-on, steps, concurrency, cancel-in-progress, group, API_BASE_URL, jobs (+20 more)

### Community 8 - "Server dependencies"
Cohesion: 0.09
Nodes (28): dependencies, better-sqlite3@^12.11.1, cors@^2.8.5, dotenv@^16.4.5, @electric-sql/pglite@0.5.16, express-rate-limit@^7.4.0, helmet@^7.1.0, multer@^1.4.5-lts.1 (+20 more)

### Community 9 - "Review findings: medium"
Cohesion: 0.07
Nodes (28): Medium, R11. Closed trails are shown as amber 'Warning'/'Advisory' on the map pin, in the Inspector and in the KPI, because only advisoryLevel is used  — **Fixed in af77005**, R12. Advisory date validator accepts non-ISO dates that the SQL/isActive window compares as text, so a danger closure can be silently hidden  — **Fixed (advisory dates)**, R13. Advisory windows use the UTC date, so a closure starting on a local Indonesian date is skipped for the first 7–9 hours  — **Fixed (advisory dates)**, R14. Unknown distance, time and elevation gain are stored as 0 and served/rendered as real values ('0.0 km', '0 m', '0 min', NaN% in demo)  — **Fixed (unknown values)**, R15. A saved plan for a trail that has since closed silently becomes another mountain, with no closure notice  — **Fixed (dashboard)**, R16. Walked distance never builds up: a too-small step is discarded but still becomes the new anchor  — **Fixed (GPS tracker rewrite)**, R17. Raung's final crater-rim traverse segment is silently dropped, so the planner timeline is 3 h short (+20 more)

### Community 10 - "sync-volcano-advisories.js"
Cohesion: 0.11
Nodes (23): ADVISORIES_PATH, fetchLevels(), fs, generate(), jakartaDay(), knownSlugs(), LEVEL_ADVISORY, LEVELS_PATH (+15 more)

### Community 11 - "Report photo uploads"
Cohesion: 0.09
Nodes (23): nanoid@^3.3.7, nanoid, ALLOWED_EXT, ALLOWED_MIME, fs, hasImageSignature(), isServableUpload(), MIME_EXT (+15 more)

### Community 12 - "fit-check.py"
Cohesion: 0.13
Nodes (4): decide(), without_dates(), months_named(), season_months()

### Community 13 - "Fit check and news sweep — 24 Dec 2026"
Cohesion: 0.33
Nodes (5): Fit check and news sweep — 24 Dec 2026, Fit check: findings, Fixes applied (24 Dec 2026), News sweep: nothing new to change, Original suggestions

### Community 14 - "Wildfire feed (satellite)"
Cohesion: 0.14
Nodes (21): ADVISORIES_PATH, confidenceRank(), coord(), fs, generate(), haversineKm(), HOTSPOTS_PATH, matchHotspots() (+13 more)

### Community 15 - "Web dev tooling"
Cohesion: 0.13
Nodes (20): autoprefixer, eslint, eslint-config-next, postcss, @types/leaflet, @types/node, @types/react, @types/react-dom (+12 more)

### Community 16 - "Web UI libraries"
Cohesion: 0.09
Nodes (22): clsx, @radix-ui/react-checkbox, @radix-ui/react-label, @radix-ui/react-slot, @radix-ui/react-tabs, tailwind-merge, dependencies, class-variance-authority@^0.7.0 (+14 more)

### Community 17 - "Review findings: low"
Cohesion: 0.09
Nodes (22): Low, R38. No staleness handling: open-ended advisories never expire or show a verified date, and updatedAt is reset to boot time, R39. Uploads are written to disk before validation, never deleted on rejection, and have no global quota, R40. Weather cache is an unbounded Map keyed by caller-chosen coordinates (memory DoS, Open-Meteo quota burn), R41. Multer/busboy client errors become HTTP 500s, and raw internal messages are returned for 5xx, R42. data_reliability_tier column was added with no migration; a pre-existing DB crashes the server at boot, R43. An advisory with an unmatched trail slug is silently dropped at boot (danger closures included), and no test checks the shipped file, R44. Live grade is always '—' at hiking speeds: a 30-fix window can't span 40 m  — **Fixed (GPS tracker rewrite)** (+14 more)

### Community 18 - "translate.test.js"
Cohesion: 0.13
Nodes (21): BUILT, dict(), englishRecord(), FILE, fs, inLanguage(), KEEP, loadDictionary() (+13 more)

### Community 19 - "Trails API"
Cohesion: 0.13
Nodes (18): coords(), express, highestSeverity(), listQuery, loadTrail(), mapAdvisory(), mapProfile(), mapTrail() (+10 more)

### Community 20 - "Daily sync workflow"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, jobs, sync, name, on, schedule (+11 more)

### Community 21 - "sos-button.tsx"
Cohesion: 0.23
Nodes (13): lucide-react, OfflinePackPanel(), SosButton(), CloseLabel(), DialogContent, DialogDescription, DialogFooter(), DialogHeader() (+5 more)

### Community 22 - "lib/advisories.js"
Cohesion: 0.15
Nodes (16): loadAdvisories(), buildAdvisory(), advisoryDays(), fs, isActive(), isIsoDate(), loadAdvisories(), readFile() (+8 more)

### Community 23 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "Mountain stories"
Cohesion: 0.15
Nodes (14): fs, isStr(), LIMITS, mapStory(), ORIGINS, readStories(), SECTIONS, assert (+6 more)

### Community 25 - "Submissions store (Neon)"
Cohesion: 0.24
Nodes (16): addReport(), addVolunteer(), asArray(), backend(), connect(), countReports(), countVolunteers(), databaseUrl() (+8 more)

### Community 26 - "Render hosting config"
Cohesion: 0.12
Nodes (16): fromService, key, value, name, property, type, services, branch (+8 more)

### Community 27 - "UI component config"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 28 - "Project README"
Cohesion: 0.12
Nodes (16): API, Design notes, Forest Guardian, Frontend (`web/`), Health, Impact dashboard, Next steps, Project layout (+8 more)

### Community 29 - "TelemetryView"
Cohesion: 0.14
Nodes (18): TelemetryView(), useMediaQuery(), useNow(), useWaypoints(), distanceKm(), advance(), ALT_HYSTERESIS_M, emptyTrack() (+10 more)

### Community 30 - "root-shell.tsx"
Cohesion: 0.16
Nodes (15): Layout(), metadata, Layout(), metadata, DevPreviewSwitcher(), display, RootShell(), sans (+7 more)

### Community 31 - "cn"
Cohesion: 0.23
Nodes (21): CheckpointTable(), badge(), Status, climbFraction(), ConditionBanners(), DemoBanner(), FieldHud(), GpsHint() (+13 more)

### Community 32 - "trail-directory.tsx"
Cohesion: 0.06
Nodes (52): ArchipelagoMap(), nearest(), Box, covers(), Pin, placeNames(), project(), useAnimatedViewBox() (+44 more)

### Community 33 - "types.ts"
Cohesion: 0.07
Nodes (36): AdvisoryBanner(), AdvisoryList(), AdvisoryText(), GROUND, SEVERITY, TYPE_LABEL, useToday(), Plan (+28 more)

### Community 34 - "report-form.tsx"
Cohesion: 0.11
Nodes (26): @hookform/resolvers, react, react-hook-form, sonner, Checks(), FormValues, ReportForm(), onSubmit() (+18 more)

### Community 35 - "utils.ts"
Cohesion: 0.25
Nodes (4): fmtDuration(), formatMinutes(), riskColor(), twMerge

### Community 36 - "Report API tests"
Cohesion: 0.20
Nodes (9): assert, fs, JPEG, multipart(), os, path, postMultipart(), test (+1 more)

### Community 37 - "Session handoff notes"
Cohesion: 0.20
Nodes (9): Confirmed findings, not yet fixed (2/2 verifiers each, most severe first), Decisions already made (do not relitigate), Done this session (verified), Gotchas / do-not-touch, In progress, Next action, Open decisions / blockers, Session Handoff — Forest Guardian: code review findings (+1 more)

### Community 38 - "Server scripts"
Cohesion: 0.20
Nodes (10): scripts, dev, reset-db, seed, seed:mountains, seed:mountains:dry, start, sync:volcano (+2 more)

### Community 39 - "next"
Cohesion: 0.11
Nodes (18): next, metadata, revalidate, generateMetadata(), Page(), Props, revalidate, metadata (+10 more)

### Community 40 - "Deploy guide"
Cohesion: 0.22
Nodes (8): Deploy (about 5 minutes), Deploying Forest Guardian to a public URL, Free-tier behaviour to expect, Netlify (about 5 minutes), Other hosts, Render, Updating the live site, What each service does

### Community 41 - "Review findings: high"
Cohesion: 0.22
Nodes (9): High, R10. Pack download reports 'Packs saved' and OFFLINE READY even when most or all files failed  — **Fixed (offline packs rework)**, R3. Daily advisory sync commits with "[skip ci]", so Netlify never deploys the auto-generated volcano/fire advisories  — **Fixed (this commit)**, R4. GPS altitude noise is counted as climb, so 'ETA summit by your climb rate' comes out far too short  — **Fixed (GPS tracker rewrite)**, R5. Offline packs save page HTML without its JS/CSS chunks: the offline trail page never hydrates (SOS dead) and the telemetry page crashes  — **Fixed (offline packs rework)**, R6. Dashboard weather card shows the most popular trail's forecast, unlabelled, next to a planner for a different trail  — **Fixed (dashboard)**, R7. Public GET /api/reports returns every signed reporter's name and email  — **Fixed (this commit)**, R8. Advisory review agent has unrestricted Bash/WebFetch and a persisted write token on the unprotected production branch  — **Fixed (review agent locked down)** (+1 more)

### Community 42 - "checklists.tsx"
Cohesion: 0.08
Nodes (24): lists, memory, NONE, read(), storageKey(), subscribe(), Ticks, useTicks() (+16 more)

### Community 43 - "Review findings: critical"
Cohesion: 0.29
Nodes (6): Code review findings — Forest Guardian, Critical, Low severity, not checked, R1. Photo upload stores the client's file extension and serves .html/.svg from the site origin (stored XSS that can rewrite offline trail packs)  — **Fixed (this commit)**, R2. Offline lookup returns old precache/runtime copies instead of the freshly downloaded pack, so 'Update packs' has no effect offline  — **Fixed (offline packs rework)**, Rejected by verifiers

### Community 44 - "Tailwind setup"
Cohesion: 0.33
Nodes (5): tailwindcss, tailwindcss-animate, tailwindcss-animate@^1.0.7, tailwindcss@^3.4.14, config

### Community 45 - "Web scripts"
Cohesion: 0.25
Nodes (8): scripts, build, build:site, dev, lint, start, test, typecheck

### Community 46 - "db.js"
Cohesion: 0.11
Nodes (12): config, path, ROOT, Database, fs, MIGRATIONS, path, cache (+4 more)

### Community 51 - "community.tsx"
Cohesion: 0.14
Nodes (16): metadata, Page(), revalidate, metadata, Page(), revalidate, CaptionedPhoto(), InstagramFeed() (+8 more)

### Community 52 - "volunteers.js"
Cohesion: 0.18
Nodes (10): errorHandler(), HttpError, notFound(), { ZodError }, fileFilter(), express, { nanoid }, registerSchema (+2 more)

### Community 53 - "ridge.tsx"
Cohesion: 0.43
Nodes (4): RIDGES, Tree, TREELINE, TREES

### Community 55 - "api.ts"
Cohesion: 0.14
Nodes (20): metadata, Page(), revalidate, metadata, Page(), revalidate, DashboardPage(), pageMeta() (+12 more)

### Community 56 - "skyline.test.mjs"
Cohesion: 0.07
Nodes (22): typescript, at(), source, trail(), dicts, dir, files, ID (+14 more)

### Community 57 - "topo-map.tsx"
Cohesion: 0.13
Nodes (15): LayerKey, LAYERS, MapButton(), OWNERS, pinIcon(), TopoMap(), TopoMapProps, bearingDeg() (+7 more)

### Community 58 - "gallery.tsx"
Cohesion: 0.43
Nodes (5): PhotoCredit(), Gallery(), GalleryPhoto, LAYOUT, Viewer()

### Community 59 - "@radix-ui/react-separator"
Cohesion: 0.33
Nodes (4): @radix-ui/react-separator, react-dom, @radix-ui/react-separator@^1.1.0, react-dom@18.3.1

### Community 60 - "trail.tsx"
Cohesion: 0.16
Nodes (27): Notice(), Checklists(), ThisMonth(), MountainStory(), SECTION_LABEL, Heading(), STATUS, TrailPage() (+19 more)

### Community 61 - "makeFormat"
Cohesion: 0.13
Nodes (6): LangProvider(), ID, makeFormat(), num(), EnglishProvider(), IndonesianProvider()

### Community 64 - "cn"
Cohesion: 0.62
Nodes (6): SelectContent, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, cn()

### Community 66 - "server.ts"
Cohesion: 0.29
Nodes (6): NotFound(), NotFound(), NotFoundPage(), Lang, Format, Maybe

### Community 67 - "telemetry.ts"
Cohesion: 0.17
Nodes (15): ElevationProfile(), useSize(), ascentProfile(), demoReadout(), elevationAt(), etaMinAt(), fmtPace(), gradeAt() (+7 more)

### Community 71 - "(en)/trails/[slug]/telemetry/page.tsx"
Cohesion: 0.24
Nodes (12): generateMetadata(), Page(), Props, revalidate, generateMetadata(), Page(), Props, revalidate (+4 more)

### Community 72 - "ProgramPage"
Cohesion: 0.21
Nodes (13): class-variance-authority, Page(), Page(), ImpactStats(), MetricCard(), ProgramPage(), Badge(), BadgeProps (+5 more)

### Community 73 - "telemetry.tsx"
Cohesion: 0.15
Nodes (19): metadata, Page(), revalidate, metadata, Page(), revalidate, metadata, Page() (+11 more)

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `next/core-web-vitals`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 625 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `report-form.tsx` to `trip-planner.tsx`, `client.tsx`, `offline.ts`, `Web dev tooling`, `Web UI libraries`, `sos-button.tsx`, `TelemetryView`, `root-shell.tsx`, `cn`, `trail-directory.tsx`, `types.ts`, `checklists.tsx`, `community.tsx`, `ridge.tsx`, `topo-map.tsx`, `gallery.tsx`, `trail.tsx`, `cn`, `telemetry.ts`, `(en)/trails/[slug]/telemetry/page.tsx`, `ProgramPage`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `client.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05318352059925094 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `skyline.test.mjs` to `Web dev tooling`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Should `ref_path` be split into smaller, more focused modules?**
  _Cohesion score 0.06507936507936508 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `trail-directory.tsx`, `client.tsx`, `(en)/trails/[slug]/telemetry/page.tsx`, `telemetry.tsx`, `Web dev tooling`, `Web UI libraries`, `community.tsx`, `api.ts`, `gallery.tsx`, `trail.tsx`, `root-shell.tsx`, `cn`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Mountain data import` be split into smaller, more focused modules?**
  _Cohesion score 0.1253968253968254 - nodes in this community are weakly interconnected._