/**
 * Generates web derivatives from the private originals.
 *
 *   npm run media
 *
 * Workflow: drop original JPG/PNG files into a project's folder under ./source-assets and run
 * this script. Nothing has to be listed anywhere.
 *
 * - Discovers every .jpg/.jpeg/.png directly inside each folder in FOLDERS. Only source-assets
 *   is ever read, and nothing there is written, renamed or deleted. Generated files live in
 *   ./public/media and are never scanned as sources.
 * - Writes one WebP per image to ./public/media/<project>/<name>.webp. The name is the file
 *   name in lowercase (e.g. "Pg 4.JPG" -> "pg-4"), unless NAMED gives it a fixed name, which
 *   keeps existing ids stable. Re-running is idempotent: an unchanged original is not
 *   re-encoded, and byte-identical copies of one image are published once.
 * - Keeps derivatives in sync with the originals: added -> generated, changed -> regenerated,
 *   unchanged -> skipped, deleted -> its WebP removed (only WebPs recorded in the previous
 *   manifest; never originals, never files this script did not create).
 * - Also exported as syncMedia(), which the dev watcher (scripts/dev.mjs) calls whenever
 *   source-assets changes. Unchanged files are recognised by size + modified time and are not
 *   even re-read. Replaced files get a new `?v=` in their URL, so nothing stale is served.
 * - Writes ./src/content/media/manifest.json (original file, SHA-256, pixel sizes, any
 *   correction applied), so content files never hand-type image dimensions. Project pages
 *   show every discovered image (see getSlides in src/lib/slides.ts).
 * - A file whose name contains "thumbnail" (any case) is never a detail image. It is
 *   published as `<project>/thumbnail` and becomes that project's cover (see
 *   scripts/thumbnails.mjs). If a project has several such files, none is used and the
 *   ambiguity is reported.
 * - A file or folder marked "_보류" (on hold) stays out of the site: a marked file is skipped,
 *   and a marked folder (e.g. "curva_보류") skips that whole project. Removing the mark brings
 *   it back. Its WebPs are removed like any other deletion; originals are never touched.
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { findThumbnails } from "./thumbnails.mjs";

const ROOT = process.cwd();
const ORIGINALS = path.join(ROOT, "source-assets");
const OUT_DIR = path.join(ROOT, "public", "media");
const MANIFEST = path.join(ROOT, "src", "content", "media", "manifest.json");

/** Longest edge of a derivative, in pixels. Sized for ~1440px wide at 2x. */
const LONG_EDGE = 2560;
const WEBP = { quality: 90, effort: 5, smartSubsample: true };

const IMAGE_EXT = /\.(jpe?g|png)$/i;

/** Source folder (under source-assets/) -> project slug. A new project needs one line here. */
const FOLDERS = {
  about: "about",
  allabove: "above-all",
  curva: "curva",
  Encore: "encore",
  excusedme: "excused-me",
  iconography: "iconography",
  ikea: "ikea-rebrand",
  layers: "layers-najeonchilgi-exhibition",
  newspaper: "snail-newspaper",
};

/** Marks a file or folder as on hold. macOS may store Korean names decomposed, so names are normalized first. */
const HOLD = "_보류";
const onHold = (name) => name.normalize("NFC").includes(HOLD);

/** FOLDERS minus those renamed on hold. A folder that is simply missing still fails the sync. */
async function activeFolders() {
  const names = (await readdir(ORIGINALS)).map((name) => name.normalize("NFC"));
  return Object.entries(FOLDERS).filter(([folder]) => !names.includes(folder + HOLD));
}

/** Originals that are deliberately not published. Paths are relative to source-assets/. */
const EXCLUDE = new Set(["newspaper/_MG_6816_2.jpg"]);

/**
 * Optional per-file settings, keyed by path relative to source-assets/. `name` pins the id
 * (used by content files); `rotate` is applied to the derivative only (degrees clockwise).
 * Files not listed here are still published, named after their file.
 */
const NAMED = {
  "ikea/_MG_6842.jpg": { name: "mg-6842" },
  "ikea/_MG_6838.jpg": { name: "mg-6838" },
  "ikea/2.jpg": { name: "card-front" },
  // Scan was stored upside down; corrected in the derivative only.
  "ikea/img20260406_18463693.jpg": { name: "card-back", rotate: 180 },
  "ikea/IKEA-line-poster-21.jpg": { name: "line-poster-21" },
  "ikea/IKEA-line-poster-22.jpg": { name: "line-poster-22" },
  "ikea/IKEA-line-poster-23.jpg": { name: "line-poster-23" },
  ...Object.fromEntries(["02", "03", "04", "05", "06", "07"].map((n) => [`ikea/IKEA_2-${n}.jpg`, { name: `spec-poster-${n}` }])),
  ...Object.fromEntries(["08", "09", "10", "11", "13"].map((n) => [`ikea/IKEA-${n}.jpg`, { name: `label-${n}` }])),
  "ikea/IKEA.jpg": { name: "label-01" },
  "ikea/bfb7d74c-aef3-4acf-91ac-d25bb2b4965d.jpg": { name: "box" },
  "ikea/chatgpt-pouch.jpg": { name: "pouch" },
  "ikea/chatgpt-bottles.jpg": { name: "bottles" },
  "ikea/shampoo_1.jpg": { name: "shampoo-set" },
  "ikea/social-gallery.png": { name: "social-gallery" },
  "ikea/social-post.png": { name: "social-post" },

  ...Object.fromEntries(["6850", "6857", "6860", "6866", "6867", "6869", "6870", "6876"].map((n) => [`layers/_MG_${n}.jpg`, { name: `mg-${n}` }])),
  "layers/img20260406_184957341.jpg": { name: "poster-a" },
  "layers/img20260406_185026371.jpg": { name: "poster-b" },
  "layers/img20260406_19094318.jpg": { name: "flat-program" },
  "layers/img20260406_190943181.jpg": { name: "flat-tickets" },
  "layers/social-gallery.png": { name: "social-gallery" },
  "layers/social-post.png": { name: "social-post" },

  "newspaper/_MG_6816.jpg": { name: "mg-6816" },
  "newspaper/_MG_6731.jpg": { name: "mg-6731" },
  "newspaper/_MG_6796.jpg": { name: "mg-6796" },
  "newspaper/_MG_all.jpg": { name: "overview" },
};

const slug = (file) =>
  path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "image";

/** Finds every publishable original, in a stable order, and assigns each a unique id. */
async function discover(fingerprint) {
  const sources = [];
  const notes = [];
  for (const [folder, project] of await activeFolders()) {
    const files = (await readdir(path.join(ORIGINALS, folder), { withFileTypes: true }))
      .filter((e) => e.isFile() && IMAGE_EXT.test(e.name) && !/thumbnail/i.test(e.name) && !onHold(e.name))
      .map((e) => e.name)
      .sort((x, y) => x.localeCompare(y, "en", { numeric: true }));

    const seenHash = new Map();
    const taken = new Set(files.map((f) => NAMED[`${folder}/${f}`]?.name).filter(Boolean));
    for (const file of files) {
      const original = `${folder}/${file}`;
      if (EXCLUDE.has(original)) continue;

      const hash = (await fingerprint(original)).sha;
      if (seenHash.has(hash)) {
        notes.push(`${original}: byte-identical to ${seenHash.get(hash)}, published once`);
        continue;
      }
      seenHash.set(hash, original);

      const named = NAMED[original];
      let name = named?.name ?? slug(file);
      if (!named) {
        for (let n = 2; taken.has(name); n++) name = `${slug(file)}-${n}`;
        taken.add(name);
      }
      sources.push({ project, name, original, ...(named?.rotate ? { rotate: named.rotate } : {}) });
    }
  }
  return { sources, notes };
}

/**
 * Explicit thumbnail choices, used only when a project's source folder has no
 * file named "*thumbnail*" (the name-based convention always wins). Values are
 * paths relative to source-assets/. Currently empty: every project has a
 * thumbnail-named file.
 */
const THUMBNAIL_PICKS = {};

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const withoutQuery = (src) => src.split("?")[0];

const LOCK = path.join(ROOT, ".next", "media-sync.lock");
/** One sync at a time (watcher vs. a manual `npm run media`). A lock older than a minute is stale. */
async function withLock(fn) {
  await mkdir(path.dirname(LOCK), { recursive: true });
  for (let waited = 0; ; waited += 200) {
    try {
      await mkdir(LOCK);
      break;
    } catch {
      const age = await stat(LOCK).then((st) => Date.now() - st.mtimeMs, () => 0);
      if (age > 60_000) await rm(LOCK, { recursive: true, force: true });
      else if (waited > 30_000) throw new Error("media sync is already running");
      else await new Promise((r) => setTimeout(r, 200));
    }
  }
  try {
    return await fn();
  } finally {
    await rm(LOCK, { recursive: true, force: true });
  }
}

/**
 * Makes public/media and the manifest match source-assets exactly:
 * added -> generated, changed -> regenerated, unchanged -> untouched, deleted -> its WebP removed.
 * Reads source-assets only; writes only generated files.
 */
export async function syncMedia({ quiet = false } = {}) {
  return withLock(() => run(quiet));
}

async function run(quiet) {
  const log = quiet ? () => {} : (line) => console.log(line);
  const manifest = {};
  const previous = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));
  let encoded = 0;

  // Last known fingerprint of each original, so unchanged files are not re-read.
  const known = new Map(
    Object.values(previous)
      .filter((m) => m.original && m.originalSha256)
      .map((m) => [m.original.replace(/^source-assets\//, ""), { sha: m.originalSha256, size: m.originalSize, mtimeMs: m.originalMtimeMs }]),
  );
  const fingerprint = async (rel) => {
    const st = await stat(path.join(ORIGINALS, rel));
    const k = known.get(rel);
    if (k && k.size === st.size && k.mtimeMs === st.mtimeMs) return { sha: k.sha, size: st.size, mtimeMs: st.mtimeMs, cached: true };
    return { sha: sha256(await readFile(path.join(ORIGINALS, rel))), size: st.size, mtimeMs: st.mtimeMs, cached: false };
  };

  async function build(s) {
    const id = `${s.project}/${s.name}`;
    const prev = previous[id];
    try {
      const fp = await fingerprint(s.original);
      // Thumbnails are replaced in place by their owner, so their URL carries a hash of the source;
      // detail images get the same protection through a `?v=` query on the URL.
      const fileName = s.name === "thumbnail" ? `thumbnail.${fp.sha.slice(0, 8)}.webp` : `${s.name}.webp`;
      const outPath = path.join(OUT_DIR, s.project, fileName);
      const src = `/media/${s.project}/${fileName}` + (s.name === "thumbnail" ? "" : `?v=${fp.sha.slice(0, 8)}`);
      const existed = await stat(outPath).then(() => true, () => false);

      const same = existed && prev?.originalSha256 === fp.sha && withoutQuery(prev.src) === withoutQuery(src) && (prev.rotatedDegrees ?? 0) === (s.rotate ?? 0);
      if (same) {
        manifest[id] = { ...prev, src, originalSize: fp.size, originalMtimeMs: fp.mtimeMs };
      } else {
        const input = await readFile(path.join(ORIGINALS, s.original));
        const meta = await sharp(input).metadata();
        await mkdir(path.dirname(outPath), { recursive: true });
        let pipeline = sharp(input);
        if (s.rotate) pipeline = pipeline.rotate(s.rotate);
        const info = await pipeline
          .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: "inside", withoutEnlargement: true })
          .webp(WEBP)
          .toFile(outPath + ".tmp");
        await rename(outPath + ".tmp", outPath);
        encoded++;
        manifest[id] = {
          src,
          width: info.width,
          height: info.height,
          original: `source-assets/${s.original}`,
          originalSha256: fp.sha,
          originalSize: fp.size,
          originalMtimeMs: fp.mtimeMs,
          originalWidth: s.rotate === 90 || s.rotate === 270 ? meta.height : meta.width,
          originalHeight: s.rotate === 90 || s.rotate === 270 ? meta.width : meta.height,
          ...(s.rotate ? { rotatedDegrees: s.rotate } : {}),
        };
        const kb = Math.round((await stat(outPath)).size / 1024);
        log(`${id.padEnd(48)} ${info.width}x${info.height}  ${kb} KB  <- ${s.original}`);
      }
    } catch (err) {
      // Typically a file that is still being copied. Keep what we had; the next change event retries.
      console.warn(`skipped ${s.original}: ${err.message}`);
      if (prev) manifest[id] = prev;
    }
  }

  const { sources, notes } = await discover(fingerprint);
  for (const s of sources) await build(s);
  if (notes.length) log("\nNotes:\n  " + notes.join("\n  "));

  // Thumbnail-named files take priority as each project's cover.
  const folders = new Map((await activeFolders()).map(([folder, project]) => [project, folder]));
  const thumbnailReport = [];
  for (const [project, folder] of folders) {
    const found = findThumbnails((await readdir(path.join(ORIGINALS, folder))).filter((name) => !onHold(name)));
    const pick = THUMBNAIL_PICKS[project];

    let relative = null;
    let why = "";
    if (found.status === "one") {
      relative = `${folder}/${found.files[0]}`;
      why = "thumbnail-named file";
    } else {
      if (found.status === "ambiguous") {
        thumbnailReport.push(`${project}: AMBIGUOUS, ${found.files.length} thumbnail-named files (${found.files.join(", ")}). None of them used; keep only one.`);
      }
      if (pick) {
        relative = pick;
        why = "explicit pick in THUMBNAIL_PICKS";
      }
    }

    if (!relative) {
      thumbnailReport.push(`${project}: no thumbnail (current cover kept)`);
      continue;
    }

    const already = sources.find((s) => s.original === relative);
    if (already && manifest[`${project}/${already.name}`]) {
      // Already published under another name: alias it instead of duplicating the file.
      manifest[`${project}/thumbnail`] = { ...manifest[`${project}/${already.name}`] };
      thumbnailReport.push(`${project}: thumbnail = ${relative} [${why}] -> aliases ${project}/${already.name}`);
    } else {
      await build({ project, name: "thumbnail", original: relative });
      thumbnailReport.push(`${project}: thumbnail = ${relative} [${why}]`);
    }
  }
  log("\nThumbnails:\n  " + thumbnailReport.join("\n  "));

  // Sync deletions: a derivative the previous manifest recorded, that no current entry uses any more,
  // belongs to a source that was deleted or renamed. Only such files are removed. Anything this script
  // never recorded (your own files, stray images) is left alone, and originals are never touched.
  const stillUsed = new Set(Object.values(manifest).map((m) => withoutQuery(m.src)));
  const removed = [];
  for (const src of new Set(Object.values(previous).map((m) => withoutQuery(m.src)))) {
    if (stillUsed.has(src) || !/^\/media\/[^/]+\/[^/]+\.webp$/.test(src)) continue;
    const file = path.join(ROOT, "public", src);
    if (!file.startsWith(OUT_DIR + path.sep)) continue;
    if (await rm(file).then(() => true, () => false)) removed.push(src);
  }
  if (removed.length) log("\nRemoved derivatives whose source no longer exists:\n  " + removed.join("\n  "));

  // Rewrite the manifest only when it changed, so the dev server does not reload for nothing.
  const next = JSON.stringify(manifest, null, 2) + "\n";
  const current = await readFile(MANIFEST, "utf8").catch(() => "");
  if (next !== current) {
    await mkdir(path.dirname(MANIFEST), { recursive: true });
    await writeFile(MANIFEST, next);
  }

  const total = Object.keys(manifest).length;
  log(`\n${total} derivatives in ${path.relative(ROOT, MANIFEST)} (${encoded} encoded, ${total - encoded} unchanged or aliased, ${removed.length} removed)`);
  return { encoded, removed: removed.length, total, changed: next !== current };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await syncMedia();
}
