# Database Architecture & Migration Strategy

## 1. Guiding Principles

1. **Zero destructive operations on legacy collections.** Legacy collections (`blogs`, `galleries`, `users`) are **never dropped, overwritten, or modified**.
2. **New namespaced collections** (`posts`, `gallery_images`, `team_members`, `contents`, `settings`, `contact_messages`, `admins`, `activity_logs`, `sessions`) allow the new MERN platform to run side-by-side against a staging copy or even the same cluster without breaking the live EJS app.
3. **Idempotent, repeatable migration.** Every migrated document records `legacyId` (indexed, sparse unique). Re-running `npm run migrate` skips already-migrated records cleanly and updates nothing unexpectedly.
4. **Preserve every Cloudinary URL and `publicId`.** Migrated images are flagged `managed: false` so accidental deletes in staging/new UI cannot destroy legacy Cloudinary files.
5. **Never migrate the compromised legacy admin password.** Admin accounts are created explicitly via `npm run admin:create` with a freshly chosen strong password (or environment variables in CI/staging).

## 2. Collection Schema Map

| Legacy Collection | New Collection | Key Fields & Enhancements |
|---|---|---|
| `blogs` (`title`, `content`, `image{url,filename}`, `createdAt`) | `posts` | `title {hi,en}`, `slug` (unique), `excerpt {hi,en}`, `content {hi,en}` (sanitized HTML), `coverImage {url,publicId,provider,alt,managed}`, `status` (`draft`/`published`), `seo {title,description}`, `publishedAt`, `legacyId`, timestamps |
| `galleries` (`image{url,filename}`, `uploadedAt`) | `gallery_images` | `image {url,publicId,provider,width,height,alt,managed}`, `title {hi,en}`, `description {hi,en}`, `category` (`shelter`/`care`/`feeding`/`campaigns`/`events`/`team`/`other`), `featured`, `order`, `legacyId`, timestamps |
| `users` (`username`, `password`) | `admins` | `username` (unique, lowercase), `displayName`, `email`, `passwordHash` (bcryptjs cost 12), `failedLoginAttempts`, `lockUntil`, `lastLoginAt`, timestamps. **Not auto-migrated from `users`.** |
| *(hardcoded `team.ejs`)* | `team_members` | `name {hi,en}`, `designation {hi,en}`, `photo`, `photoPosition`, `order`, `active`, timestamps |
| *(hardcoded EJS pages)* | `contents` | `key` (unique: `home`/`about`/`mission`/`seva`/`contact`/`donation`/`social`/`privacy`), `data` (Zod-validated per key), `updatedBy`, timestamps |
| *(none)* | `settings` | Singleton (`key: 'site'`): `siteName {hi,en}`, `tagline {hi,en}`, `defaultLanguage`, `metaDescription {hi,en}`, `ogImage`, timestamps |
| *(none)* | `contact_messages` | `name`, `phone`, `email`, `subject`, `message`, `read`, `ipHash`, timestamps |
| *(none)* | `activity_logs` | `action`, `entity`, `label`, `actorId`, timestamps (capped/indexed by `createdAt`) |
| *(MemoryStore)* | `sessions` | Managed by `connect-mongo` (TTL auto-expiry) |

## 3. Migration & Validation Scripts

| Script | Command | Purpose |
|---|---|---|
| Seed fresh/staging DB | `npm run seed` | Seeds bilingual `contents`, `settings`, all 21 legacy `team_members`, and authentic local Gaushala gallery/sample items (idempotent; skips existing records) |
| Create Admin | `npm run admin:create` | Creates or resets an admin in `admins` via prompt or `ADMIN_USERNAME` / `ADMIN_PASSWORD` env vars (never hardcoded) |
| Migrate legacy DB | `npm run migrate` | Reads legacy `blogs` & `galleries` from `LEGACY_MONGODB_URI` (or same DB) and writes into `posts` & `gallery_images` in `MONGODB_URI`. Supports `--dry-run`. Writes `reports/migration-report.json`. |
| Validate migration | `npm run migrate:validate` | Compares counts between legacy `blogs`/`galleries` and new `posts`/`gallery_images`, checks `legacyId` integrity, verifies non-empty image URLs, and optionally runs HEAD checks (`--check-urls`). Writes `reports/validation-report.json`. |

## 4. Safe Staging-First Execution Flow

1. Take a backup of production Atlas (see Phase 0 backup scripts).
2. Restore the backup into a **staging database** (e.g., `gaushala_staging`).
3. Point `LEGACY_MONGODB_URI` to the staging copy of legacy collections and `MONGODB_URI` to `gaushala_staging`.
4. Run `npm run migrate -- --dry-run` and inspect the output.
5. Run `npm run migrate` and `npm run seed`.
6. Run `npm run migrate:validate -- --check-urls` and review `reports/validation-report.json`.
7. Verify `/blogs/:legacyId` redirects cleanly to `/blog/:slug` on the staging server.
8. Only after full sign-off, run the same repeatable scripts against the production target database.
