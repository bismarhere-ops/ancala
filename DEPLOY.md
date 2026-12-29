# Deploying Forest Guardian to a public URL

Three supported hosts, all configured in the repo:

- **Vercel** (`web/vercel.json`): one site. The Express API runs inside the
  Next.js site, in Singapore, next to the Neon database.
- **Netlify** (`netlify.toml`): one site. The Next.js frontend runs on
  Netlify's Next.js runtime and the Express API runs as a Netlify Function.
- **Render** (`render.yaml`): two services, the frontend and the API.

## Vercel

The free Hobby plan is for personal, non-commercial use. Ask Vercel whether a
company's CSR site is allowed on it before moving the public address there.

1. **https://vercel.com/new** → import **`bismarhere-ops/ancala`** from GitHub.
2. **Root Directory: `web`**. Leave every other setting as it is; Vercel reads
   `web/vercel.json`.
3. Under Environment Variables add **`DATABASE_URL`**: the *pooled* connection
   string from the Neon console (Connect → Connection pooling on). Mark it
   Sensitive. Without it, reports and sign-ups fail with a clear error.
4. **Deploy**. Then, under Settings → Git, check that the production branch is
   `claude/forest-guardian-website-XwOXh`.
5. Check `/api/health`: `notices.from` says `build` for the first 10 minutes,
   then `repository`.

How it works: `web/pages/api/[...path].vercel.js` hands `/api/*` to the Express
app (`server/vercel.js`). That file counts as a page only when `VERCEL` is set,
so other hosts are not affected. Commits that change only closure notices or
volcano levels are not built (`ignoreCommand`): the site reads those by itself,
see below.

Limits to know: a report's photos may weigh 4.5 MB together, so the form
shrinks them first. Uploaded photos sit on the function's temporary disk and do
not survive a restart, as on Netlify.

When the new address works: point the old Netlify site at it, and change the
address in the closure reminder.

## Closure notices without a deploy (Vercel and Netlify)

`server/lib/live-advisories.js` re-reads `server/data/advisories.json` from this
public repository about every 5 minutes, checks it, and keeps the last good copy
in Neon (table `advisory_feed`) for when GitHub does not answer. A merged change shows on the site within about
15 minutes. If the repository is ever made private this stops working, and the
notices then change only with a deploy.

## The team page and its alerts (Vercel and Netlify)

`/team` (Indonesian: `/id/team`) lists volunteer sign-ups, with the reply the
site promises within 48 hours, trail reports, and the mountains visitors asked
for.

- **Password:** set `TEAM_PASSWORD` (12 characters or more) in the host's
  environment variables and redeploy. Until then the page stays shut. Changing
  it signs everybody out. Ten wrong guesses shut the page for 15 minutes.
- **Alerts:** sign in and press "Turn on alerts" on each phone or computer that
  should hear about sign-ups, reports and requests. On an iPhone, first add the
  site to the Home Screen and open it from there. Alerts never hold a visitor's
  name or words, and keep coming after signing out. The keys are made by
  themselves and kept in Neon (`push_keys`; devices in `push_devices`).
- **If a phone is lost:** change `TEAM_PASSWORD`, and delete the rows of
  `push_devices` to stop alerts everywhere.

The API's files are listed in `web/next.config.mjs`. After a Vercel build,
`web/scripts/build-with-api.mjs` starts the API from only those files. If that
fails, the build fails and the version that is live stays live.

## Netlify (about 5 minutes)

1. Go to **https://app.netlify.com** → **Add new site** → **Import an
   existing project** → **GitHub**.
2. Pick **`bismarhere-ops/ancala`**, branch
   **`claude/forest-guardian-website-XwOXh`**.
3. Leave the build settings as Netlify fills them in. It reads
   `netlify.toml` (base `web`, build command, functions, redirects). Click
   **Deploy**.
4. When the deploy finishes, trigger **one more deploy** (Deploys → Trigger
   deploy). The first build prerenders the home and dashboard pages before
   the API function exists, so they start out empty. The second build fills
   them in. They would also refresh on their own within about 5 minutes.

How it works: `/api/*` and `/uploads/*` are routed to `web/netlify/functions/api.js`,
which wraps the Express app with `serverless-http`. The SQLite database lives
in `/tmp` and rebuilds from `server/data/mountains.csv` on every cold start, so
the trail catalogue and advisories are always present. **Reports, photos and
volunteer sign-ups are durable only when `DATABASE_URL` is set**: with a Neon
Postgres connection string (pooled) in Netlify's environment variables they are
stored in Neon, and the tables are created on first use. Without it they last
only as long as a function instance. Report photos are still stored on the
function's disk, so they do not survive a restart. The Render setup below keeps
everything until the next redeploy.

## Render

The repo ships a **Render Blueprint** (`render.yaml`) that turns it into two
live web services. Render's free tier needs no credit card.

## Deploy (about 5 minutes)

1. Go to **https://render.com** and sign in with your GitHub account
   (`bismarhere@gmail.com`).
2. Click **New +** → **Blueprint**.
3. Choose the **`bismarhere-ops/ancala`** repository. If prompted for a branch,
   pick **`claude/forest-guardian-website-XwOXh`**.
4. Render reads `render.yaml` and shows two services —
   **forest-guardian-api** and **forest-guardian-web**. Click **Apply**.
5. Wait for both to go green (first build ~3–5 min). Open the URL on
   **forest-guardian-web** — that is your public link, e.g.
   `https://forest-guardian-web.onrender.com`.

Share that URL with anyone. No install, no terminals.

## What each service does

| Service | Role | URL |
|---|---|---|
| `forest-guardian-api` | Express + SQLite API | internal — the web service calls it |
| `forest-guardian-web` | Next.js site | **the public link you share** |

The web service proxies `/api/*` to the API server-side, so visitors only ever
touch the web URL. The `API_BASE_URL` wiring is automatic — the Blueprint
injects the API's hostname into the web service.

## Free-tier behaviour to expect

- **Cold starts.** After ~15 min idle, a free service sleeps and the next
  visit takes ~50 s to wake. Fine for a demo; upgrade to a paid instance
  (\$7/mo each) to keep it always-on.
- **Data resets on redeploy.** The 50 mountains re-seed from `mountains.csv`
  on every boot, so the catalogue is always intact. Submitted reports,
  uploaded photos, and volunteer sign-ups live on an ephemeral disk and reset
  when the service restarts. To keep them, add a Render **persistent disk**
  (paid) mounted at the API's data directory and set `DB_PATH` /
  `UPLOAD_DIR` to point at it.
- **Weather** shows a `mock` badge until the service can reach Open-Meteo; on
  Render it will use live data.

## Updating the live site

Every push to the `claude/forest-guardian-website-XwOXh` branch triggers an
automatic redeploy of both services. Nothing else to do.

## Other hosts

The app is a standard two-service Node monorepo, so Railway, Fly.io or any
container host work too — point the API at `PORT` and give the web service
`API_BASE_URL`. Render is the lowest-friction because the Blueprint is
already written.
