/**
 * Builds the site against this commit's own API.
 *
 * On the host the pages made during the build would otherwise read from the
 * version that is live at that moment: yesterday's closures, and none of the
 * text this commit adds, until each page refreshes itself minutes later. So
 * start the API from ../server, build against it, and stop it again.
 *
 * If the API cannot start, build the usual way: a slightly old page is better
 * than a deploy that never happens.
 */
import { execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.resolve(web, "..");

// Tells the hosted API how old its own notices are, so it never replaces them
// with an older saved copy (server/lib/live-advisories.js).
writeFileSync(path.join(root, "server", "data", "built-at.json"), JSON.stringify({ builtAt: new Date().toISOString() }));

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = createServer();
    s.once("error", reject);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });

async function startApi() {
  const port = await freePort();
  const dir = mkdtempSync(path.join(os.tmpdir(), "fg-build-"));
  const api = spawn(process.execPath, [path.join(root, "server", "server.js")], {
    cwd: root,
    stdio: ["ignore", "ignore", "inherit"],
    // A throwaway database, filled from the data files. The real database is
    // left out, so a build can never touch reports or volunteer sign-ups (the
    // community page fetches those by itself within its first half minute).
    env: {
      ...process.env,
      PORT: String(port),
      DB_PATH: path.join(dir, "build.db"),
      SUBMISSIONS_DIR: path.join(dir, "submissions"),
      DATABASE_URL: "",
      NETLIFY_DATABASE_URL: "",
      ADVISORIES_FEED_URL: "", // this commit's own notices
      RATE_LIMIT_MAX: "100000",
    },
  });
  const stop = () => {
    api.kill();
    rmSync(dir, { recursive: true, force: true });
  };
  let exited = false;
  api.once("exit", () => (exited = true));
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60 && !exited; i++) {
    try {
      const res = await fetch(`${url}/api/trails?limit=1`);
      if (res.ok && (await res.json()).pagination.total > 0) return { url, stop };
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  stop();
  return null;
}

/**
 * Vercel only: starts the API once from nothing but the files packed for it.
 * A file left out does not fail the build, only every request after it.
 */
function checkPackedApi() {
  const list = path.join(web, ".next", "server", "pages", "api", "[...path].js.nft.json");
  const dir = mkdtempSync(path.join(os.tmpdir(), "fg-packed-"));
  try {
    for (const file of JSON.parse(readFileSync(list, "utf-8")).files) {
      const from = path.resolve(path.dirname(list), file);
      cpSync(from, path.join(dir, path.relative(root, from)), { recursive: true });
    }
    const start = 'require("./server/vercel.js"); process.exit(require("./server/db").db.prepare("SELECT COUNT(*) AS n FROM trails").get().n > 0 ? 0 : 1)';
    execFileSync(process.execPath, ["-e", start], {
      cwd: dir,
      stdio: "inherit",
      env: { PATH: process.env.PATH, VERCEL: "1", DB_PATH: path.join(dir, "check.db"), UPLOAD_DIR: path.join(dir, "uploads") },
    });
    console.log("[build] the packed API starts by itself");
    return 0;
  } catch (err) {
    console.error("[build] the packed API does not start, so this build must not go live:", err.message);
    return 1;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const api = await startApi().catch((err) => {
  console.warn("[build] could not start the API:", err.message);
  return null;
});
console.log(api ? `[build] using this commit's API at ${api.url}` : "[build] building without a local API");

const next = spawn(process.execPath, [path.join(web, "node_modules", "next", "dist", "bin", "next"), "build"], {
  cwd: web,
  stdio: "inherit",
  env: { ...process.env, ...(api && { API_BASE_URL: api.url }) },
});
next.once("exit", (code) => {
  api?.stop();
  process.exit(code === 0 && process.env.VERCEL ? checkPackedApi() : (code ?? 1));
});
