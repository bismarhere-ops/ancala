# Graph Report - ancala  (2026-12-28)

## Corpus Check
- 194 files · ~93,695 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 3, .woff2 3, .example 2)

## Summary
- 1422 nodes · 3439 edges · 81 communities (69 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d710bd98`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- program.tsx
- home.tsx
- offline.ts
- ref_node_assert
- Mountain data import
- Closure review agent
- db.js
- CI pipeline
- Server dependencies
- Review findings: medium
- client.tsx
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
- telemetry-view.tsx
- root-shell.tsx
- cn
- trail-directory.tsx
- types.ts
- report-form.tsx
- utils.ts
- Report API tests
- Session handoff notes
- Server scripts
- inBothLanguages
- Deploy guide
- Review findings: high
- checklists.tsx
- Review findings: critical
- Tailwind setup
- Web scripts
- plan-provider.tsx
- Next.js config
- PostCSS config
- ESLint config
- Research review notes
- community.tsx
- server.js
- mountain-story.tsx
- dashboard.tsx
- skyline.test.mjs
- zod@^3.23.8
- @radix-ui/react-label
- @radix-ui/react-separator
- trail.tsx
- makeFormat
- CLAUDE.md
- .claude/CLAUDE.md
- useFormat
- trail-profile.tsx
- server.ts
- archipelago-map.tsx
- next
- api.ts
- routes/advisories.test.js
- (en)/trails/[slug]/telemetry/page.tsx
- (en)/program/page.tsx
- (en)/telemetry/page.tsx
- conditions.ts
- volunteers.test.js
- api.js
- site-footer.tsx
- offline-pill.tsx
- clsx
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
- `Page()` --calls--> `CommunityPage()`  [EXTRACTED]
  web/app/(en)/community/page.tsx → web/components/pages/community.tsx
- `Page()` --calls--> `ProgramPage()`  [EXTRACTED]
  web/app/(en)/program/page.tsx → web/components/pages/program.tsx
- `Page()` --calls--> `TelemetryIndexPage()`  [EXTRACTED]
  web/app/(en)/telemetry/page.tsx → web/components/pages/telemetry.tsx
- `Page()` --calls--> `TrailPage()`  [EXTRACTED]
  web/app/(en)/trails/[slug]/page.tsx → web/components/pages/trail.tsx
- `Page()` --calls--> `TrailsPage()`  [EXTRACTED]
  web/app/(en)/trails/page.tsx → web/components/pages/trails.tsx

## Import Cycles
- 2-file cycle: `server/db.js -> server/import-mountains.js -> server/db.js`

## Communities (81 total, 12 thin omitted)

### Community 0 - "program.tsx"
Cohesion: 0.20
Nodes (19): EmergencyPanel(), NATIONAL_EMERGENCY, ImpactStats(), MetricCard(), PILLARS, ProgramPage(), SCHEDULE, PhotoHero() (+11 more)

### Community 1 - "home.tsx"
Cohesion: 0.08
Nodes (30): metadata, Page(), revalidate, metadata, Page(), revalidate, Climb(), Point (+22 more)

### Community 2 - "offline.ts"
Cohesion: 0.17
Nodes (19): start(), splitLocale(), assetUrls(), clearPacks(), downloadAllPacks(), worker(), fetchJsonCached(), fetchWithRetry() (+11 more)

### Community 3 - "ref_node_assert"
Cohesion: 0.11
Nodes (15): assert, fs, os, path, test, tmpDir, assert, fs (+7 more)

### Community 4 - "Mountain data import"
Cohesion: 0.06
Nodes (55): RFC-4180, seed(), ACCESS_STATUSES, buildProfile(), buildTrail(), checkAccessStatus(), clean(), CROWD_POPULARITY (+47 more)

### Community 5 - "Closure review agent"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, jobs, review, name, on, schedule (+26 more)

### Community 6 - "db.js"
Cohesion: 0.09
Nodes (18): express@^4.21.0, express, Database, db, fs, MIGRATIONS, path, ACTIVE_VOLUNTEER_STATUSES (+10 more)

### Community 7 - "CI pipeline"
Cohesion: 0.08
Nodes (28): name, runs-on, steps, concurrency, cancel-in-progress, group, API_BASE_URL, jobs (+20 more)

### Community 8 - "Server dependencies"
Cohesion: 0.09
Nodes (30): dependencies, better-sqlite3@^12.11.1, cors@^2.8.5, dotenv@^16.4.5, @electric-sql/pglite@0.5.16, express-rate-limit@^7.4.0, helmet@^7.1.0, multer@^1.4.5-lts.1 (+22 more)

### Community 9 - "Review findings: medium"
Cohesion: 0.07
Nodes (28): Medium, R11. Closed trails are shown as amber 'Warning'/'Advisory' on the map pin, in the Inspector and in the KPI, because only advisoryLevel is used  — **Fixed in af77005**, R12. Advisory date validator accepts non-ISO dates that the SQL/isActive window compares as text, so a danger closure can be silently hidden  — **Fixed (advisory dates)**, R13. Advisory windows use the UTC date, so a closure starting on a local Indonesian date is skipped for the first 7–9 hours  — **Fixed (advisory dates)**, R14. Unknown distance, time and elevation gain are stored as 0 and served/rendered as real values ('0.0 km', '0 m', '0 min', NaN% in demo)  — **Fixed (unknown values)**, R15. A saved plan for a trail that has since closed silently becomes another mountain, with no closure notice  — **Fixed (dashboard)**, R16. Walked distance never builds up: a too-small step is discarded but still becomes the new anchor  — **Fixed (GPS tracker rewrite)**, R17. Raung's final crater-rim traverse segment is silently dropped, so the planner timeline is 3 h short (+20 more)

### Community 10 - "client.tsx"
Cohesion: 0.13
Nodes (26): Pin, ChromeGate(), Hero(), DOT, LABEL, pagePhoto(), PanelMountain, Panels() (+18 more)

### Community 11 - "Report photo uploads"
Cohesion: 0.09
Nodes (22): config, path, ROOT, ALLOWED_EXT, ALLOWED_MIME, fs, hasImageSignature(), MIME_EXT (+14 more)

### Community 13 - "Fit check and news sweep — 24 Dec 2026"
Cohesion: 0.33
Nodes (5): Fit check and news sweep — 24 Dec 2026, Fit check: findings, Fixes applied (24 Dec 2026), News sweep: nothing new to change, Original suggestions

### Community 14 - "Wildfire feed (satellite)"
Cohesion: 0.14
Nodes (21): ADVISORIES_PATH, confidenceRank(), coord(), fs, generate(), haversineKm(), HOTSPOTS_PATH, matchHotspots() (+13 more)

### Community 15 - "Web dev tooling"
Cohesion: 0.12
Nodes (22): autoprefixer, eslint, eslint-config-next, postcss, @types/leaflet, @types/node, @types/react, @types/react-dom (+14 more)

### Community 16 - "Web UI libraries"
Cohesion: 0.10
Nodes (20): @radix-ui/react-checkbox, @radix-ui/react-progress, @radix-ui/react-slot, @radix-ui/react-tabs, react-dom, dependencies, class-variance-authority@^0.7.0, @hookform/resolvers@^3.9.0 (+12 more)

### Community 17 - "Review findings: low"
Cohesion: 0.09
Nodes (22): Low, R38. No staleness handling: open-ended advisories never expire or show a verified date, and updatedAt is reset to boot time, R39. Uploads are written to disk before validation, never deleted on rejection, and have no global quota, R40. Weather cache is an unbounded Map keyed by caller-chosen coordinates (memory DoS, Open-Meteo quota burn), R41. Multer/busboy client errors become HTTP 500s, and raw internal messages are returned for 5xx, R42. data_reliability_tier column was added with no migration; a pre-existing DB crashes the server at boot, R43. An advisory with an unmatched trail slug is silently dropped at boot (danger closures included), and no test checks the shipped file, R44. Live grade is always '—' at hiking speeds: a 30-fix window can't span 40 m  — **Fixed (GPS tracker rewrite)** (+14 more)

### Community 18 - "translate.test.js"
Cohesion: 0.13
Nodes (21): BUILT, dict(), englishRecord(), FILE, fs, inLanguage(), KEEP, loadDictionary() (+13 more)

### Community 19 - "Trails API"
Cohesion: 0.12
Nodes (21): SEVERITY_RANK, splitList(), coords(), express, highestSeverity(), listQuery, loadTrail(), mapAdvisory() (+13 more)

### Community 20 - "Daily sync workflow"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, jobs, sync, name, on, schedule (+11 more)

### Community 21 - "sos-button.tsx"
Cohesion: 0.23
Nodes (12): OfflinePackPanel(), SosButton(), CloseLabel(), DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay (+4 more)

### Community 22 - "lib/advisories.js"
Cohesion: 0.16
Nodes (15): loadAdvisories(), buildAdvisory(), advisoryDays(), fs, isActive(), isIsoDate(), loadAdvisories(), readFile() (+7 more)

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

### Community 29 - "telemetry-view.tsx"
Cohesion: 0.06
Nodes (52): leaflet, climbFraction(), metrics(), Shared, TelemetryView(), useBattery(), useMediaQuery(), useNow() (+44 more)

### Community 30 - "root-shell.tsx"
Cohesion: 0.14
Nodes (16): Layout(), metadata, Layout(), metadata, DevPreviewSwitcher(), display, RootShell(), sans (+8 more)

### Community 31 - "cn"
Cohesion: 0.19
Nodes (18): CheckpointTable(), badge(), Status, ElevationProfile(), ConditionBanners(), DemoBanner(), FieldHud(), GpsHint() (+10 more)

### Community 32 - "trail-directory.tsx"
Cohesion: 0.10
Nodes (33): search(), STATUS_COLOR, StatusBadge(), Chip(), Count(), DIFFICULTIES, DifficultyFilter, Directory() (+25 more)

### Community 33 - "types.ts"
Cohesion: 0.10
Nodes (23): AdvisoryBanner(), AdvisoryList(), AdvisoryText(), GROUND, SEVERITY, TYPE_LABEL, useToday(), daysBetween() (+15 more)

### Community 34 - "report-form.tsx"
Cohesion: 0.11
Nodes (31): class-variance-authority, @hookform/resolvers, react-hook-form, sonner, FormValues, ReportForm(), onSubmit(), schema (+23 more)

### Community 35 - "utils.ts"
Cohesion: 0.12
Nodes (10): lucide-react, @radix-ui/react-dialog, react, GalleryPhoto, LAYOUT, Window, TextareaProps, fmtDuration() (+2 more)

### Community 36 - "Report API tests"
Cohesion: 0.20
Nodes (9): assert, fs, JPEG, multipart(), os, path, postMultipart(), test (+1 more)

### Community 37 - "Session handoff notes"
Cohesion: 0.20
Nodes (9): Confirmed findings, not yet fixed (2/2 verifiers each, most severe first), Decisions already made (do not relitigate), Done this session (verified), Gotchas / do-not-touch, In progress, Next action, Open decisions / blockers, Session Handoff — Forest Guardian: code review findings (+1 more)

### Community 38 - "Server scripts"
Cohesion: 0.20
Nodes (10): scripts, dev, reset-db, seed, seed:mountains, seed:mountains:dry, start, sync:volcano (+2 more)

### Community 39 - "inBothLanguages"
Cohesion: 0.13
Nodes (17): metadata, Page(), revalidate, generateMetadata(), Page(), Props, revalidate, metadata (+9 more)

### Community 40 - "Deploy guide"
Cohesion: 0.22
Nodes (8): Deploy (about 5 minutes), Deploying Forest Guardian to a public URL, Free-tier behaviour to expect, Netlify (about 5 minutes), Other hosts, Render, Updating the live site, What each service does

### Community 41 - "Review findings: high"
Cohesion: 0.22
Nodes (9): High, R10. Pack download reports 'Packs saved' and OFFLINE READY even when most or all files failed  — **Fixed (offline packs rework)**, R3. Daily advisory sync commits with "[skip ci]", so Netlify never deploys the auto-generated volcano/fire advisories  — **Fixed (this commit)**, R4. GPS altitude noise is counted as climb, so 'ETA summit by your climb rate' comes out far too short  — **Fixed (GPS tracker rewrite)**, R5. Offline packs save page HTML without its JS/CSS chunks: the offline trail page never hydrates (SOS dead) and the telemetry page crashes  — **Fixed (offline packs rework)**, R6. Dashboard weather card shows the most popular trail's forecast, unlabelled, next to a planner for a different trail  — **Fixed (dashboard)**, R7. Public GET /api/reports returns every signed reporter's name and email  — **Fixed (this commit)**, R8. Advisory review agent has unrestricted Bash/WebFetch and a persisted write token on the unprotected production branch  — **Fixed (review agent locked down)** (+1 more)

### Community 42 - "checklists.tsx"
Cohesion: 0.16
Nodes (17): Checklists(), Checks(), lists, memory, NONE, read(), storageKey(), subscribe() (+9 more)

### Community 43 - "Review findings: critical"
Cohesion: 0.29
Nodes (6): Code review findings — Forest Guardian, Critical, Low severity, not checked, R1. Photo upload stores the client's file extension and serves .html/.svg from the site origin (stored XSS that can rewrite offline trail packs)  — **Fixed (this commit)**, R2. Offline lookup returns old precache/runtime copies instead of the freshly downloaded pack, so 'Update packs' has no effect offline  — **Fixed (offline packs rework)**, Rejected by verifiers

### Community 44 - "Tailwind setup"
Cohesion: 0.33
Nodes (5): tailwindcss, tailwindcss-animate, tailwindcss-animate@^1.0.7, tailwindcss@^3.4.14, config

### Community 45 - "Web scripts"
Cohesion: 0.25
Nodes (8): scripts, build, build:site, dev, lint, start, test, typecheck

### Community 46 - "plan-provider.tsx"
Cohesion: 0.33
Nodes (7): Plan, PlanContext, PlanContextValue, PlanProvider(), useTrailDetail(), isPlannable(), useLocalStorageState()

### Community 51 - "community.tsx"
Cohesion: 0.23
Nodes (12): CaptionedPhoto(), InstagramFeed(), CommunityPage(), Button, ButtonProps, buttonVariants, Separator, getFormat() (+4 more)

### Community 52 - "server.js"
Cohesion: 0.08
Nodes (23): errorHandler(), HttpError, notFound(), { ZodError }, fileFilter(), isServableUpload(), setUploadHeaders(), express (+15 more)

### Community 53 - "mountain-story.tsx"
Cohesion: 0.18
Nodes (11): PhotoCredit(), Gallery(), Viewer(), MountainStory(), SECTION_LABEL, Ridge(), RIDGES, Tree (+3 more)

### Community 55 - "dashboard.tsx"
Cohesion: 0.18
Nodes (17): metadata, Page(), revalidate, metadata, Page(), revalidate, DashboardPage(), pageMeta() (+9 more)

### Community 56 - "skyline.test.mjs"
Cohesion: 0.08
Nodes (17): dicts, dir, files, ID, walk(), web, dir, { findPeak, toPeaks, closures } (+9 more)

### Community 60 - "trail.tsx"
Cohesion: 0.23
Nodes (15): AccessBanner(), Notice(), Heading(), STATUS, TrailPage(), hasSeasonNotice(), SeasonNotice(), Points() (+7 more)

### Community 61 - "makeFormat"
Cohesion: 0.14
Nodes (5): LangProvider(), ID, makeFormat(), num(), IndonesianProvider()

### Community 64 - "useFormat"
Cohesion: 0.25
Nodes (12): MountainArt(), ridge(), rng(), RISK_LABEL, TrailCard(), TrailRow(), COVER_FOCUS, coverFocus() (+4 more)

### Community 65 - "trail-profile.tsx"
Cohesion: 0.17
Nodes (13): fee(), Section(), TrailProfile(), isLowReliability(), Format, Vars, ALL_PREP_ITEMS, PREP_SECTIONS (+5 more)

### Community 66 - "server.ts"
Cohesion: 0.28
Nodes (8): NotFound(), NotFound(), NotFoundPage(), pageMeta(), Lang, Maybe, tFor(), makeT()

### Community 67 - "archipelago-map.tsx"
Cohesion: 0.20
Nodes (10): ArchipelagoMap(), nearest(), Box, covers(), placeNames(), project(), useAnimatedViewBox(), View (+2 more)

### Community 68 - "next"
Cohesion: 0.13
Nodes (7): next, metadata, Page(), revalidate, metadata, Page(), revalidate

### Community 69 - "api.ts"
Cohesion: 0.23
Nodes (12): baseUrl(), EMPTY_TRAIL_LIST, getImpact(), getWeather(), inLang(), listAdvisories(), listReports(), listTrails() (+4 more)

### Community 70 - "routes/advisories.test.js"
Cohesion: 0.17
Nodes (9): advPath, assert, fs, os, path, test, tmpDir, http (+1 more)

### Community 71 - "(en)/trails/[slug]/telemetry/page.tsx"
Cohesion: 0.24
Nodes (10): generateMetadata(), Page(), Props, revalidate, generateMetadata(), Page(), Props, revalidate (+2 more)

### Community 72 - "(en)/program/page.tsx"
Cohesion: 0.22
Nodes (7): metadata, Page(), revalidate, metadata, Page(), revalidate, pageMeta()

### Community 73 - "(en)/telemetry/page.tsx"
Cohesion: 0.22
Nodes (7): metadata, Page(), revalidate, metadata, Page(), revalidate, pageMeta()

### Community 74 - "conditions.ts"
Cohesion: 0.31
Nodes (7): conditionItems(), conditionsFor(), item(), MONTHS, monthsNamed(), RAINY, seasonMonths()

### Community 75 - "volunteers.test.js"
Cohesion: 0.25
Nodes (6): assert, fs, os, path, test, tmpDir

### Community 76 - "api.js"
Cohesion: 0.33
Nodes (4): app, express, outer, serverless

### Community 77 - "site-footer.tsx"
Cohesion: 0.47
Nodes (4): BrandLockup(), BrandMark(), COLUMNS, LEAVE_NO_TRACE

### Community 78 - "offline-pill.tsx"
Cohesion: 0.60
Nodes (5): OfflinePill(), useOfflineSim(), useOfflineStore(), useOnline(), usePackMeta()

### Community 79 - "clsx"
Cohesion: 0.33
Nodes (4): clsx, tailwind-merge, clsx@^2.1.1, tailwind-merge@^2.5.4

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `next/core-web-vitals`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 623 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `utils.ts` to `program.tsx`, `home.tsx`, `offline.ts`, `client.tsx`, `Web dev tooling`, `Web UI libraries`, `sos-button.tsx`, `telemetry-view.tsx`, `root-shell.tsx`, `trail-directory.tsx`, `types.ts`, `report-form.tsx`, `checklists.tsx`, `plan-provider.tsx`, `community.tsx`, `mountain-story.tsx`, `dashboard.tsx`, `server.ts`, `archipelago-map.tsx`, `site-footer.tsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07716701902748414 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `program.tsx`, `home.tsx`, `client.tsx`, `Web dev tooling`, `Web UI libraries`, `telemetry-view.tsx`, `root-shell.tsx`, `cn`, `trail-directory.tsx`, `utils.ts`, `inBothLanguages`, `community.tsx`, `dashboard.tsx`, `trail.tsx`, `useFormat`, `server.ts`, `(en)/trails/[slug]/telemetry/page.tsx`, `(en)/program/page.tsx`, `(en)/telemetry/page.tsx`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `ref_node_assert` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `Web dev tooling` to `skyline.test.mjs`, `ref_node_assert`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Mountain data import` be split into smaller, more focused modules?**
  _Cohesion score 0.061955965181771634 - nodes in this community are weakly interconnected._