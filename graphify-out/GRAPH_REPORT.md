# Graph Report - ancala  (2026-12-29)

## Corpus Check
- 235 files · ~114,517 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 3, .woff2 3, .example 2)

## Summary
- 1733 nodes · 4320 edges · 78 communities (66 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8adad4e7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- trip-planner.tsx
- home.tsx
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
- cn
- lib/advisories.js
- TypeScript config
- Mountain stories
- Submissions store (Neon)
- Render hosting config
- UI component config
- Project README
- telemetry-view.tsx
- root-shell.tsx
- trails.js
- trail-directory.tsx
- advisory-banner.tsx
- react
- utils.ts
- trip-planner.tsx
- Session handoff notes
- Server scripts
- reports.test.js
- Deploy guide
- Review findings: high
- checklists.tsx
- Review findings: critical
- Tailwind setup
- Web scripts
- middleware/team.js
- @radix-ui/react-label
- PostCSS config
- ESLint config
- Research review notes
- community.tsx
- volunteers.js
- ridge.tsx
- types.ts
- skyline.test.mjs
- @radix-ui/react-checkbox
- gallery.tsx
- @radix-ui/react-tabs
- client.tsx
- @radix-ui/react-select
- CLAUDE.md
- .claude/CLAUDE.md
- @radix-ui/react-separator
- server.ts
- trail-card.tsx
- useT
- live-advisories.test.js
- next
- next
- trail-profile.tsx
- plan-provider.tsx
- api.js
- team.test.js
- vercel.json
- [...path].vercel.js
- skip-build.sh

## God Nodes (most connected - your core abstractions)
1. `cn()` - 130 edges
2. `useT()` - 95 edges
3. `react` - 61 edges
4. `next` - 52 edges
5. `Link` - 47 edges
6. `Button` - 44 edges
7. `useFormat()` - 42 edges
8. `TrailPage()` - 34 edges
9. `Directory()` - 30 edges
10. `getT()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `NewRequest` --references--> `Lang`  [EXTRACTED]
  web/lib/api.ts → web/lib/i18n/config.ts
- `Page()` --calls--> `HomePage()`  [EXTRACTED]
  web/app/(en)/page.tsx → web/components/pages/home.tsx
- `Page()` --calls--> `HomePage()`  [EXTRACTED]
  web/app/id/page.tsx → web/components/pages/home.tsx
- `badge()` --calls--> `cn()`  [EXTRACTED]
  web/components/telemetry/checkpoint-table.tsx → web/lib/utils.ts
- `onSubmit()` --indirect_call--> `shrinkPhoto()`  [INFERRED]
  web/components/report-form.tsx → web/lib/shrink-photo.ts

## Import Cycles
- 2-file cycle: `server/db.js -> server/import-mountains.js -> server/db.js`

## Communities (78 total, 12 thin omitted)

### Community 0 - "trip-planner.tsx"
Cohesion: 0.17
Nodes (18): class-variance-authority, metadata, Page(), revalidate, metadata, Page(), revalidate, ImpactStats() (+10 more)

### Community 1 - "home.tsx"
Cohesion: 0.08
Nodes (41): Pin, Climb(), Point, seg(), Hero(), search(), DOT, LABEL (+33 more)

### Community 2 - "offline.ts"
Cohesion: 0.14
Nodes (25): start(), OfflinePill(), splitLocale(), assetUrls(), clearPacks(), downloadAllPacks(), worker(), fetchJsonCached() (+17 more)

### Community 3 - "ref_path"
Cohesion: 0.04
Nodes (45): assert, { execFileSync }, test, assert, fs, path, test, advPath (+37 more)

### Community 4 - "Mountain data import"
Cohesion: 0.13
Nodes (33): RFC-4180, seed(), ACCESS_STATUSES, buildProfile(), buildTrail(), checkAccessStatus(), clean(), CROWD_POPULARITY (+25 more)

### Community 5 - "Closure review agent"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, jobs, review, name, on, schedule (+26 more)

### Community 6 - "db.js"
Cohesion: 0.06
Nodes (27): express@^4.21.0, express, config, path, ROOT, Database, db, fs (+19 more)

### Community 7 - "CI pipeline"
Cohesion: 0.08
Nodes (28): name, runs-on, steps, concurrency, cancel-in-progress, group, API_BASE_URL, jobs (+20 more)

### Community 8 - "Server dependencies"
Cohesion: 0.08
Nodes (34): dependencies, better-sqlite3@^12.11.1, cors@^2.8.5, dotenv@^16.4.5, @electric-sql/pglite@0.5.16, express-rate-limit@^7.4.0, helmet@^7.1.0, multer@^1.4.5-lts.1 (+26 more)

### Community 9 - "Review findings: medium"
Cohesion: 0.07
Nodes (28): Medium, R11. Closed trails are shown as amber 'Warning'/'Advisory' on the map pin, in the Inspector and in the KPI, because only advisoryLevel is used  — **Fixed in af77005**, R12. Advisory date validator accepts non-ISO dates that the SQL/isActive window compares as text, so a danger closure can be silently hidden  — **Fixed (advisory dates)**, R13. Advisory windows use the UTC date, so a closure starting on a local Indonesian date is skipped for the first 7–9 hours  — **Fixed (advisory dates)**, R14. Unknown distance, time and elevation gain are stored as 0 and served/rendered as real values ('0.0 km', '0 m', '0 min', NaN% in demo)  — **Fixed (unknown values)**, R15. A saved plan for a trail that has since closed silently becomes another mountain, with no closure notice  — **Fixed (dashboard)**, R16. Walked distance never builds up: a too-small step is discarded but still becomes the new anchor  — **Fixed (GPS tracker rewrite)**, R17. Raung's final crater-rim traverse segment is silently dropped, so the planner timeline is 3 h short (+20 more)

### Community 10 - "sync-volcano-advisories.js"
Cohesion: 0.11
Nodes (23): ADVISORIES_PATH, fetchLevels(), fs, generate(), jakartaDay(), knownSlugs(), LEVEL_ADVISORY, LEVELS_PATH (+15 more)

### Community 11 - "Report photo uploads"
Cohesion: 0.07
Nodes (33): errorHandler(), HttpError, notFound(), { ZodError }, ALLOWED_EXT, ALLOWED_MIME, fileFilter(), fs (+25 more)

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
Cohesion: 0.13
Nodes (20): autoprefixer, eslint, eslint-config-next, postcss, @types/leaflet, @types/node, @types/react, @types/react-dom (+12 more)

### Community 16 - "Web UI libraries"
Cohesion: 0.09
Nodes (22): clsx, @radix-ui/react-dialog, @radix-ui/react-progress, @radix-ui/react-slot, react-dom, tailwind-merge, dependencies, class-variance-authority@^0.7.0 (+14 more)

### Community 17 - "Review findings: low"
Cohesion: 0.09
Nodes (22): Low, R38. No staleness handling: open-ended advisories never expire or show a verified date, and updatedAt is reset to boot time, R39. Uploads are written to disk before validation, never deleted on rejection, and have no global quota, R40. Weather cache is an unbounded Map keyed by caller-chosen coordinates (memory DoS, Open-Meteo quota burn), R41. Multer/busboy client errors become HTTP 500s, and raw internal messages are returned for 5xx, R42. data_reliability_tier column was added with no migration; a pre-existing DB crashes the server at boot, R43. An advisory with an unmatched trail slug is silently dropped at boot (danger closures included), and no test checks the shipped file, R44. Live grade is always '—' at hiking speeds: a 30-fix window can't span 40 m  — **Fixed (GPS tracker rewrite)** (+14 more)

### Community 18 - "translate.test.js"
Cohesion: 0.12
Nodes (22): BUILT, dict(), englishRecord(), FILE, fs, inLanguage(), KEEP, loadDictionary() (+14 more)

### Community 19 - "requests.js"
Cohesion: 0.14
Nodes (18): blank(), board(), createSchema, crypto, express, mapTracked(), optional(), plain() (+10 more)

### Community 20 - "Daily sync workflow"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, jobs, sync, name, on, schedule (+11 more)

### Community 21 - "cn"
Cohesion: 0.18
Nodes (19): OfflinePackPanel(), SosButton(), CardDescription, CardFooter, CloseLabel(), DialogContent, DialogDescription, DialogFooter() (+11 more)

### Community 22 - "lib/advisories.js"
Cohesion: 0.12
Nodes (24): loadAdvisories(), advisoryDays(), fs, isActive(), isIsoDate(), loadAdvisories(), parse(), readFile() (+16 more)

### Community 23 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "Mountain stories"
Cohesion: 0.15
Nodes (14): fs, isStr(), LIMITS, mapStory(), ORIGINS, readStories(), SECTIONS, assert (+6 more)

### Community 25 - "Submissions store (Neon)"
Cohesion: 0.10
Nodes (43): addReport(), addRequest(), addVolunteer(), asArray(), backend(), connect(), countReports(), countRequests() (+35 more)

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
Cohesion: 0.05
Nodes (69): leaflet, CheckpointTable(), badge(), Status, ElevationProfile(), climbFraction(), ConditionBanners(), DemoBanner() (+61 more)

### Community 30 - "root-shell.tsx"
Cohesion: 0.06
Nodes (34): Layout(), metadata, Layout(), metadata, BrandLockup(), BrandMark(), ChromeGate(), DevPreviewSwitcher() (+26 more)

### Community 31 - "trails.js"
Cohesion: 0.13
Nodes (19): coords(), express, highestSeverity(), listQuery, loadTrail(), mapAdvisory(), mapProfile(), mapTrail() (+11 more)

### Community 32 - "trail-directory.tsx"
Cohesion: 0.09
Nodes (36): ArchipelagoMap(), nearest(), Box, covers(), placeNames(), project(), useAnimatedViewBox(), View (+28 more)

### Community 33 - "advisory-banner.tsx"
Cohesion: 0.13
Nodes (27): AccessBanner(), AdvisoryBanner(), AdvisoryList(), AdvisoryText(), GROUND, Notice(), SEVERITY, TYPE_LABEL (+19 more)

### Community 34 - "react"
Cohesion: 0.13
Nodes (20): @hookform/resolvers, lucide-react, react-hook-form, FormValues, ReportForm(), schema, TYPES, Checkbox (+12 more)

### Community 35 - "utils.ts"
Cohesion: 0.29
Nodes (3): fmtDuration(), formatMinutes(), twMerge

### Community 36 - "trip-planner.tsx"
Cohesion: 0.18
Nodes (19): metadata, Page(), revalidate, metadata, Page(), revalidate, EmergencyPanel(), NATIONAL_EMERGENCY (+11 more)

### Community 37 - "Session handoff notes"
Cohesion: 0.20
Nodes (9): Confirmed findings, not yet fixed (2/2 verifiers each, most severe first), Decisions already made (do not relitigate), Done this session (verified), Gotchas / do-not-touch, In progress, Next action, Open decisions / blockers, Session Handoff — Forest Guardian: code review findings (+1 more)

### Community 38 - "Server scripts"
Cohesion: 0.20
Nodes (10): scripts, dev, reset-db, seed, seed:mountains, seed:mountains:dry, start, sync:volcano (+2 more)

### Community 39 - "reports.test.js"
Cohesion: 0.20
Nodes (9): assert, fs, JPEG, multipart(), os, path, postMultipart(), test (+1 more)

### Community 40 - "Deploy guide"
Cohesion: 0.17
Nodes (11): Closure notices without a deploy (Vercel and Netlify), Deploy (about 5 minutes), Deploying Forest Guardian to a public URL, Free-tier behaviour to expect, Netlify (about 5 minutes), Other hosts, Render, The team page and its alerts (Vercel and Netlify) (+3 more)

### Community 41 - "Review findings: high"
Cohesion: 0.22
Nodes (9): High, R10. Pack download reports 'Packs saved' and OFFLINE READY even when most or all files failed  — **Fixed (offline packs rework)**, R3. Daily advisory sync commits with "[skip ci]", so Netlify never deploys the auto-generated volcano/fire advisories  — **Fixed (this commit)**, R4. GPS altitude noise is counted as climb, so 'ETA summit by your climb rate' comes out far too short  — **Fixed (GPS tracker rewrite)**, R5. Offline packs save page HTML without its JS/CSS chunks: the offline trail page never hydrates (SOS dead) and the telemetry page crashes  — **Fixed (offline packs rework)**, R6. Dashboard weather card shows the most popular trail's forecast, unlabelled, next to a planner for a different trail  — **Fixed (dashboard)**, R7. Public GET /api/reports returns every signed reporter's name and email  — **Fixed (this commit)**, R8. Advisory review agent has unrestricted Bash/WebFetch and a persisted write token on the unprotected production branch  — **Fixed (review agent locked down)** (+1 more)

### Community 42 - "checklists.tsx"
Cohesion: 0.09
Nodes (30): Checklists(), Checks(), lists, memory, NONE, read(), storageKey(), subscribe() (+22 more)

### Community 43 - "Review findings: critical"
Cohesion: 0.29
Nodes (6): Code review findings — Forest Guardian, Critical, Low severity, not checked, R1. Photo upload stores the client's file extension and serves .html/.svg from the site origin (stored XSS that can rewrite offline trail packs)  — **Fixed (this commit)**, R2. Offline lookup returns old precache/runtime copies instead of the freshly downloaded pack, so 'Update packs' has no effect offline  — **Fixed (offline packs rework)**, Rejected by verifiers

### Community 44 - "Tailwind setup"
Cohesion: 0.33
Nodes (5): tailwindcss, tailwindcss-animate, tailwindcss-animate@^1.0.7, tailwindcss@^3.4.14, config

### Community 45 - "Web scripts"
Cohesion: 0.25
Nodes (8): scripts, build, build:site, dev, lint, start, test, typecheck

### Community 46 - "middleware/team.js"
Cohesion: 0.31
Nodes (7): crypto, digest(), guessLimit, passwordIn(), rateLimit, requireTeam(), same()

### Community 51 - "community.tsx"
Cohesion: 0.14
Nodes (16): metadata, Page(), revalidate, metadata, Page(), revalidate, InstagramFeed(), Window (+8 more)

### Community 52 - "volunteers.js"
Cohesion: 0.11
Nodes (20): alerts(), createAlerts(), getKeys(), tell(), toDevice(), message(), SEVERITY_ID, SHOW (+12 more)

### Community 53 - "ridge.tsx"
Cohesion: 0.43
Nodes (4): RIDGES, Tree, TREELINE, TREES

### Community 55 - "types.ts"
Cohesion: 0.09
Nodes (29): iconFor(), WeatherCard(), baseUrl(), EMPTY_TRAIL_LIST, getImpact(), inLang(), listAdvisories(), listReports() (+21 more)

### Community 56 - "skyline.test.mjs"
Cohesion: 0.06
Nodes (25): typescript, dicts, dir, files, ID, walk(), web, { outputText } (+17 more)

### Community 58 - "gallery.tsx"
Cohesion: 0.32
Nodes (8): CaptionedPhoto(), PhotoCredit(), Gallery(), GalleryPhoto, LAYOUT, Viewer(), MountainStory(), SECTION_LABEL

### Community 59 - "@radix-ui/react-tabs"
Cohesion: 0.33
Nodes (4): @radix-ui/react-tabs, @radix-ui/react-tabs@^1.1.1, engines, node

### Community 60 - "client.tsx"
Cohesion: 0.36
Nodes (5): LangContext, Format, Maybe, makeT(), T

### Community 66 - "server.ts"
Cohesion: 0.60
Nodes (3): NotFound(), NotFound(), NotFoundPage()

### Community 68 - "trail-card.tsx"
Cohesion: 0.23
Nodes (14): MountainArt(), ridge(), rng(), StatusBadge(), RISK_LABEL, TrailCard(), Inspector(), TrailRow() (+6 more)

### Community 69 - "useT"
Cohesion: 0.05
Nodes (81): sonner, onSubmit(), KnownTrail, alreadyHere(), EMPTY, FormValues, KINDS, RequestForm() (+73 more)

### Community 70 - "live-advisories.test.js"
Cohesion: 0.13
Nodes (16): createUpdater(), check(), refresh(), show(), update(), assert, BUILT, file() (+8 more)

### Community 71 - "next"
Cohesion: 0.05
Nodes (44): next, metadata, Page(), revalidate, metadata, Page(), revalidate, metadata (+36 more)

### Community 73 - "next"
Cohesion: 0.14
Nodes (28): metadata, Page(), revalidate, metadata, Page(), revalidate, metadata, Page() (+20 more)

### Community 74 - "trail-profile.tsx"
Cohesion: 0.48
Nodes (6): fee(), Section(), TrailProfile(), isLowReliability(), withUnit(), MountainProfile

### Community 81 - "plan-provider.tsx"
Cohesion: 0.31
Nodes (8): react, Plan, PlanContext, PlanContextValue, PlanProvider(), useTrailDetail(), isPlannable(), useLocalStorageState()

### Community 83 - "api.js"
Cohesion: 0.20
Nodes (7): defaults, app, NEXT_REQ, NEXT_RES, express, outer, serverless

### Community 84 - "team.test.js"
Cohesion: 0.17
Nodes (10): isPushAddress(), assert, at(), DEVICE, fs, os, path, team() (+2 more)

### Community 87 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, framework, ignoreCommand, installCommand, regions, $schema

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `next/core-web-vitals`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 753 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `plan-provider.tsx` to `trip-planner.tsx`, `home.tsx`, `offline.ts`, `Web dev tooling`, `Web UI libraries`, `cn`, `telemetry-view.tsx`, `root-shell.tsx`, `trail-directory.tsx`, `advisory-banner.tsx`, `react`, `trip-planner.tsx`, `checklists.tsx`, `community.tsx`, `ridge.tsx`, `gallery.tsx`, `client.tsx`, `useT`, `next`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `next/core-web-vitals` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08145363408521303 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `skyline.test.mjs` to `ref_path`, `Web dev tooling`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `offline.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `trip-planner.tsx`, `home.tsx`, `advisory-banner.tsx`, `trail-directory.tsx`, `trip-planner.tsx`, `trail-card.tsx`, `next`, `Web dev tooling`, `Web UI libraries`, `community.tsx`, `gallery.tsx`, `client.tsx`, `telemetry-view.tsx`, `root-shell.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `ref_path` be split into smaller, more focused modules?**
  _Cohesion score 0.04242424242424243 - nodes in this community are weakly interconnected._