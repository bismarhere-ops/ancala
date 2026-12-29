# Graph Report - ancala  (2026-12-29)

## Corpus Check
- 221 files · ~105,925 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 3, .woff2 3, .example 2)

## Summary
- 1624 nodes · 3956 edges · 92 communities (81 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 98 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e5d50937`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- trip-planner.tsx
- skyline.tsx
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
- requests.js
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
- ref_path
- program.tsx
- PostCSS config
- ESLint config
- Research review notes
- community.tsx
- server.js
- ridge.tsx
- api.ts
- skyline.test.mjs
- topo-map.tsx
- gallery.tsx
- react-dom
- trail.tsx
- archipelago-map.tsx
- CLAUDE.md
- .claude/CLAUDE.md
- cn
- home.tsx
- server.ts
- telemetry.ts
- trail-card.tsx
- team-board.tsx
- live-advisories.test.js
- (en)/trails/[slug]/telemetry/page.tsx
- ProgramPage
- (en)/telemetry/page.tsx
- trail-profile.tsx
- client.tsx
- RequestForm
- contribute.tsx
- Link
- dashboard.tsx
- @radix-ui/react-select
- plan-provider.tsx
- Button
- api.js
- team.test.js
- (en)/team/page.tsx
- conditions.ts
- vercel.json
- [...path].vercel.js
- @radix-ui/react-tabs
- tailwind-merge
- skip-build.sh

## God Nodes (most connected - your core abstractions)
1. `cn()` - 124 edges
2. `useT()` - 82 edges
3. `react` - 55 edges
4. `next` - 52 edges
5. `Link` - 45 edges
6. `useFormat()` - 38 edges
7. `Button` - 35 edges
8. `TrailPage()` - 34 edges
9. `Directory()` - 30 edges
10. `tFor()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Page()` --calls--> `CommunityPage()`  [EXTRACTED]
  web/app/(en)/community/page.tsx → web/components/pages/community.tsx
- `Page()` --calls--> `HomePage()`  [EXTRACTED]
  web/app/(en)/page.tsx → web/components/pages/home.tsx
- `Page()` --calls--> `TeamPage()`  [EXTRACTED]
  web/app/(en)/team/page.tsx → web/components/pages/team.tsx
- `Page()` --calls--> `TelemetryIndexPage()`  [EXTRACTED]
  web/app/(en)/telemetry/page.tsx → web/components/pages/telemetry.tsx
- `Page()` --calls--> `TrailsPage()`  [EXTRACTED]
  web/app/(en)/trails/page.tsx → web/components/pages/trails.tsx

## Import Cycles
- 2-file cycle: `server/db.js -> server/import-mountains.js -> server/db.js`

## Communities (92 total, 11 thin omitted)

### Community 0 - "trip-planner.tsx"
Cohesion: 0.30
Nodes (14): class-variance-authority, EmergencyPanel(), NATIONAL_EMERGENCY, usePlan(), addMinutes(), TripPlanner(), Badge(), BadgeProps (+6 more)

### Community 1 - "skyline.tsx"
Cohesion: 0.15
Nodes (15): search(), layout(), PICK_EVENT, r1(), Skyline(), STATE, wobble(), areaOf() (+7 more)

### Community 2 - "offline.ts"
Cohesion: 0.16
Nodes (22): OfflinePill(), assetUrls(), clearPacks(), downloadAllPacks(), worker(), fetchJsonCached(), fetchWithRetry(), freshestCached() (+14 more)

### Community 3 - "ref_path"
Cohesion: 0.06
Nodes (33): advisoryDays(), isActive(), assert, NOW, test, advPath, assert, fs (+25 more)

### Community 4 - "Mountain data import"
Cohesion: 0.07
Nodes (52): RFC-4180, seed(), ACCESS_STATUSES, buildProfile(), buildTrail(), checkAccessStatus(), clean(), CROWD_POPULARITY (+44 more)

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
Cohesion: 0.13
Nodes (22): ADVISORIES_PATH, buildAdvisory(), confidenceRank(), coord(), fs, generate(), haversineKm(), HOTSPOTS_PATH (+14 more)

### Community 15 - "Web dev tooling"
Cohesion: 0.12
Nodes (22): autoprefixer, eslint, eslint-config-next, postcss, @types/leaflet, @types/node, @types/react, @types/react-dom (+14 more)

### Community 16 - "Web UI libraries"
Cohesion: 0.09
Nodes (22): clsx, @radix-ui/react-checkbox, @radix-ui/react-dialog, @radix-ui/react-label, @radix-ui/react-progress, @radix-ui/react-separator, @radix-ui/react-slot, dependencies (+14 more)

### Community 17 - "Review findings: low"
Cohesion: 0.09
Nodes (22): Low, R38. No staleness handling: open-ended advisories never expire or show a verified date, and updatedAt is reset to boot time, R39. Uploads are written to disk before validation, never deleted on rejection, and have no global quota, R40. Weather cache is an unbounded Map keyed by caller-chosen coordinates (memory DoS, Open-Meteo quota burn), R41. Multer/busboy client errors become HTTP 500s, and raw internal messages are returned for 5xx, R42. data_reliability_tier column was added with no migration; a pre-existing DB crashes the server at boot, R43. An advisory with an unmatched trail slug is silently dropped at boot (danger closures included), and no test checks the shipped file, R44. Live grade is always '—' at hiking speeds: a 30-fix window can't span 40 m  — **Fixed (GPS tracker rewrite)** (+14 more)

### Community 18 - "translate.test.js"
Cohesion: 0.12
Nodes (22): BUILT, dict(), englishRecord(), FILE, fs, inLanguage(), KEEP, loadDictionary() (+14 more)

### Community 19 - "requests.js"
Cohesion: 0.10
Nodes (22): blank(), board(), createSchema, crypto, express, mapTracked(), mountainKey(), optional() (+14 more)

### Community 20 - "Daily sync workflow"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, jobs, sync, name, on, schedule (+11 more)

### Community 21 - "sos-button.tsx"
Cohesion: 0.16
Nodes (17): ImpactStats(), MetricCard(), OfflinePackPanel(), start(), SosButton(), CloseLabel(), DialogContent, DialogDescription (+9 more)

### Community 22 - "lib/advisories.js"
Cohesion: 0.13
Nodes (25): loadAdvisories(), fs, isIsoDate(), loadAdvisories(), parse(), readFile(), replaceAdvisories(), SEVERITIES (+17 more)

### Community 23 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "Mountain stories"
Cohesion: 0.15
Nodes (14): fs, isStr(), LIMITS, mapStory(), ORIGINS, readStories(), SECTIONS, assert (+6 more)

### Community 25 - "Submissions store (Neon)"
Cohesion: 0.16
Nodes (26): addReport(), addRequest(), addVolunteer(), asArray(), backend(), connect(), countReports(), countRequests() (+18 more)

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
Cohesion: 0.10
Nodes (25): TelemetryView(), useMediaQuery(), useNow(), useWaypoints(), bearingDeg(), deg(), distanceKm(), formatCoords() (+17 more)

### Community 30 - "root-shell.tsx"
Cohesion: 0.06
Nodes (25): Layout(), metadata, Layout(), metadata, BrandLockup(), BrandMark(), DevPreviewSwitcher(), display (+17 more)

### Community 31 - "cn"
Cohesion: 0.17
Nodes (22): CheckpointTable(), badge(), Status, ElevationProfile(), climbFraction(), ConditionBanners(), DemoBanner(), FieldHud() (+14 more)

### Community 32 - "trail-directory.tsx"
Cohesion: 0.12
Nodes (22): Chip(), Count(), DIFFICULTIES, DifficultyFilter, Directory(), islands(), DirectoryAtAddress(), FilterGroup() (+14 more)

### Community 33 - "types.ts"
Cohesion: 0.11
Nodes (22): AdvisoryText(), GROUND, SEVERITY, TYPE_LABEL, ACCESS_COPY, daysBetween(), STALE_AFTER_DAYS, AccessStatus (+14 more)

### Community 34 - "report-form.tsx"
Cohesion: 0.10
Nodes (24): @hookform/resolvers, react, react-hook-form, sonner, FormValues, ReportForm(), onSubmit(), schema (+16 more)

### Community 35 - "utils.ts"
Cohesion: 0.29
Nodes (3): fmtDuration(), formatMinutes(), twMerge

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
Cohesion: 0.07
Nodes (27): next, metadata, Page(), revalidate, metadata, revalidate, metadata, Page() (+19 more)

### Community 40 - "Deploy guide"
Cohesion: 0.18
Nodes (10): Closure notices without a deploy (Vercel and Netlify), Deploy (about 5 minutes), Deploying Forest Guardian to a public URL, Free-tier behaviour to expect, Netlify (about 5 minutes), Other hosts, Render, Updating the live site (+2 more)

### Community 41 - "Review findings: high"
Cohesion: 0.22
Nodes (9): High, R10. Pack download reports 'Packs saved' and OFFLINE READY even when most or all files failed  — **Fixed (offline packs rework)**, R3. Daily advisory sync commits with "[skip ci]", so Netlify never deploys the auto-generated volcano/fire advisories  — **Fixed (this commit)**, R4. GPS altitude noise is counted as climb, so 'ETA summit by your climb rate' comes out far too short  — **Fixed (GPS tracker rewrite)**, R5. Offline packs save page HTML without its JS/CSS chunks: the offline trail page never hydrates (SOS dead) and the telemetry page crashes  — **Fixed (offline packs rework)**, R6. Dashboard weather card shows the most popular trail's forecast, unlabelled, next to a planner for a different trail  — **Fixed (dashboard)**, R7. Public GET /api/reports returns every signed reporter's name and email  — **Fixed (this commit)**, R8. Advisory review agent has unrestricted Bash/WebFetch and a persisted write token on the unprotected production branch  — **Fixed (review agent locked down)** (+1 more)

### Community 42 - "checklists.tsx"
Cohesion: 0.15
Nodes (18): Checklists(), Checks(), lists, memory, NONE, read(), storageKey(), subscribe() (+10 more)

### Community 43 - "Review findings: critical"
Cohesion: 0.29
Nodes (6): Code review findings — Forest Guardian, Critical, Low severity, not checked, R1. Photo upload stores the client's file extension and serves .html/.svg from the site origin (stored XSS that can rewrite offline trail packs)  — **Fixed (this commit)**, R2. Offline lookup returns old precache/runtime copies instead of the freshly downloaded pack, so 'Update packs' has no effect offline  — **Fixed (offline packs rework)**, Rejected by verifiers

### Community 44 - "Tailwind setup"
Cohesion: 0.33
Nodes (5): tailwindcss, tailwindcss-animate, tailwindcss-animate@^1.0.7, tailwindcss@^3.4.14, config

### Community 45 - "Web scripts"
Cohesion: 0.25
Nodes (8): scripts, build, build:site, dev, lint, start, test, typecheck

### Community 46 - "ref_path"
Cohesion: 0.10
Nodes (17): config, path, ROOT, crypto, digest(), guessLimit, rateLimit, requireTeam() (+9 more)

### Community 47 - "program.tsx"
Cohesion: 0.28
Nodes (15): PILLARS, SCHEDULE, TeamPage(), TelemetryIndexPage(), TrailsPage(), listAllTrails(), Lang, Maybe (+7 more)

### Community 51 - "community.tsx"
Cohesion: 0.24
Nodes (10): CaptionedPhoto(), InstagramFeed(), Window, CommunityPage(), Separator, listReports(), cleanPermalink(), INSTAGRAM_ACCOUNT (+2 more)

### Community 52 - "server.js"
Cohesion: 0.09
Nodes (21): errorHandler(), HttpError, notFound(), { ZodError }, fileFilter(), express, { nanoid }, registerSchema (+13 more)

### Community 53 - "ridge.tsx"
Cohesion: 0.43
Nodes (4): RIDGES, Tree, TREELINE, TREES

### Community 55 - "api.ts"
Cohesion: 0.18
Nodes (14): baseUrl(), EMPTY_TRAIL_LIST, getImpact(), inLang(), listAdvisories(), listRequests(), listTrails(), NewRequest (+6 more)

### Community 56 - "skyline.test.mjs"
Cohesion: 0.07
Nodes (22): dicts, dir, files, ID, walk(), web, dir, { findPeak, toPeaks, closures } (+14 more)

### Community 57 - "topo-map.tsx"
Cohesion: 0.19
Nodes (11): leaflet, lucide-react, LayerKey, LAYERS, MapButton(), OWNERS, pinIcon(), TopoMap() (+3 more)

### Community 58 - "gallery.tsx"
Cohesion: 0.35
Nodes (7): PhotoCredit(), Gallery(), GalleryPhoto, LAYOUT, Viewer(), MountainStory(), SECTION_LABEL

### Community 59 - "react-dom"
Cohesion: 0.20
Nodes (6): react-dom, react-dom@18.3.1, zod@^3.23.8, engines, node, zod

### Community 60 - "trail.tsx"
Cohesion: 0.13
Nodes (25): generateMetadata(), Page(), Props, revalidate, generateMetadata(), Page(), Props, revalidate (+17 more)

### Community 61 - "archipelago-map.tsx"
Cohesion: 0.16
Nodes (16): ArchipelagoMap(), nearest(), Box, covers(), Pin, placeNames(), project(), useAnimatedViewBox() (+8 more)

### Community 64 - "cn"
Cohesion: 0.27
Nodes (13): CardDescription, CardFooter, SelectContent, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator (+5 more)

### Community 65 - "home.tsx"
Cohesion: 0.19
Nodes (13): Climb(), Point, seg(), Rise(), useArrival(), CHECKS, ClosedList(), COMMITMENTS (+5 more)

### Community 66 - "server.ts"
Cohesion: 0.60
Nodes (3): NotFound(), NotFound(), NotFoundPage()

### Community 67 - "telemetry.ts"
Cohesion: 0.27
Nodes (13): Shared, ascentProfile(), demoReadout(), elevationAt(), etaMinAt(), gradeAt(), kmAtAltitude(), known() (+5 more)

### Community 68 - "trail-card.tsx"
Cohesion: 0.22
Nodes (14): MountainArt(), ridge(), rng(), StatusBadge(), RISK_LABEL, TrailCard(), Inspector(), TrailRow() (+6 more)

### Community 69 - "team-board.tsx"
Cohesion: 0.16
Nodes (12): REQUEST_STATUS_LABEL, call(), Changes, Refused, remember(), remembered(), STATUSES, TeamBoard() (+4 more)

### Community 70 - "live-advisories.test.js"
Cohesion: 0.12
Nodes (12): assert, BUILT, file(), fs, http, notice(), os, path (+4 more)

### Community 71 - "(en)/trails/[slug]/telemetry/page.tsx"
Cohesion: 0.25
Nodes (11): generateMetadata(), Page(), Props, revalidate, generateMetadata(), Page(), Props, revalidate (+3 more)

### Community 72 - "ProgramPage"
Cohesion: 0.33
Nodes (6): Page(), metadata, Page(), revalidate, pageMeta(), ProgramPage()

### Community 73 - "(en)/telemetry/page.tsx"
Cohesion: 0.22
Nodes (7): metadata, Page(), revalidate, metadata, Page(), revalidate, pageMeta()

### Community 74 - "trail-profile.tsx"
Cohesion: 0.16
Nodes (13): fee(), Section(), TrailProfile(), isLowReliability(), Format, T, Vars, ALL_PREP_ITEMS (+5 more)

### Community 75 - "client.tsx"
Cohesion: 0.23
Nodes (11): ChromeGate(), CHOICES, LanguageSwitch(), choose(), texts(), isActive(), nav, SiteHeader() (+3 more)

### Community 76 - "RequestForm"
Cohesion: 0.19
Nodes (8): KnownTrail, RequestDesk(), alreadyHere(), RequestForm(), onSubmit(), sendRequest(), useMyRequests(), useLocalStorageState()

### Community 77 - "contribute.tsx"
Cohesion: 0.22
Nodes (11): metadata, Page(), revalidate, metadata, Page(), revalidate, ContributePage(), pageMeta() (+3 more)

### Community 78 - "Link"
Cohesion: 0.25
Nodes (11): Hero(), DOT, LABEL, pagePhoto(), PanelMountain, Panels(), open(), ViewTransitions (+3 more)

### Community 79 - "dashboard.tsx"
Cohesion: 0.24
Nodes (9): Page(), metadata, Page(), revalidate, DashboardPage(), pageMeta(), PhotoHero(), PlanWeather() (+1 more)

### Community 81 - "plan-provider.tsx"
Cohesion: 0.22
Nodes (9): Plan, PlanContext, PlanContextValue, PlanProvider(), useTrailDetail(), iconFor(), WeatherCard(), isPlannable() (+1 more)

### Community 82 - "Button"
Cohesion: 0.27
Nodes (9): RequestSteps(), Followed(), Found, RequestTracker(), onSubmit(), Button, ButtonProps, buttonVariants (+1 more)

### Community 83 - "api.js"
Cohesion: 0.20
Nodes (7): defaults, app, NEXT_REQ, NEXT_RES, express, outer, serverless

### Community 84 - "team.test.js"
Cohesion: 0.22
Nodes (6): assert, fs, os, path, test, tmpDir

### Community 85 - "(en)/team/page.tsx"
Cohesion: 0.22
Nodes (7): metadata, Page(), revalidate, metadata, Page(), revalidate, pageMeta()

### Community 86 - "conditions.ts"
Cohesion: 0.32
Nodes (6): conditionItems(), item(), MONTHS, monthsNamed(), RAINY, seasonMonths()

### Community 87 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, framework, ignoreCommand, installCommand, regions, $schema

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `next/core-web-vitals`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 717 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `report-form.tsx` to `trip-planner.tsx`, `skyline.tsx`, `offline.ts`, `Web dev tooling`, `Web UI libraries`, `sos-button.tsx`, `TelemetryView`, `root-shell.tsx`, `cn`, `trail-directory.tsx`, `types.ts`, `checklists.tsx`, `program.tsx`, `community.tsx`, `ridge.tsx`, `topo-map.tsx`, `gallery.tsx`, `archipelago-map.tsx`, `cn`, `home.tsx`, `team-board.tsx`, `(en)/trails/[slug]/telemetry/page.tsx`, `client.tsx`, `RequestForm`, `Link`, `dashboard.tsx`, `plan-provider.tsx`, `Button`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `skyline.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1471861471861472 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `Web dev tooling` to `skyline.test.mjs`, `ref_path`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `ref_path` be split into smaller, more focused modules?**
  _Cohesion score 0.05555555555555555 - nodes in this community are weakly interconnected._
- **Why does `useT()` connect `cn` to `trip-planner.tsx`, `skyline.tsx`, `offline.ts`, `sos-button.tsx`, `TelemetryView`, `trail-directory.tsx`, `types.ts`, `report-form.tsx`, `checklists.tsx`, `community.tsx`, `topo-map.tsx`, `gallery.tsx`, `trail.tsx`, `archipelago-map.tsx`, `cn`, `trail-card.tsx`, `team-board.tsx`, `client.tsx`, `RequestForm`, `Link`, `plan-provider.tsx`, `Button`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Mountain data import` be split into smaller, more focused modules?**
  _Cohesion score 0.06715063520871144 - nodes in this community are weakly interconnected._