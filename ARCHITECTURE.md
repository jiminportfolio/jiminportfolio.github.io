# Architecture Proposal: Jimin An Portfolio

Status: **Phase 1 (public site foundation) implemented; Phases 2–6 are proposals only.** Nothing beyond Phase 1 exists yet. See section 7 for exactly what Phase 1 contains.

## 1. Environment findings (inspected 2026-09-18)

| Item | Result |
|---|---|
| OS / arch | macOS 14.4, arm64 (Apple Silicon) |
| Node.js | v24.21.0 |
| npm | 11.19.0 |
| pnpm / yarn / bun | not installed |
| Docker / Compose | **not installed** |
| git | 2.39.3 (Apple) |
| Disk | 101 GiB free of 926 GiB (89% used) |
| Repository | `/Users/jiminan/Documents/jimin-portfolio` is **empty** and **not a git repository** |

Consequences:
- Greenfield project; no existing code constrains us.
- Docker is absent, so local development must not depend on it. Docker is only required for the production image build, which can happen in CI or on the server, or locally after installing Docker Desktop/OrbStack/Colima.
- The disk is fairly full. Original artwork and derived images should live on a configurable path (possibly an external drive) rather than inside the repo.
- Package manager: use npm (already present) unless you want pnpm. This is a low-stakes choice; I default to npm to avoid extra installs.

## 2. Assumptions (please correct any that are wrong)

1. Single owner/admin (Jimin). No public accounts, comments, or multi-tenant needs.
2. Public site is read-mostly, mostly static: project pages with image galleries, about, contact.
3. "Local folder ingestion" means: a folder on Jimin's Mac (e.g. `~/Portfolio-Inbox/<project-name>/`) containing exported images/PDFs, and possibly a text note. It does **not** mean the production server can read her laptop's disk.
4. "Custom self-managed hosting" means a rented VPS or home server that Jimin controls, not Vercel/Netlify. Monthly budget is roughly the price of a small VPS ($5–10) plus a domain.
5. AI drafts (title, description, tags, alt text, credits-to-confirm) come from an LLM API (Anthropic Claude). Cost is per project, small, and bounded by a monthly cap.
6. "Email notifications" means mail to Jimin when a draft is ready for review, and possibly on contact-form submissions. Not marketing/newsletter email.
7. Originals are large (PSD/AI/TIFF/high-res PNG possible). The web only needs derived JPEG/WebP/AVIF; originals are archived, not served.
8. Traffic is low (portfolio scale). One server is enough; no HA requirement.
9. Some client work may be under NDA. Drafts and unpublished assets must never be publicly reachable or sent to third parties without explicit approval.

## 2a. Decisions made (2026-09-18)

These supersede the open questions in section 6 and any conflicting assumption above.

1. **Hosting**: VPS provider undecided; chosen at deployment (Phase 5).
2. **Domain and email providers**: undecided; not needed until Phase 4/5.
3. **NDA / AI policy**: some future projects may be under NDA. **AI processing is always opt-in per project.** No project file is ever sent to an AI API automatically; each project needs an explicit approval flag set by Jimin before any AI job may be enqueued, and the worker refuses to run an AI job for a project without it. The default for every project is "AI off". This replaces the earlier "opt-out" wording in section 4.
4. **Ingestion file policy**:
   - Accepted: JPG, PNG, WebP, GIF, MP4, PDF, TXT, Markdown.
   - **Not uploaded or processed automatically**: PSD, AI, INDD and other large working/source files. The sync CLI skips them (and reports that it skipped them); they can only be added by a deliberate manual action, if at all.
   - Consequence: the derivative pipeline must handle video (MP4 poster frame, size limit; transcoding is out of scope until needed) and PDF (first-page preview) in addition to images. Exact size limits are set in Phase 3.
5. **Package manager**: npm.
6. **Docker**: not required for local development. Docker is installed and tested only before production deployment (Phase 5).

## 3. Proposed architecture

### 3.1 Components

```
 Jimin's Mac                               VPS (Docker Compose)
┌──────────────────┐   HTTPS + token    ┌──────────────────────────────────────┐
│ ~/Portfolio-Inbox│  (upload CLI)      │ Caddy (TLS, reverse proxy)           │
│  └ project-x/    │ ─────────────────▶ │   ├─▶ web: Next.js (public + /admin) │
│ portfolio-sync   │                    │   │      API routes / server actions │
│ (Node CLI)       │                    │   └─▶ (no other public ports)        │
└──────────────────┘                    │ worker: Node process (same image)    │
                                        │   image derivatives (sharp),         │
                                        │   AI draft jobs, email sending       │
                                        │ SQLite (WAL) on volume               │
                                        │ /data/originals  (private)           │
                                        │ /data/public-media (derived, served) │
                                        └───────────┬──────────────────────────┘
                                                    │ nightly encrypted backup
                                                    ▼
                                        S3-compatible bucket (B2/R2/Hetzner)
```

- **Web**: Next.js (App Router) + TypeScript. Public pages use static generation/ISR from published records; `/admin` is server-rendered and authenticated. Pin the exact Next.js version at scaffold time and verify its current docs then; I have not verified version-specific behavior yet.
- **Database**: SQLite via Drizzle ORM. Rationale: one owner, low traffic, zero extra service, trivial backup, works locally without Docker. Escape hatch: Drizzle also supports Postgres if needs grow. Caveat: web and worker must run on the same host/volume; do not put the DB file on network storage.
- **Worker**: a small Node process using a DB-backed job table (no Redis). Jobs: `derive-images`, `draft-project`, `send-email`. Retries with backoff, idempotent by job key.
- **Ingestion (`portfolio-sync` CLI)**: runs on the Mac, watches or scans the inbox folder, hashes files (SHA-256), and uploads new/changed files to an admin-only ingest endpoint with a scoped API token. Chosen over exposing the Mac or mounting its disk to the server. It can be run manually first (`portfolio-sync push ./project-x`) and made a watcher later.
- **AI drafting**: worker sends *downscaled derivatives* (not originals) plus folder name/notes to the Claude API and stores structured output (title, summary, description, tags, per-image alt text, suggested order/cover) as a **draft revision**. Model choice and prompt live in config; details verified against current API docs at implementation time.
- **Approval workflow**: state machine `ingested → processing → draft_ready → approved → published` (plus `rejected`/`unpublished`). Only `published` records are ever queried by public routes, enforced in one data-access function, and covered by tests. AI never sets state past `draft_ready`. Publish is an explicit admin action that snapshots the approved revision.
- **Email**: transactional provider over HTTPS/SMTP (Resend, Postmark, or SES; pick by free tier at Phase 4). Notify on `draft_ready` with a link to `/admin/drafts/<id>` (link requires login, contains no content beyond the title). Optional contact form goes to the same channel with rate limits and a honeypot.
- **Auth**: single admin. Passkey (WebAuthn) or password + TOTP, secure httpOnly session cookie, login rate limiting. Ingest API uses a separate, revocable, hashed token.

### 3.2 Storage layout

```
/data/originals/<projectId>/<sha256>.<ext>     private, never served
/data/public-media/<projectId>/<hash>-<w>.avif|webp|jpg   served by Caddy, immutable cache
/data/db/portfolio.sqlite                       WAL mode
```
- Content-addressed names give dedupe and safe cache headers.
- Originals are archived and backed up; only derivatives are public. Published derivatives have EXIF/GPS stripped.
- Derivatives are generated with sharp at a fixed width ladder (e.g. 480/960/1600/2400).
- Unpublished projects' derivatives live in a **separate private path** and are served only through an authenticated route, so a guessed URL cannot expose a draft. They are moved/linked to public-media on publish.

### 3.3 Local development (no Docker required)
- `npm run dev` for Next.js, `npm run worker` for the worker, SQLite file under `./.local-data/` (gitignored). Email uses a console/file transport; AI calls use a real key from `.env.local` or a recorded fixture mode.
- Optional `docker compose` file added in the deployment phase, to be tested only once Docker is installed. I will not claim it works until run.

### 3.4 Production
- One small VPS (2 vCPU / 2–4 GB is enough for sharp on modest images), Ubuntu LTS, SSH keys only, firewall allowing 22/80/443, unattended security upgrades.
- Docker Compose: `caddy`, `web`, `worker`. Caddy handles automatic TLS. Images built in GitHub Actions and pulled, or built on the box.
- Secrets in a root-owned `.env` on the server (not in git); rotate on suspicion.
- Backups: nightly SQLite `.backup` + originals sync (restic or rclone) to an off-site bucket with encryption. A restore is documented and rehearsed before launch.
- Approximate cost: VPS $4–8/mo, domain ~$1/mo, backup storage ~$1/mo, AI usage capped (e.g. a few dollars), email on free tier. Estimates, not quotes; verify current pricing.

## 4. Risks and mitigations

**Security**
- *Admin takeover* → passkey/TOTP, rate limits, short session, admin path not indexed, audit log.
- *Malicious/oversized upload* (image bombs, polyglots, path traversal) → server-side type sniffing (not extension), size and pixel-count limits, sharp `limitInputPixels`, generated filenames only, never execute or serve originals.
- *Draft/NDA leakage* → publish gate in one place, private draft media route, tests asserting unpublished content is unreachable; AI provider receives only derivatives and only for projects Jimin has explicitly opted in (per-project opt-in, default off).
- *Prompt injection via file names, PDF text, or metadata* → AI output is treated as untrusted text, rendered escaped, never executes tools, and requires human approval.
- *Secrets leakage* (API keys, ingest token) → env-only, no `NEXT_PUBLIC_` for secrets, gitignore verified before first commit.
- *Email abuse / header injection / spoofing* → provider SDK, validated fields, SPF/DKIM/DMARC on the domain.
- *Dependency supply chain* → lockfile committed, `npm audit`/Dependabot, minimal dependencies.

**File storage**
- Single-disk failure or server loss → off-site encrypted backups; test restores.
- Disk exhaustion (originals are big) → per-project size caps, disk usage alert email, option to move originals to object storage later behind a small storage interface.
- SQLite corruption/locks → WAL, single writer path, backups via the `.backup` API, not file copy.
- Local Mac disk is 89% full → keep the inbox small and let the CLI optionally move processed folders to an archive.
- Copyright/credit correctness on AI-written text → drafts flag unknown credits; human must confirm.

**Deployment**
- Docker not installed locally → build/test images in CI, or install a runtime before Phase 5.
- Self-hosting uptime and patching are on you → keep the stack small; document the runbook; uptime monitor with email alert.
- Next.js image optimization and caching misconfiguration → serve pre-generated derivatives directly via Caddy; avoid depending on runtime optimization.
- Single point of failure → accepted for a portfolio; static export fallback of published pages is possible later.
- Home hosting variant (if chosen) adds dynamic IP, ISP port blocks, and exposure of the home network; a VPS or Cloudflare Tunnel is preferred.

## 5. Phased implementation plan

| Phase | Goal | Exit criteria |
|---|---|---|
| 0. Foundations | `git init`, `.gitignore`, Next.js + TS scaffold, lint/format/test tooling, env validation | App runs locally; `npm test` and typecheck pass in CI |
| 1. Public site foundation (**done**, see section 7) | Next.js pages (Home, Work, About, Contact, project detail), reusable components, typed file-based content layer, layout registry, publish-only accessor. **No database.** | Typecheck, lint and production build pass; draft project verified unreachable (manual fixture check, no automated tests yet) |
| 2. Data model + admin + auth | Drizzle/SQLite schema (projects, assets, revisions, jobs) replacing the static content files behind the same accessor functions; login (passkey or TOTP), admin project list/editor, manual create/approve/publish/unpublish | Full manual publish flow works with no AI/ingest |
| 3. Ingestion | Upload endpoint, `portfolio-sync` CLI, validation, hashing, sharp derivatives via worker | Folder push produces `ingested` project with derivatives; bad files rejected |
| 4. AI drafts + email | Per-project AI opt-in, Claude drafting job, revision storage, review UI with diff/edit, notification emails, cost cap | Draft appears in admin and email is received; nothing auto-publishes |
| 5. Deployment | Choose VPS/domain/email providers, install Docker locally, Dockerfile, Compose, Caddy, server hardening, backups, monitoring, DNS/mail auth | Live on domain; restore rehearsal succeeded |
| 6. Polish | Performance, accessibility, SEO/OG images, contact form, watch mode for CLI | Lighthouse/a11y targets agreed and met |

Each phase ends with a working, testable increment. Statements of completion will only be made after running the corresponding checks.

## 6. Decisions

Answered in section 2a. Still open for later: VPS provider, domain, email provider (all deferred to Phases 4–5), and final visual art direction (defined separately; Phase 1 styling is deliberately neutral).

## 7. Phase 1 as built

Scope: public site only. Explicitly **not** built: database, admin, authentication, AI, ingestion/folder watcher, email, deployment, contact form.

- Stack: Next.js 16.3.5, React 19.2.8, TypeScript (strict), npm, plain CSS modules with CSS-variable design tokens. No UI libraries.
- Routes: `/`, `/work`, `/work/[slug]` (statically generated from published slugs), `/about`, `/contact`, plus a 404 page.
- Content is separated from presentation:
  - `src/lib/types.ts`: data shapes (project, blocks, layout ids, about, contact).
  - `src/content/*`: the data itself. **All of it is currently empty**: no projects, no about text, no contact details. Pages show neutral "not yet provided" states. Nothing was invented.
  - `src/lib/projects.ts`: the only way pages read projects; it applies the `status === "published"` gate. Phase 2 can swap the backing store here.
- Per-project layouts: a project has a `layout` id; `src/components/project-layouts/index.ts` maps ids to components (a `Record` keyed by the id union, so the compiler forces registration). Only `default` exists.
- Project bodies are ordered blocks (`text`, `image`, `imageGrid`, `video`) rendered by `ProjectBlockView`, so layouts arrange blocks without redefining them.
- Reusable UI: `Container`, 12-column `Grid`/`GridItem` with per-breakpoint spans, `Heading`/`Text`/`Eyebrow`, `PageHeader`, `EmptyState`, site header/footer, project card/grid.
- Media: local files under `public/`, rendered with `next/image` (width/height required in data). Remote images are not configured.
- Verification performed: `npm run typecheck`, `npm run lint`, `npm run build` all pass on the empty content. A temporary fixture (one published, one draft project with images) was used to confirm rendering, that the draft returns 404, and that unknown slugs return 404; the fixture was then removed. There is no automated test suite yet; adding one is a candidate for Phase 2.
- Known limits: no responsive visual review was done in a real browser; dark mode follows the OS setting via tokens; `next/image` optimization at runtime requires the Node server (fine for the planned deployment).

## 8. Visual system v1 (2026-09-18)

Design only; the content architecture, data layer and layout registry are unchanged (additions: optional `Project.category`, `SiteConfig.role`, `src/content/home.ts`).

- **Palette:** black/white with grey for secondary text and hairlines. No shadows, gradients, radii or dark-mode variant. Tokens live in `src/app/globals.css`.
- **Type:** Source Sans 3 (humanist) via `next/font/google` in `src/app/fonts.ts`; swap that one file to change typeface. Scale is deliberately small (body ~17px, page titles up to 40px). Note: `next build` downloads the font from Google, so the first build needs network access.
- **Grid:** 12 columns, one `--gutter` token. Project grid is 2 columns from tablet (48rem) up and 1 on mobile; images keep their own proportions. In development, press `G` to toggle a 12-column overlay.
- **Home:** name/role, intro area (empty until `home.ts` has copy), "Selected work" header, then the first projects.
- **Motion:** page fade/rise (`app/template.tsx`), staggered card entrance, 1.02 image zoom on hover, underline fades on links. All disabled under `prefers-reduced-motion`.
- **Placeholders:** with no published projects, development builds show four grey tiles at mixed aspect ratios to judge the grid. They never render in production.
- **Verified:** typecheck, lint and production build pass; a temporary fixture (landscape and portrait covers) confirmed cards, metadata and detail layout render, then was removed. Not yet reviewed visually in a browser by me.

## 9. Real content and asset workflow (2026-09-18)

- **Originals** live in `./source-assets/<folder>/` (git-ignored, never served, never modified). Nothing in `public/` is an original.
- **Web derivatives**: `npm run media` (`scripts/generate-media.mjs`) reads the originals and writes one WebP per published image (longest edge 2560px, quality 90) to `public/media/<project>/`, plus `src/content/media/manifest.json` recording each derivative's original path, the original's SHA-256, pixel sizes and any correction (the IKEA back card is rotated 180° in its derivative only). Only images listed in the script's `SOURCES` are published; `newspaper/_MG_6816_2.jpg` is deliberately not listed.
- `next/image` serves responsive sizes from those derivatives (quality 85; only `/media/**` may be optimized).
- Projects live one per file in `src/content/projects/`, using `media(id, alt)` so dimensions come from the manifest.
- Project pages compose media with block types: `image` (`full` | `wide` | `inset`), `imagePair`, `imageGrid`, `video`, `text`. Home/Work covers are shown in a uniform 3:2 frame (display crop only); detail pages keep natural ratios.
- Known simplification: one derivative size per image (no width ladder yet); a pre-generated ladder remains a later option.

## 10. Editorial rules, labels, browsing (2026-09-19)

- **Rules:** one weight, `--rule` (1px solid black) in `globals.css`, drawn by `components/ui/Rule.tsx` (aligned to the container edges). Used under the header, above and below the filter row, at the start of each grid row after the first, and above the footer.
- **Project label:** `CATEGORY | Title` on a solid white block at the image's top-left corner (black type, sharp corners). No per-image text colour anymore; the `textColor` field was removed. Year is not shown on cards.
- **Thumbnails:** `npm run media` looks in each project's source folder for an image whose name contains "thumbnail" (any case; jpg/png/webp). Exactly one is published as `<project>/thumbnail` and always wins as the cover via `cover()` in `src/content/media`. Several are reported as ambiguous and none is used. None: the fallback cover in the project file is kept.
- **Browsing:** `ProjectBrowser` (client) combines category filter (categories derived from the data), A-Z / Z-A sort, and My Favorites. State is local, and the server renders the full grid in default order. Favorites are set only by `favorite: true` in a project file; Above All, Curva and Snail Newspaper are marked.
- **Layers** is titled "Layers"; its slug and asset folder names are unchanged so the route and files stay stable.

## 11. Natural-ratio project grid (2026-09-19)

- **Thumbnails:** `npm run media` uses a source-folder file whose name contains "thumbnail" if there is exactly one; otherwise an explicit pick in `THUMBNAIL_PICKS` (`scripts/generate-media.mjs`); otherwise the project file's fallback cover. Current picks: ikea-rebrand = `ikea/img20260406_18463693.jpg` (aliases the existing `card-back` derivative), snail-newspaper = `newspaper/_MG_6816_2.jpg` (published only as `snail-newspaper/thumbnail.webp`). layers uses its fallback cover. Originals are never renamed or modified.
- **Grid:** thumbnails keep their own aspect ratio (no crop). `lib/masonry.ts` gives each card a height in units of 1/200 column width; the server places each card, in reading order, in the shortest column for 1, 2 and 3 columns; CSS (`ProjectGrid.module.css`) picks the placement per breakpoint (1 column, 2 from 40rem, 3 from 64rem) using rows exactly one unit tall (container query units). DOM order is the reading order.
- **Caption:** `category | title` sits above each image (left-aligned, no background; category and `|` at 50%). The white capsule labels and per-row rules were removed. The filter no longer has A-Z / Z-A.

## 12. Zilla Slab and the "works" heading (2026-09-19)

- **Typeface:** Zilla Slab (weights 400, 500, 600) via `next/font/google`, chosen once in `src/app/fonts.ts` and exposed as `--font-sans` in `globals.css`. Every component reads `--font-sans`; the intro animation uses it too (JIMIN / DESIGN stay uppercase, at weight 600). This supersedes the IBM Plex Sans note in earlier sections.
- **Homepage:** the introduction block (and `content/home.ts`) was removed. The page is now a large lowercase "works" heading (`PageHeader size="display"`, weight 400, `--text-display` = clamp(3.5rem, 1rem + 10vw, 9.5rem)), then the filter and the grid.

## 13. Parentheses language and the welcome intro (2026-09-19)

- **Parentheses as a motif:** shared tokens in `globals.css` (`--paren-reserve`, `--paren-shift`, `--paren-dur`, `--paren-ease`; duration is 0 under reduced motion). `components/ui/Parens.tsx` wraps a label in real `(` `)` characters that slide out on hover/focus or when active, in space that is always reserved so neighbours never move. Used by the nav (`NavLink`, active page) and the filters (`ProjectFilter`, selected item). The old underline states are gone.
- **Header identity:** `( )` in a fixed-size slot; on hover/focus the name opens between the parentheses (grid `0fr` to `1fr`, text centred in its clip). The link keeps `aria-label="jimin an, home"`.
- **Intro:** `components/intro/WelcomeSequence.tsx` (timings in `TIMING`, easings in `EASE_*`): left-to-right `clip-path` reveal of "welcome to my portfolio"; a `( )` pair falls from above the screen and lands with a squash and rebound; the parentheses move apart while "hope you like it :)" is uncovered from the centre by a clip opening in step with them. `Intro.tsx` (mount, skip, exit) is unchanged. Reduced motion: no movement.
- **Heading:** the homepage "works" heading is half its previous size (`--text-display`: 76px on desktop).

## 14. Uniform 3:4 thumbnails (2026-09-19)

- **Grid:** every card is the same width with a 3:4 frame and `object-fit: cover` (cropping applies only to grid thumbnails; project pages and originals are never cropped). 3 columns from 64rem, 2 from 40rem, 1 below; rows align. `lib/masonry.ts` was removed.
- **Thumbnails:** `source-assets/{ikea,layers,newspaper}/thumbnail.png` (612x792) are picked by the name-based rule, so `THUMBNAIL_PICKS` is empty. Derivatives keep the native size (no upscaling).
- **Cache:** `npm run media` now clears the `next/image` cache (`.next/cache/images`, `.next/dev/cache/images`), because replacing a derivative in place otherwise keeps serving the old picture. On a production server, clear `.next/cache/images` (or deploy a fresh build) after replacing derivatives.
- **Header:** the identity is a static `(jimin an)` link and the rule under the header was removed.

## 15. Heading row, no rules, cache-proof thumbnails (2026-09-20)

- **Layout:** `ProjectBrowser` renders a heading row (title left, filter right, shared baseline; stacks below 40rem) followed by the grid. All horizontal rules were removed (header, filter, grid, footer), along with `components/ui/Rule` and the `--rule` token; hierarchy now comes from type, spacing and the grid. The filter is a single text group (all, categories, my favorites) with the same `( )` interaction.
- **Thumbnail URLs:** thumbnail derivatives are named `thumbnail.<first 8 chars of the source's SHA-256>.webp`. Replacing a source therefore produces a URL that has never existed, so neither the server's `next/image` cache nor a browser can serve the previous picture. `npm run media` deletes its own earlier `thumbnail*.webp` in that project folder (never originals, never other files) and still clears the `next/image` cache.

## 16. Heading + filter as one group; dev-cache note (2026-09-20)

- **Layout:** `ProjectBrowser` renders "works" and the filter as one left-aligned flex group (`gap: var(--space-2) var(--space-4)`, shared baseline, no `space-between`); the filter wraps under the heading when there is not enough room.
- **Dev note:** `not-found.tsx` uses `PageHeader`, so `PageHeader`'s stylesheet is part of every route's payload. In a long-lived dev tab, hot-updating that stylesheet on a page that does not render `PageHeader` could raise "No link element found for chunk ...PageHeader_module...css". It is dev-only (HMR), not a code fault: restart `next dev` after clearing `.next`. Avoid running `next build` while `next dev` is running.

## 17. Holding work back with `_보류` (2026-10-31)

- **Rule:** a file or folder under `source-assets/` whose name is marked `_보류` stays off the site. A marked file is skipped; a marked project folder (`<folder>_보류`, where `<folder>` is its key in `FOLDERS`) skips the whole project. Removing the mark brings it back on the next sync. Originals are never touched.
- **Empty projects:** `lib/projects.ts` also hides any published project with no blocks, so a held project leaves the grid, the filter and its route (404) without editing its content file.
