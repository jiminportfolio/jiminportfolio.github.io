/**
 * `npm run dev`: the Next.js dev server plus a watcher on ./source-assets.
 *
 *   source-assets change -> debounce -> syncMedia() -> manifest/WebPs update -> Next hot-reloads
 *
 * - Watches ONLY source-assets. Generated output (public/media, the manifest) is never watched,
 *   so nothing can loop, and WebPs are never treated as sources.
 * - Read-only with respect to source-assets: syncMedia() reads it and writes generated files only.
 * - A rename arrives as "old name gone, new name present" and is handled as remove + add.
 * - Only one watcher per project: a second `npm run dev` refuses to start a duplicate.
 * - `npm run media` stays available for a manual full synchronization.
 * - Extra arguments go to Next, e.g. `npm run dev -- --port 3001`.
 */
import { spawn } from "node:child_process";
import { existsSync, watch } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { syncMedia } from "./generate-media.mjs";

const ROOT = process.cwd();
const SOURCE = path.join(ROOT, "source-assets");
const PIDFILE = path.join(ROOT, ".next", "media-watch.pid");
const DEBOUNCE_MS = 500;
const IMAGE_EXT = /\.(jpe?g|png)$/i;

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

const other = Number(await readFile(PIDFILE, "utf8").catch(() => 0));
if (other && other !== process.pid && alive(other)) {
  console.error(`[media] A dev server with a source-assets watcher is already running (pid ${other}). Stop it first.`);
  process.exit(1);
}
await mkdir(path.dirname(PIDFILE), { recursive: true });
await writeFile(PIDFILE, String(process.pid));

// Start from a fully synchronized state, whatever changed while the server was off.
await syncMedia({ quiet: true }).then(
  (r) => console.log(`[media] in sync: ${r.total} images (${r.encoded} encoded, ${r.removed} removed)`),
  (e) => console.warn(`[media] initial sync failed: ${e.message}`),
);

// Changes of interest: image files, or folders (no extension). Editor/Finder temp files are ignored.
const relevant = (name) => {
  if (!name) return true;
  const base = path.basename(name);
  if (base.startsWith(".") || base.startsWith("~") || /(~|\.tmp|\.crdownload|\.part)$/i.test(base)) return false;
  return IMAGE_EXT.test(base) || !path.extname(base);
};

let timer = null;
let running = false;
let again = false;

async function sync() {
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    do {
      again = false;
      const r = await syncMedia({ quiet: true });
      if (r.encoded || r.removed || r.changed) console.log(`[media] synced: ${r.encoded} encoded, ${r.removed} removed, ${r.total} total`);
    } while (again);
  } catch (e) {
    console.warn(`[media] sync failed: ${e.message}`);
  } finally {
    running = false;
  }
}

let watcher = null;
if (existsSync(SOURCE)) {
  watcher = watch(SOURCE, { recursive: true }, (_event, name) => {
    if (!relevant(name)) return;
    clearTimeout(timer);
    timer = setTimeout(sync, DEBOUNCE_MS);
  });
  watcher.on("error", (e) => console.warn(`[media] watcher error: ${e.message}`));
  console.log("[media] watching source-assets/ for changes");
} else {
  console.warn("[media] source-assets/ not found; not watching");
}

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const next = spawn(process.execPath, [nextBin, "dev", ...process.argv.slice(2)], { stdio: "inherit" });

let closing = false;
async function shutdown(code) {
  if (closing) return;
  closing = true;
  clearTimeout(timer);
  watcher?.close();
  if (!next.killed && next.exitCode === null) next.kill("SIGTERM");
  await rm(PIDFILE, { force: true });
  process.exit(code ?? 0);
}
next.on("exit", (code) => shutdown(code));
for (const sig of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(sig, () => shutdown(0));
