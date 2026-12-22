# Graph Report - ancala  (2026-12-22)

## Corpus Check
- 135 files · ~66,938 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .example 2, .toml 1)

## Summary
- 1100 nodes · 2503 edges · 67 communities (55 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 67 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `14aadd6b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- report-form.tsx
- GPS telemetry view
- Offline packs & SOS
- API route tests
- Mountain data import
- Closure review agent
- API server & Netlify function
- CI pipeline
- Server dependencies
- Review findings: medium
- Volcano feed (MAGMA)
- Report photo uploads
- Trip planner & access
- Site header & layout
- Wildfire feed (satellite)
- Web dev tooling
- Web UI libraries
- Review findings: low
- Database, config & weather
- Trails API
- Daily sync workflow
- Web API client
- Advisory rules
- TypeScript config
- Mountain stories
- Submissions store (Neon)
- Render hosting config
- UI component config
- Project README
- Trails & dashboard pages
- Volunteers API & errors
- mountain-strip.tsx
- Trail directory & filters
- Advisory banner
- utils.ts
- Trail status & telemetry picker
- Report API tests
- Session handoff notes
- Server scripts
- cn
- Deploy guide
- Review findings: high
- Preparation checklist
- Review findings: critical
- Tailwind setup
- Web scripts
- @radix-ui/react-slot
- Next.js config
- PostCSS config
- ESLint config
- Research review notes
- Card
- Radix separator
- React DOM
- community/page.tsx
- react
- program/page.tsx
- Button
- topo-map.tsx
- impact.js
- mountain-story.tsx
- CLAUDE.md
- .claude/CLAUDE.md
- @radix-ui/react-progress
- @radix-ui/react-select
- zod@^3.23.8

## God Nodes (most connected - your core abstractions)
1. `cn()` - 105 edges
2. `react` - 41 edges
3. `Button` - 34 edges
4. `lucide-react` - 29 edges
5. `next` - 29 edges
6. `Medium` - 28 edges
7. `Card` - 26 edges
8. `TrailDetailPage()` - 24 edges
9. `CardContent` - 24 edges
10. `Low` - 22 edges

## Surprising Connections (you probably didn't know these)
- `CardFooter` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/card.tsx → web/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/dialog.tsx → web/lib/utils.ts
- `SelectLabel` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/select.tsx → web/lib/utils.ts
- `SelectSeparator` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/select.tsx → web/lib/utils.ts
- `Shared` --references--> `Trail`  [EXTRACTED]
  web/components/telemetry/telemetry-view.tsx → web/lib/types.ts

## Import Cycles
- 2-file cycle: `server/db.js -> server/import-mountains.js -> server/db.js`

## Communities (67 total, 12 thin omitted)

### Community 0 - "report-form.tsx"
Cohesion: 0.12
Nodes (29): AccessBanner(), FormValues, ReportForm(), onSubmit(), schema, TYPES, addMinutes(), TripPlanner() (+21 more)

### Community 1 - "GPS telemetry view"
Cohesion: 0.07
Nodes (40): metrics(), Shared, TelemetryView(), useMediaQuery(), useNow(), useWaypoints(), bearingDeg(), deg() (+32 more)

### Community 2 - "Offline packs & SOS"
Cohesion: 0.12
Nodes (31): OfflinePackPanel(), start(), SosButton(), DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay (+23 more)

### Community 3 - "API route tests"
Cohesion: 0.06
Nodes (30): assert, NOW, test, advPath, assert, fs, os, path (+22 more)

### Community 4 - "Mountain data import"
Cohesion: 0.13
Nodes (33): RFC-4180, seed(), ACCESS_STATUSES, buildProfile(), buildTrail(), checkAccessStatus(), clean(), CROWD_POPULARITY (+25 more)

### Community 5 - "Closure review agent"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, jobs, review, name, on, schedule (+26 more)

### Community 6 - "API server & Netlify function"
Cohesion: 0.11
Nodes (17): express@^4.21.0, express, express, listQuery, router, { z }, router, app (+9 more)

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

### Community 12 - "Trip planner & access"
Cohesion: 0.22
Nodes (9): Plan, PlanContext, PlanContextValue, PlanProvider(), useTrailDetail(), ACCESS_COPY, isPlannable(), AccessStatus (+1 more)

### Community 13 - "Site header & layout"
Cohesion: 0.21
Nodes (9): metadata, RootLayout(), viewport, ChromeGate(), DevPreviewSwitcher(), ServiceWorkerRegister(), SiteFooter(), Toaster() (+1 more)

### Community 14 - "Wildfire feed (satellite)"
Cohesion: 0.13
Nodes (22): ADVISORIES_PATH, buildAdvisory(), confidenceRank(), coord(), fs, generate(), haversineKm(), HOTSPOTS_PATH (+14 more)

### Community 15 - "Web dev tooling"
Cohesion: 0.12
Nodes (22): autoprefixer, eslint, eslint-config-next, postcss, @types/leaflet, @types/node, @types/react, @types/react-dom (+14 more)

### Community 16 - "Web UI libraries"
Cohesion: 0.09
Nodes (22): class-variance-authority, clsx, @hookform/resolvers, @radix-ui/react-checkbox, @radix-ui/react-dialog, @radix-ui/react-label, @radix-ui/react-tabs, react-hook-form (+14 more)

### Community 17 - "Review findings: low"
Cohesion: 0.09
Nodes (22): Low, R38. No staleness handling: open-ended advisories never expire or show a verified date, and updatedAt is reset to boot time, R39. Uploads are written to disk before validation, never deleted on rejection, and have no global quota, R40. Weather cache is an unbounded Map keyed by caller-chosen coordinates (memory DoS, Open-Meteo quota burn), R41. Multer/busboy client errors become HTTP 500s, and raw internal messages are returned for 5xx, R42. data_reliability_tier column was added with no migration; a pre-existing DB crashes the server at boot, R43. An advisory with an unmatched trail slug is silently dropped at boot (danger closures included), and no test checks the shipped file, R44. Live grade is always '—' at hiking speeds: a 30-fix window can't span 40 m  — **Fixed (GPS tracker rewrite)** (+14 more)

### Community 18 - "Database, config & weather"
Cohesion: 0.11
Nodes (12): config, path, ROOT, Database, fs, MIGRATIONS, path, cache (+4 more)

### Community 19 - "Trails API"
Cohesion: 0.12
Nodes (20): advisoryDays(), isActive(), coords(), express, highestSeverity(), listQuery, loadTrail(), mapAdvisory() (+12 more)

### Community 20 - "Daily sync workflow"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, jobs, sync, name, on, schedule (+11 more)

### Community 21 - "Web API client"
Cohesion: 0.18
Nodes (16): generateMetadata(), generateMetadata(), revalidate, TrailTelemetryPage(), baseUrl(), EMPTY_TRAIL_LIST, getTrail(), getWeather() (+8 more)

### Community 22 - "Advisory rules"
Cohesion: 0.23
Nodes (10): loadAdvisories(), fs, isIsoDate(), loadAdvisories(), readFile(), SEVERITIES, SEVERITY_RANK, STATUSES (+2 more)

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

### Community 29 - "Trails & dashboard pages"
Cohesion: 0.23
Nodes (11): DashboardPage(), metadata, revalidate, metadata, revalidate, TrailsPage(), usePlan(), PlanWeather() (+3 more)

### Community 30 - "Volunteers API & errors"
Cohesion: 0.18
Nodes (10): errorHandler(), HttpError, notFound(), { ZodError }, fileFilter(), express, { nanoid }, registerSchema (+2 more)

### Community 31 - "mountain-strip.tsx"
Cohesion: 0.32
Nodes (5): MountainStrip(), COVER_FOCUS, coverFocus(), VERIFIED_PHOTOS, VerifiedPhoto

### Community 32 - "Trail directory & filters"
Cohesion: 0.16
Nodes (17): ArchipelagoMap(), Legend(), project(), useAnimatedViewBox(), viewBoxFor(), Chip(), DifficultyFilter, FilterGroup() (+9 more)

### Community 33 - "Advisory banner"
Cohesion: 0.13
Nodes (18): AdvisoryBanner(), dateRange(), daysSince(), fmtDay(), SEVERITY_STYLE, sourceLabel(), STALE_AFTER_DAYS, TYPE_ICON (+10 more)

### Community 34 - "utils.ts"
Cohesion: 0.26
Nodes (17): revalidate, TrailDetailPage(), MountainArt(), ridge(), rng(), Stat(), TrailCard(), statLine() (+9 more)

### Community 35 - "Trail status & telemetry picker"
Cohesion: 0.24
Nodes (17): currentClosures(), fmtDate(), HomePage(), revalidate, metadata, revalidate, TelemetryIndexPage(), HomeMap() (+9 more)

### Community 36 - "Report API tests"
Cohesion: 0.20
Nodes (9): assert, fs, JPEG, multipart(), os, path, postMultipart(), test (+1 more)

### Community 37 - "Session handoff notes"
Cohesion: 0.20
Nodes (9): Confirmed findings, not yet fixed (2/2 verifiers each, most severe first), Decisions already made (do not relitigate), Done this session (verified), Gotchas / do-not-touch, In progress, Next action, Open decisions / blockers, Session Handoff — Forest Guardian: code review findings (+1 more)

### Community 38 - "Server scripts"
Cohesion: 0.20
Nodes (10): scripts, dev, reset-db, seed, seed:mountains, seed:mountains:dry, start, sync:volcano (+2 more)

### Community 39 - "cn"
Cohesion: 0.25
Nodes (17): CheckpointTable(), ElevationProfile(), climbFraction(), ConditionBanners(), DemoBanner(), FieldHud(), GpsHint(), ModeSwitch() (+9 more)

### Community 40 - "Deploy guide"
Cohesion: 0.22
Nodes (8): Deploy (about 5 minutes), Deploying Forest Guardian to a public URL, Free-tier behaviour to expect, Netlify (about 5 minutes), Other hosts, Render, Updating the live site, What each service does

### Community 41 - "Review findings: high"
Cohesion: 0.22
Nodes (9): High, R10. Pack download reports 'Packs saved' and OFFLINE READY even when most or all files failed  — **Fixed (offline packs rework)**, R3. Daily advisory sync commits with "[skip ci]", so Netlify never deploys the auto-generated volcano/fire advisories  — **Fixed (this commit)**, R4. GPS altitude noise is counted as climb, so 'ETA summit by your climb rate' comes out far too short  — **Fixed (GPS tracker rewrite)**, R5. Offline packs save page HTML without its JS/CSS chunks: the offline trail page never hydrates (SOS dead) and the telemetry page crashes  — **Fixed (offline packs rework)**, R6. Dashboard weather card shows the most popular trail's forecast, unlabelled, next to a planner for a different trail  — **Fixed (dashboard)**, R7. Public GET /api/reports returns every signed reporter's name and email  — **Fixed (this commit)**, R8. Advisory review agent has unrestricted Bash/WebFetch and a persisted write token on the unprotected production branch  — **Fixed (review agent locked down)** (+1 more)

### Community 42 - "Preparation checklist"
Cohesion: 0.25
Nodes (5): ALL_PREP_ITEMS, PREP_SECTIONS, PrepItem, PrepSection, Urgency

### Community 43 - "Review findings: critical"
Cohesion: 0.29
Nodes (6): Code review findings — Forest Guardian, Critical, Low severity, not checked, R1. Photo upload stores the client's file extension and serves .html/.svg from the site origin (stored XSS that can rewrite offline trail packs)  — **Fixed (this commit)**, R2. Offline lookup returns old precache/runtime copies instead of the freshly downloaded pack, so 'Update packs' has no effect offline  — **Fixed (offline packs rework)**, Rejected by verifiers

### Community 44 - "Tailwind setup"
Cohesion: 0.33
Nodes (5): tailwindcss, tailwindcss-animate, tailwindcss-animate@^1.0.7, tailwindcss@^3.4.14, config

### Community 45 - "Web scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, typecheck

### Community 46 - "@radix-ui/react-slot"
Cohesion: 0.33
Nodes (4): @radix-ui/react-slot, tailwind-merge, @radix-ui/react-slot@^1.1.0, tailwind-merge@^2.5.4

### Community 51 - "Card"
Cohesion: 0.26
Nodes (16): EmergencyPanel(), NATIONAL_EMERGENCY, Field(), formatFee(), ListField(), Section(), TrailProfile(), Card (+8 more)

### Community 55 - "community/page.tsx"
Cohesion: 0.18
Nodes (11): next, CommunityPage(), metadata, revalidate, CaptionedPhoto(), InstagramFeed(), PhotoHero(), Separator (+3 more)

### Community 56 - "react"
Cohesion: 0.22
Nodes (12): lucide-react, react, CheckGroup(), Checklists(), load(), storageKey(), Window, usePlanOptional() (+4 more)

### Community 57 - "program/page.tsx"
Cohesion: 0.21
Nodes (14): metadata, PILLARS, ProgramPage(), revalidate, SCHEDULE, ImpactStats(), MetricCard(), Badge() (+6 more)

### Community 58 - "Button"
Cohesion: 0.21
Nodes (12): NotFound(), BrandLockup(), BrandMark(), OfflinePill(), HeaderSearch(), isActive(), nav, SiteHeader() (+4 more)

### Community 59 - "topo-map.tsx"
Cohesion: 0.23
Nodes (9): leaflet, LayerKey, LAYERS, MapButton(), pinIcon(), TopoMap(), TopoMapProps, Coordinates (+1 more)

### Community 60 - "impact.js"
Cohesion: 0.22
Nodes (8): db, ACTIVE_VOLUNTEER_STATUSES, createMetricsReader(), MEASURED_METRICS, REPORTED_METRICS, express, readMetrics, router

### Community 61 - "mountain-story.tsx"
Cohesion: 0.31
Nodes (8): Gallery(), GalleryPhoto, Viewer(), MountainStory(), SECTION_LABEL, SectionTitle(), StoryFooter(), MountainStory

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `next/core-web-vitals`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 492 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `Trail directory & filters`, `GPS telemetry view`, `utils.ts`, `Trail status & telemetry picker`, `Offline packs & SOS`, `report-form.tsx`, `Site header & layout`, `Card`, `community/page.tsx`, `react`, `program/page.tsx`, `Button`, `topo-map.tsx`, `mountain-story.tsx`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `report-form.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11740890688259109 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `Trail directory & filters`, `report-form.tsx`, `Offline packs & SOS`, `GPS telemetry view`, `cn`, `Trip planner & access`, `Site header & layout`, `Web dev tooling`, `Web UI libraries`, `Card`, `mountain-story.tsx`, `Web API client`, `community/page.tsx`, `program/page.tsx`, `Button`, `topo-map.tsx`, `Trails & dashboard pages`, `mountain-strip.tsx`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `GPS telemetry view` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `react` to `report-form.tsx`, `Advisory banner`, `utils.ts`, `Trail status & telemetry picker`, `Offline packs & SOS`, `Trail directory & filters`, `cn`, `Trip planner & access`, `Site header & layout`, `Web dev tooling`, `Web UI libraries`, `Card`, `community/page.tsx`, `program/page.tsx`, `Button`, `topo-map.tsx`, `mountain-story.tsx`, `mountain-strip.tsx`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `Offline packs & SOS` be split into smaller, more focused modules?**
  _Cohesion score 0.1166429587482219 - nodes in this community are weakly interconnected._