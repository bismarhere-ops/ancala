# Graph Report - ancala  (2026-12-24)

## Corpus Check
- 140 files · ~70,633 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 2, .toml 1)

## Summary
- 1138 nodes · 2569 edges · 63 communities (52 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 68 edges (avg confidence: 0.83)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5e575181`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [slug]/page.tsx
- use-gps.ts
- offline.ts
- API route tests
- Mountain data import
- Closure review agent
- server.js
- CI pipeline
- Server dependencies
- Review findings: medium
- Volcano feed (MAGMA)
- Report photo uploads
- fit-check.py
- Fit check and news sweep — 24 Dec 2026
- Wildfire feed (satellite)
- Web dev tooling
- Web UI libraries
- Review findings: low
- Database, config & weather
- Trails API
- Daily sync workflow
- cn
- lib/advisories.js
- TypeScript config
- Mountain stories
- Submissions store (Neon)
- Render hosting config
- UI component config
- Project README
- telemetry-view.tsx
- layout.tsx
- telemetry.ts
- types.ts
- advisory-banner.tsx
- report-form.tsx
- program/page.tsx
- Report API tests
- Session handoff notes
- Server scripts
- topo-map.tsx
- Deploy guide
- Review findings: high
- checklists.tsx
- Review findings: critical
- Tailwind setup
- Web scripts
- react
- Next.js config
- PostCSS config
- ESLint config
- Research review notes
- community/page.tsx
- volunteers.js
- mountain-story.tsx
- geo.ts
- ref_node_assert
- @radix-ui/react-slot
- @radix-ui/react-label
- @radix-ui/react-separator
- react-dom
- CLAUDE.md
- .claude/CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `cn()` - 107 edges
2. `react` - 41 edges
3. `Button` - 34 edges
4. `lucide-react` - 30 edges
5. `next` - 29 edges
6. `Medium` - 28 edges
7. `TrailDetailPage()` - 27 edges
8. `Card` - 26 edges
9. `CardContent` - 24 edges
10. `Checklists()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `knownSlugs()` --calls--> `parseRecords()`  [EXTRACTED]
  server/jobs/sync-volcano-advisories.js → server/lib/csv.js
- `rebuild()` --calls--> `validate()`  [EXTRACTED]
  server/jobs/sync-volcano-advisories.js → server/lib/advisories.js
- `trailCoords()` --calls--> `parseRecords()`  [EXTRACTED]
  server/jobs/sync-wildfire-advisories.js → server/lib/csv.js
- `buildAdvisory()` --calls--> `validate()`  [EXTRACTED]
  server/jobs/sync-wildfire-advisories.js → server/lib/advisories.js
- `today()` --calls--> `advisoryDays()`  [EXTRACTED]
  server/routes/trails.js → server/lib/advisories.js

## Import Cycles
- 2-file cycle: `server/db.js -> server/import-mountains.js -> server/db.js`

## Communities (63 total, 11 thin omitted)

### Community 0 - "[slug]/page.tsx"
Cohesion: 0.24
Nodes (22): CommunityPage(), ProgramPage(), revalidate, TrailDetailPage(), EmergencyPanel(), NATIONAL_EMERGENCY, hasSeasonNotice(), SeasonNotice() (+14 more)

### Community 1 - "use-gps.ts"
Cohesion: 0.21
Nodes (11): advance(), ALT_HYSTERESIS_M, emptyTrack(), MAX_ACCURACY_M, MAX_ALT_ACCURACY_M, median(), TrackFix, TrackState (+3 more)

### Community 2 - "offline.ts"
Cohesion: 0.16
Nodes (22): start(), OfflinePill(), assetUrls(), clearPacks(), downloadAllPacks(), worker(), fetchJsonCached(), fetchWithRetry() (+14 more)

### Community 3 - "API route tests"
Cohesion: 0.07
Nodes (27): advPath, assert, fs, os, path, test, tmpDir, http (+19 more)

### Community 4 - "Mountain data import"
Cohesion: 0.13
Nodes (33): RFC-4180, seed(), ACCESS_STATUSES, buildProfile(), buildTrail(), checkAccessStatus(), clean(), CROWD_POPULARITY (+25 more)

### Community 5 - "Closure review agent"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, jobs, review, name, on, schedule (+26 more)

### Community 6 - "server.js"
Cohesion: 0.10
Nodes (20): express@^4.21.0, express, ACTIVE_VOLUNTEER_STATUSES, createMetricsReader(), MEASURED_METRICS, REPORTED_METRICS, express, readMetrics (+12 more)

### Community 7 - "CI pipeline"
Cohesion: 0.08
Nodes (28): name, runs-on, steps, concurrency, cancel-in-progress, group, API_BASE_URL, jobs (+20 more)

### Community 8 - "Server dependencies"
Cohesion: 0.09
Nodes (28): dependencies, better-sqlite3@^12.11.1, cors@^2.8.5, dotenv@^16.4.5, @electric-sql/pglite@0.5.16, express-rate-limit@^7.4.0, helmet@^7.1.0, multer@^1.4.5-lts.1 (+20 more)

### Community 9 - "Review findings: medium"
Cohesion: 0.07
Nodes (28): Medium, R11. Closed trails are shown as amber 'Warning'/'Advisory' on the map pin, in the Inspector and in the KPI, because only advisoryLevel is used  — **Fixed in af77005**, R12. Advisory date validator accepts non-ISO dates that the SQL/isActive window compares as text, so a danger closure can be silently hidden  — **Fixed (advisory dates)**, R13. Advisory windows use the UTC date, so a closure starting on a local Indonesian date is skipped for the first 7–9 hours  — **Fixed (advisory dates)**, R14. Unknown distance, time and elevation gain are stored as 0 and served/rendered as real values ('0.0 km', '0 m', '0 min', NaN% in demo)  — **Fixed (unknown values)**, R15. A saved plan for a trail that has since closed silently becomes another mountain, with no closure notice  — **Fixed (dashboard)**, R16. Walked distance never builds up: a too-small step is discarded but still becomes the new anchor  — **Fixed (GPS tracker rewrite)**, R17. Raung's final crater-rim traverse segment is silently dropped, so the planner timeline is 3 h short (+20 more)

### Community 10 - "Volcano feed (MAGMA)"
Cohesion: 0.11
Nodes (23): ADVISORIES_PATH, fetchLevels(), fs, generate(), jakartaDay(), knownSlugs(), LEVEL_ADVISORY, LEVELS_PATH (+15 more)

### Community 11 - "Report photo uploads"
Cohesion: 0.09
Nodes (23): nanoid@^3.3.7, nanoid, ALLOWED_EXT, ALLOWED_MIME, fs, hasImageSignature(), isServableUpload(), MIME_EXT (+15 more)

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
Nodes (22): clsx, @radix-ui/react-checkbox, @radix-ui/react-dialog, @radix-ui/react-progress, @radix-ui/react-select, @radix-ui/react-tabs, tailwind-merge, dependencies (+14 more)

### Community 17 - "Review findings: low"
Cohesion: 0.09
Nodes (22): Low, R38. No staleness handling: open-ended advisories never expire or show a verified date, and updatedAt is reset to boot time, R39. Uploads are written to disk before validation, never deleted on rejection, and have no global quota, R40. Weather cache is an unbounded Map keyed by caller-chosen coordinates (memory DoS, Open-Meteo quota burn), R41. Multer/busboy client errors become HTTP 500s, and raw internal messages are returned for 5xx, R42. data_reliability_tier column was added with no migration; a pre-existing DB crashes the server at boot, R43. An advisory with an unmatched trail slug is silently dropped at boot (danger closures included), and no test checks the shipped file, R44. Live grade is always '—' at hiking speeds: a 30-fix window can't span 40 m  — **Fixed (GPS tracker rewrite)** (+14 more)

### Community 18 - "Database, config & weather"
Cohesion: 0.11
Nodes (12): config, path, ROOT, Database, fs, MIGRATIONS, path, cache (+4 more)

### Community 19 - "Trails API"
Cohesion: 0.13
Nodes (18): coords(), express, highestSeverity(), listQuery, loadTrail(), mapAdvisory(), mapProfile(), mapTrail() (+10 more)

### Community 20 - "Daily sync workflow"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, jobs, sync, name, on, schedule (+11 more)

### Community 21 - "cn"
Cohesion: 0.16
Nodes (24): NotFound(), OfflinePackPanel(), HeaderSearch(), isActive(), nav, SiteHeader(), SosButton(), Button (+16 more)

### Community 22 - "lib/advisories.js"
Cohesion: 0.12
Nodes (20): db, loadAdvisories(), advisoryDays(), fs, isActive(), isIsoDate(), loadAdvisories(), readFile() (+12 more)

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
Nodes (15): API, Design notes, Forest Guardian, Frontend (`web/`), Health, Impact dashboard, Next steps, Project layout (+7 more)

### Community 29 - "telemetry-view.tsx"
Cohesion: 0.14
Nodes (26): CheckpointTable(), climbFraction(), ConditionBanners(), DemoBanner(), FieldHud(), GpsHint(), metrics(), ModeSwitch() (+18 more)

### Community 30 - "layout.tsx"
Cohesion: 0.18
Nodes (11): metadata, RootLayout(), viewport, BrandLockup(), BrandMark(), ChromeGate(), DevPreviewSwitcher(), ServiceWorkerRegister() (+3 more)

### Community 31 - "telemetry.ts"
Cohesion: 0.20
Nodes (13): ElevationProfile(), ascentProfile(), demoReadout(), elevationAt(), etaMinAt(), gradeAt(), kmAtAltitude(), known() (+5 more)

### Community 32 - "types.ts"
Cohesion: 0.05
Nodes (85): next, currentClosures(), fmtDate(), HomePage(), revalidate, metadata, revalidate, TelemetryIndexPage() (+77 more)

### Community 33 - "advisory-banner.tsx"
Cohesion: 0.22
Nodes (11): AdvisoryBanner(), dateRange(), daysSince(), fmtDay(), SEVERITY_STYLE, sourceLabel(), STALE_AFTER_DAYS, TYPE_ICON (+3 more)

### Community 34 - "report-form.tsx"
Cohesion: 0.11
Nodes (31): class-variance-authority, @hookform/resolvers, react-hook-form, sonner, AccessBanner(), FormValues, ReportForm(), onSubmit() (+23 more)

### Community 35 - "program/page.tsx"
Cohesion: 0.19
Nodes (11): metadata, PILLARS, revalidate, SCHEDULE, ImpactStats(), MetricCard(), PhotoHero(), BadgeProps (+3 more)

### Community 36 - "Report API tests"
Cohesion: 0.20
Nodes (9): assert, fs, JPEG, multipart(), os, path, postMultipart(), test (+1 more)

### Community 37 - "Session handoff notes"
Cohesion: 0.20
Nodes (9): Confirmed findings, not yet fixed (2/2 verifiers each, most severe first), Decisions already made (do not relitigate), Done this session (verified), Gotchas / do-not-touch, In progress, Next action, Open decisions / blockers, Session Handoff — Forest Guardian: code review findings (+1 more)

### Community 38 - "Server scripts"
Cohesion: 0.20
Nodes (10): scripts, dev, reset-db, seed, seed:mountains, seed:mountains:dry, start, sync:volcano (+2 more)

### Community 39 - "topo-map.tsx"
Cohesion: 0.23
Nodes (9): leaflet, LayerKey, LAYERS, MapButton(), pinIcon(), TopoMap(), TopoMapProps, Coordinates (+1 more)

### Community 40 - "Deploy guide"
Cohesion: 0.22
Nodes (8): Deploy (about 5 minutes), Deploying Forest Guardian to a public URL, Free-tier behaviour to expect, Netlify (about 5 minutes), Other hosts, Render, Updating the live site, What each service does

### Community 41 - "Review findings: high"
Cohesion: 0.22
Nodes (9): High, R10. Pack download reports 'Packs saved' and OFFLINE READY even when most or all files failed  — **Fixed (offline packs rework)**, R3. Daily advisory sync commits with "[skip ci]", so Netlify never deploys the auto-generated volcano/fire advisories  — **Fixed (this commit)**, R4. GPS altitude noise is counted as climb, so 'ETA summit by your climb rate' comes out far too short  — **Fixed (GPS tracker rewrite)**, R5. Offline packs save page HTML without its JS/CSS chunks: the offline trail page never hydrates (SOS dead) and the telemetry page crashes  — **Fixed (offline packs rework)**, R6. Dashboard weather card shows the most popular trail's forecast, unlabelled, next to a planner for a different trail  — **Fixed (dashboard)**, R7. Public GET /api/reports returns every signed reporter's name and email  — **Fixed (this commit)**, R8. Advisory review agent has unrestricted Bash/WebFetch and a persisted write token on the unprotected production branch  — **Fixed (review agent locked down)** (+1 more)

### Community 42 - "checklists.tsx"
Cohesion: 0.11
Nodes (22): CheckGroup(), Checklists(), load(), storageKey(), usePlanOptional(), Checkbox, TabsContent, TabsList (+14 more)

### Community 43 - "Review findings: critical"
Cohesion: 0.29
Nodes (6): Code review findings — Forest Guardian, Critical, Low severity, not checked, R1. Photo upload stores the client's file extension and serves .html/.svg from the site origin (stored XSS that can rewrite offline trail packs)  — **Fixed (this commit)**, R2. Offline lookup returns old precache/runtime copies instead of the freshly downloaded pack, so 'Update packs' has no effect offline  — **Fixed (offline packs rework)**, Rejected by verifiers

### Community 44 - "Tailwind setup"
Cohesion: 0.33
Nodes (5): tailwindcss, tailwindcss-animate, tailwindcss-animate@^1.0.7, tailwindcss@^3.4.14, config

### Community 45 - "Web scripts"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 46 - "react"
Cohesion: 0.19
Nodes (14): react, DashboardPage(), metadata, revalidate, Plan, PlanContext, PlanContextValue, PlanProvider() (+6 more)

### Community 51 - "community/page.tsx"
Cohesion: 0.19
Nodes (10): lucide-react, metadata, revalidate, CaptionedPhoto(), InstagramFeed(), Window, listReports(), cleanPermalink() (+2 more)

### Community 52 - "volunteers.js"
Cohesion: 0.18
Nodes (10): errorHandler(), HttpError, notFound(), { ZodError }, fileFilter(), express, { nanoid }, registerSchema (+2 more)

### Community 53 - "mountain-story.tsx"
Cohesion: 0.31
Nodes (8): Gallery(), GalleryPhoto, Viewer(), MountainStory(), SECTION_LABEL, SectionTitle(), StoryFooter(), MountainStory

### Community 55 - "geo.ts"
Cohesion: 0.31
Nodes (7): bearingDeg(), compassPoint(), deg(), formatCoords(), POINTS, rad(), toDms()

### Community 56 - "ref_node_assert"
Cohesion: 0.33
Nodes (3): at(), source, trail()

### Community 57 - "@radix-ui/react-slot"
Cohesion: 0.33
Nodes (4): @radix-ui/react-slot, @radix-ui/react-slot@^1.1.0, zod@^3.23.8, zod

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `next/core-web-vitals`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 512 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `types.ts`, `[slug]/page.tsx`, `report-form.tsx`, `program/page.tsx`, `offline.ts`, `use-gps.ts`, `topo-map.tsx`, `checklists.tsx`, `Web dev tooling`, `Web UI libraries`, `community/page.tsx`, `mountain-story.tsx`, `cn`, `telemetry-view.tsx`, `layout.tsx`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API route tests` be split into smaller, more focused modules?**
  _Cohesion score 0.06970128022759602 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `community/page.tsx` to `types.ts`, `[slug]/page.tsx`, `advisory-banner.tsx`, `program/page.tsx`, `report-form.tsx`, `topo-map.tsx`, `checklists.tsx`, `Web dev tooling`, `Web UI libraries`, `mountain-story.tsx`, `cn`, `telemetry-view.tsx`, `layout.tsx`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `Mountain data import` be split into smaller, more focused modules?**
  _Cohesion score 0.1253968253968254 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `Web dev tooling` to `ref_node_assert`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Closure review agent` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._