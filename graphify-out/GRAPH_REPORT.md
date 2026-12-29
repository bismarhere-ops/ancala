# Graph Report - ancala  (2026-12-29)

## Corpus Check
- 233 files · ~114,814 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 3, .woff2 3, .example 2)

## Summary
- 1725 nodes · 4316 edges · 92 communities (81 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9f7e42ea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- community.tsx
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
- geo.ts
- lib/advisories.js
- TypeScript config
- Mountain stories
- Submissions store (Neon)
- Render hosting config
- UI component config
- Project README
- cn
- root-shell.tsx
- trails.js
- trail-directory.tsx
- trail.tsx
- cn
- utils.ts
- skyline.tsx
- Session handoff notes
- Server scripts
- inBothLanguages
- Deploy guide
- Review findings: high
- checklists.tsx
- Review findings: critical
- Tailwind setup
- Web scripts
- config.js
- requests.test.js
- PostCSS config
- geo.ts
- Research review notes
- (en)/community/page.tsx
- alerts.js
- ridge.tsx
- telemetry.ts
- types.ts
- skyline.test.mjs
- web/package.json
- mountain-story.tsx
- @radix-ui/react-tabs
- trail-profile.tsx
- telemetry.tsx
- CLAUDE.md
- .claude/CLAUDE.md
- @radix-ui/react-progress
- site-header.tsx
- pages/not-found.tsx
- sendError
- Link
- Button
- live-advisories.test.js
- next
- archipelago-map.tsx
- server.ts
- useFormat
- request-form.tsx
- client.tsx
- Link
- TrailPage
- requests.test.js
- trails.tsx
- conditions.ts
- makeFormat
- api.js
- team.test.js
- panels.tsx
- site-footer.tsx
- vercel.json
- eslint
- @radix-ui/react-progress
- zod@^4.6.7
- skip-build.sh

## God Nodes (most connected - your core abstractions)
1. `cn()` - 130 edges
2. `useT()` - 95 edges
3. `react` - 62 edges
4. `next` - 52 edges
5. `Link` - 47 edges
6. `Button` - 44 edges
7. `useFormat()` - 42 edges
8. `TrailPage()` - 34 edges
9. `Directory()` - 30 edges
10. `tFor()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Pin` --references--> `TrailStatus`  [EXTRACTED]
  web/components/archipelago-map.tsx → web/lib/trail-status.ts
- `onSubmit()` --indirect_call--> `shrinkPhoto()`  [INFERRED]
  web/components/report-form.tsx → web/lib/shrink-photo.ts
- `onSubmit()` --indirect_call--> `t()`  [INFERRED]
  web/components/request-form.tsx → web/lib/skyline.test.mjs
- `onSubmit()` --indirect_call--> `t()`  [INFERRED]
  web/components/request-tracker.tsx → web/lib/skyline.test.mjs
- `CardDescription` --calls--> `cn()`  [EXTRACTED]
  web/components/ui/card.tsx → web/lib/utils.ts

## Import Cycles
- 2-file cycle: `server/db.js -> server/import-mountains.js -> server/db.js`

## Communities (92 total, 11 thin omitted)

### Community 0 - "community.tsx"
Cohesion: 0.14
Nodes (25): metadata, Page(), revalidate, metadata, Page(), revalidate, EmergencyPanel(), NATIONAL_EMERGENCY (+17 more)

### Community 1 - "home.tsx"
Cohesion: 0.11
Nodes (24): Climb(), Point, seg(), PanelMountain, Rise(), layout(), PICK_EVENT, r1() (+16 more)

### Community 2 - "offline.ts"
Cohesion: 0.14
Nodes (25): start(), OfflinePill(), splitLocale(), assetUrls(), clearPacks(), downloadAllPacks(), worker(), fetchJsonCached() (+17 more)

### Community 3 - "ref_path"
Cohesion: 0.05
Nodes (34): assert, NOW, test, assert, { execFileSync }, test, advPath, assert (+26 more)

### Community 4 - "Mountain data import"
Cohesion: 0.13
Nodes (32): RFC-4180, seed(), ACCESS_STATUSES, buildProfile(), buildTrail(), checkAccessStatus(), clean(), CROWD_POPULARITY (+24 more)

### Community 5 - "Closure review agent"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, jobs, review, name, on, schedule (+26 more)

### Community 6 - "db.js"
Cohesion: 0.07
Nodes (23): express@^4.21.0, express, Database, db, fs, MIGRATIONS, path, ACTIVE_VOLUNTEER_STATUSES (+15 more)

### Community 7 - "CI pipeline"
Cohesion: 0.08
Nodes (28): name, runs-on, steps, concurrency, cancel-in-progress, group, API_BASE_URL, jobs (+20 more)

### Community 8 - "Server dependencies"
Cohesion: 0.09
Nodes (30): dependencies, better-sqlite3@^12.11.1, cors@^2.8.5, dotenv@^16.4.5, @electric-sql/pglite@0.5.16, helmet@^7.1.0, multer@^1.4.5-lts.1, nanoid@^3.3.7 (+22 more)

### Community 9 - "Review findings: medium"
Cohesion: 0.07
Nodes (28): Medium, R11. Closed trails are shown as amber 'Warning'/'Advisory' on the map pin, in the Inspector and in the KPI, because only advisoryLevel is used  — **Fixed in af77005**, R12. Advisory date validator accepts non-ISO dates that the SQL/isActive window compares as text, so a danger closure can be silently hidden  — **Fixed (advisory dates)**, R13. Advisory windows use the UTC date, so a closure starting on a local Indonesian date is skipped for the first 7–9 hours  — **Fixed (advisory dates)**, R14. Unknown distance, time and elevation gain are stored as 0 and served/rendered as real values ('0.0 km', '0 m', '0 min', NaN% in demo)  — **Fixed (unknown values)**, R15. A saved plan for a trail that has since closed silently becomes another mountain, with no closure notice  — **Fixed (dashboard)**, R16. Walked distance never builds up: a too-small step is discarded but still becomes the new anchor  — **Fixed (GPS tracker rewrite)**, R17. Raung's final crater-rim traverse segment is silently dropped, so the planner timeline is 3 h short (+20 more)

### Community 10 - "sync-volcano-advisories.js"
Cohesion: 0.11
Nodes (23): ADVISORIES_PATH, fetchLevels(), fs, generate(), jakartaDay(), knownSlugs(), LEVEL_ADVISORY, LEVELS_PATH (+15 more)

### Community 11 - "Report photo uploads"
Cohesion: 0.08
Nodes (32): errorHandler(), HttpError, notFound(), { ZodError }, ALLOWED_EXT, ALLOWED_MIME, fileFilter(), fs (+24 more)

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
Cohesion: 0.15
Nodes (13): autoprefixer, postcss, @types/leaflet, @types/node, @types/react, @types/react-dom, devDependencies, autoprefixer@^10.4.20 (+5 more)

### Community 16 - "Web UI libraries"
Cohesion: 0.11
Nodes (18): clsx, leaflet, @radix-ui/react-dialog, @radix-ui/react-slot, react-dom, dependencies, class-variance-authority@^0.7.0, clsx@^2.1.1 (+10 more)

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

### Community 21 - "geo.ts"
Cohesion: 0.23
Nodes (12): OfflinePackPanel(), SosButton(), CloseLabel(), DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay (+4 more)

### Community 22 - "lib/advisories.js"
Cohesion: 0.16
Nodes (19): loadAdvisories(), fs, isIsoDate(), loadAdvisories(), parse(), readFile(), replaceAdvisories(), SEVERITIES (+11 more)

### Community 23 - "TypeScript config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 24 - "Mountain stories"
Cohesion: 0.15
Nodes (14): fs, isStr(), LIMITS, mapStory(), ORIGINS, readStories(), SECTIONS, assert (+6 more)

### Community 25 - "Submissions store (Neon)"
Cohesion: 0.09
Nodes (44): addReport(), addRequest(), addVolunteer(), asArray(), backend(), connect(), countReports(), countRequests() (+36 more)

### Community 26 - "Render hosting config"
Cohesion: 0.12
Nodes (16): fromService, key, value, name, property, type, services, branch (+8 more)

### Community 27 - "UI component config"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 28 - "Project README"
Cohesion: 0.12
Nodes (16): API, Design notes, Forest Guardian, Frontend (`web/`), Health, Impact dashboard, Next steps, Project layout (+8 more)

### Community 29 - "cn"
Cohesion: 0.14
Nodes (29): CheckpointTable(), badge(), Status, ElevationProfile(), climbFraction(), ConditionBanners(), DemoBanner(), FieldHud() (+21 more)

### Community 30 - "root-shell.tsx"
Cohesion: 0.15
Nodes (15): Layout(), metadata, Layout(), metadata, ChromeGate(), DevPreviewSwitcher(), display, RootShell() (+7 more)

### Community 31 - "trails.js"
Cohesion: 0.11
Nodes (22): advisoryDays(), isActive(), splitList(), coords(), express, highestSeverity(), listQuery, loadTrail() (+14 more)

### Community 32 - "trail-directory.tsx"
Cohesion: 0.13
Nodes (21): Chip(), Count(), DIFFICULTIES, DifficultyFilter, Directory(), islands(), DirectoryAtAddress(), FilterGroup() (+13 more)

### Community 33 - "trail.tsx"
Cohesion: 0.15
Nodes (21): AccessBanner(), AdvisoryBanner(), AdvisoryList(), AdvisoryText(), GROUND, Notice(), SEVERITY, TYPE_LABEL (+13 more)

### Community 34 - "cn"
Cohesion: 0.12
Nodes (29): @hookform/resolvers, lucide-react, react-hook-form, FormValues, ReportForm(), schema, TYPES, addMinutes() (+21 more)

### Community 35 - "utils.ts"
Cohesion: 0.16
Nodes (7): class-variance-authority, ButtonProps, buttonVariants, labelVariants, fmtDuration(), formatMinutes(), twMerge

### Community 36 - "skyline.tsx"
Cohesion: 0.14
Nodes (19): react, metadata, Page(), revalidate, metadata, Page(), revalidate, DashboardPage() (+11 more)

### Community 37 - "Session handoff notes"
Cohesion: 0.20
Nodes (9): Confirmed findings, not yet fixed (2/2 verifiers each, most severe first), Decisions already made (do not relitigate), Done this session (verified), Gotchas / do-not-touch, In progress, Next action, Open decisions / blockers, Session Handoff — Forest Guardian: code review findings (+1 more)

### Community 38 - "Server scripts"
Cohesion: 0.20
Nodes (10): scripts, dev, reset-db, seed, seed:mountains, seed:mountains:dry, start, sync:volcano (+2 more)

### Community 39 - "inBothLanguages"
Cohesion: 0.20
Nodes (9): assert, fs, JPEG, multipart(), os, path, postMultipart(), test (+1 more)

### Community 40 - "Deploy guide"
Cohesion: 0.17
Nodes (11): Closure notices without a deploy (Vercel and Netlify), Deploy (about 5 minutes), Deploying Forest Guardian to a public URL, Free-tier behaviour to expect, Netlify (about 5 minutes), Other hosts, Render, The team page and its alerts (Vercel and Netlify) (+3 more)

### Community 41 - "Review findings: high"
Cohesion: 0.22
Nodes (9): High, R10. Pack download reports 'Packs saved' and OFFLINE READY even when most or all files failed  — **Fixed (offline packs rework)**, R3. Daily advisory sync commits with "[skip ci]", so Netlify never deploys the auto-generated volcano/fire advisories  — **Fixed (this commit)**, R4. GPS altitude noise is counted as climb, so 'ETA summit by your climb rate' comes out far too short  — **Fixed (GPS tracker rewrite)**, R5. Offline packs save page HTML without its JS/CSS chunks: the offline trail page never hydrates (SOS dead) and the telemetry page crashes  — **Fixed (offline packs rework)**, R6. Dashboard weather card shows the most popular trail's forecast, unlabelled, next to a planner for a different trail  — **Fixed (dashboard)**, R7. Public GET /api/reports returns every signed reporter's name and email  — **Fixed (this commit)**, R8. Advisory review agent has unrestricted Bash/WebFetch and a persisted write token on the unprotected production branch  — **Fixed (review agent locked down)** (+1 more)

### Community 42 - "checklists.tsx"
Cohesion: 0.14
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

### Community 46 - "config.js"
Cohesion: 0.16
Nodes (13): express-rate-limit@^7.4.0, express-rate-limit, config, path, ROOT, rateLimit, crypto, digest() (+5 more)

### Community 49 - "geo.ts"
Cohesion: 0.14
Nodes (19): bearingDeg(), deg(), distanceKm(), POINTS, rad(), toDms(), advance(), ALT_HYSTERESIS_M (+11 more)

### Community 51 - "(en)/community/page.tsx"
Cohesion: 0.14
Nodes (18): metadata, Page(), revalidate, metadata, Page(), revalidate, InstagramFeed(), Window (+10 more)

### Community 52 - "alerts.js"
Cohesion: 0.11
Nodes (20): alerts(), createAlerts(), getKeys(), tell(), toDevice(), message(), SEVERITY_ID, SHOW (+12 more)

### Community 53 - "ridge.tsx"
Cohesion: 0.43
Nodes (4): RIDGES, Tree, TREELINE, TREES

### Community 54 - "telemetry.ts"
Cohesion: 0.16
Nodes (18): Shared, TelemetryView(), useMediaQuery(), useNow(), useWaypoints(), ascentProfile(), demoReadout(), elevationAt() (+10 more)

### Community 55 - "types.ts"
Cohesion: 0.06
Nodes (43): generateMetadata(), Page(), Props, revalidate, generateMetadata(), Page(), Props, revalidate (+35 more)

### Community 56 - "skyline.test.mjs"
Cohesion: 0.05
Nodes (28): typescript, at(), source, trail(), dicts, dir, files, ID (+20 more)

### Community 57 - "web/package.json"
Cohesion: 0.17
Nodes (11): @radix-ui/react-checkbox, @radix-ui/react-select, tailwind-merge, @radix-ui/react-checkbox@^1.1.2, @radix-ui/react-select@^2.1.2, tailwind-merge@^2.5.4, engines, node (+3 more)

### Community 58 - "mountain-story.tsx"
Cohesion: 0.26
Nodes (9): CaptionedPhoto(), PhotoCredit(), Gallery(), GalleryPhoto, LAYOUT, Viewer(), MountainStory(), SECTION_LABEL (+1 more)

### Community 60 - "trail-profile.tsx"
Cohesion: 0.16
Nodes (15): fee(), Points(), Row(), Section(), TrailProfile(), field(), Format, Maybe (+7 more)

### Community 61 - "telemetry.tsx"
Cohesion: 0.21
Nodes (15): metadata, Page(), revalidate, metadata, Page(), revalidate, pageMeta(), TelemetryIndexPage() (+7 more)

### Community 65 - "site-header.tsx"
Cohesion: 0.26
Nodes (13): Hero(), search(), CHOICES, LanguageSwitch(), choose(), texts(), isActive(), nav (+5 more)

### Community 66 - "pages/not-found.tsx"
Cohesion: 0.39
Nodes (4): NotFound(), NotFound(), NotFoundPage(), Lang

### Community 67 - "sendError"
Cohesion: 0.23
Nodes (15): sonner, onSubmit(), Answer, sameKey(), State, TeamAlerts(), test(), testAgain() (+7 more)

### Community 68 - "Link"
Cohesion: 0.20
Nodes (14): MountainArt(), ridge(), rng(), RISK_LABEL, TrailCard(), Props, TrailRow(), isLowReliability() (+6 more)

### Community 69 - "Button"
Cohesion: 0.09
Nodes (41): REQUEST_STATUS_LABEL, asked(), Data, LABEL, remember(), remembered(), Section, SECTIONS (+33 more)

### Community 70 - "live-advisories.test.js"
Cohesion: 0.13
Nodes (16): createUpdater(), check(), refresh(), show(), update(), assert, BUILT, file() (+8 more)

### Community 71 - "next"
Cohesion: 0.15
Nodes (10): next, metadata, Page(), revalidate, metadata, Page(), revalidate, ContributePage() (+2 more)

### Community 72 - "archipelago-map.tsx"
Cohesion: 0.18
Nodes (12): ArchipelagoMap(), nearest(), Box, covers(), Pin, placeNames(), project(), useAnimatedViewBox() (+4 more)

### Community 73 - "server.ts"
Cohesion: 0.22
Nodes (13): metadata, Page(), revalidate, metadata, Page(), revalidate, pageMeta(), TeamPage() (+5 more)

### Community 74 - "useFormat"
Cohesion: 0.19
Nodes (12): KnownTrail, RequestDesk(), RequestSteps(), Followed(), Found, RequestTracker(), onSubmit(), followRequest() (+4 more)

### Community 75 - "request-form.tsx"
Cohesion: 0.17
Nodes (11): alreadyHere(), EMPTY, FormValues, KINDS, RequestForm(), onSubmit(), schema, Textarea (+3 more)

### Community 76 - "client.tsx"
Cohesion: 0.18
Nodes (5): LangContext, LangProvider(), ID, EnglishProvider(), IndonesianProvider()

### Community 77 - "Link"
Cohesion: 0.19
Nodes (11): metadata, Page(), revalidate, metadata, Page(), revalidate, Link, ClosedList() (+3 more)

### Community 78 - "TrailPage"
Cohesion: 0.22
Nodes (11): generateMetadata(), Page(), Props, revalidate, generateMetadata(), Page(), Props, revalidate (+3 more)

### Community 79 - "requests.test.js"
Cohesion: 0.17
Nodes (8): newCode(), assert, fs, os, path, SECRET, test, tmpDir

### Community 80 - "trails.tsx"
Cohesion: 0.29
Nodes (8): metadata, Page(), revalidate, metadata, Page(), revalidate, pageMeta(), TrailsPage()

### Community 81 - "conditions.ts"
Cohesion: 0.31
Nodes (7): conditionItems(), conditionsFor(), item(), MONTHS, monthsNamed(), RAINY, seasonMonths()

### Community 83 - "api.js"
Cohesion: 0.20
Nodes (7): defaults, app, NEXT_REQ, NEXT_RES, express, outer, serverless

### Community 84 - "team.test.js"
Cohesion: 0.17
Nodes (10): isPushAddress(), assert, at(), DEVICE, fs, os, path, team() (+2 more)

### Community 85 - "panels.tsx"
Cohesion: 0.29
Nodes (6): DOT, LABEL, pagePhoto(), Panels(), open(), ViewTransitions

### Community 86 - "site-footer.tsx"
Cohesion: 0.43
Nodes (5): BrandLockup(), BrandMark(), COLUMNS, LEAVE_NO_TRACE, SiteFooter()

### Community 87 - "vercel.json"
Cohesion: 0.29
Nodes (6): buildCommand, framework, ignoreCommand, installCommand, regions, $schema

### Community 88 - "eslint"
Cohesion: 0.40
Nodes (4): eslint, eslint-config-next, eslint@^9.39.5, eslint-config-next@16.5.3

## Knowledge Gaps
- **1 isolated node(s):** `RFC-4180`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 745 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `skyline.tsx` to `community.tsx`, `home.tsx`, `offline.ts`, `Web UI libraries`, `geo.ts`, `cn`, `root-shell.tsx`, `trail-directory.tsx`, `trail.tsx`, `cn`, `utils.ts`, `checklists.tsx`, `geo.ts`, `(en)/community/page.tsx`, `ridge.tsx`, `telemetry.ts`, `types.ts`, `web/package.json`, `mountain-story.tsx`, `site-header.tsx`, `pages/not-found.tsx`, `sendError`, `Button`, `archipelago-map.tsx`, `server.ts`, `useFormat`, `request-form.tsx`, `client.tsx`, `panels.tsx`, `site-footer.tsx`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `RFC-4180` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `community.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14204545454545456 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `skyline.test.mjs` to `web/package.json`, `ref_path`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `home.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11092436974789915 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `community.tsx`, `home.tsx`, `Web UI libraries`, `cn`, `root-shell.tsx`, `trail-directory.tsx`, `trail.tsx`, `skyline.tsx`, `(en)/community/page.tsx`, `types.ts`, `web/package.json`, `mountain-story.tsx`, `telemetry.tsx`, `site-header.tsx`, `pages/not-found.tsx`, `Link`, `server.ts`, `client.tsx`, `Link`, `TrailPage`, `trails.tsx`, `panels.tsx`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `offline.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._