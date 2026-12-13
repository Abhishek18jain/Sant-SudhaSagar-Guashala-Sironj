# Sant Sudhasagar Gaushala (Jeev Daya) — Modern MERN Platform

Complete bilingual (Hindi default + English) public website and secure admin CMS for **Sant Sudhasagar Gaushala (Jinoday Jeev Daya Kendra), Sironj, District Vidisha, Madhya Pradesh**, migrated from the legacy Express/EJS application.

## Technology Stack

- **Frontend (`apps/client`):** React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack Query, React Hook Form + Zod, i18next, TipTap rich-text editor, Radix UI Dialog, Yet Another React Lightbox, Lucide React, Motion.
- **Backend (`apps/server`):** Node.js, Express 5, TypeScript, MongoDB Atlas + Mongoose, MongoDB-backed HTTP-only sessions (`connect-mongo`), Cloudinary + Sharp + `file-type` image pipeline, `sanitize-html`, Helmet, CORS, Rate Limiting, Pino logging.
- **Shared (`packages/shared`):** Shared Zod validation schemas, i18n error keys, bilingual string helpers, and TypeScript DTOs.

## Quick Local Setup

### Prerequisites
- Node.js 20.19+ (tested on Node 23.5)
- MongoDB Atlas URI **or** built-in local dev MongoDB launcher (`npm run dev:db`)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
copy .env.example .env
```
Edit `.env` and set `MONGODB_URI`, `SESSION_SECRET`, and (optionally for local dev) Cloudinary credentials. When Cloudinary credentials are omitted in development, uploaded images automatically store locally under `apps/server/storage/uploads/` and are served at `/media/uploads/`.

> **No local MongoDB installed?** Start an isolated local persistent MongoDB instance in terminal 1:
> ```bash
> npm run dev:db
> ```
> Then use `MONGODB_URI=mongodb://127.0.0.1:27017/gaushala_dev` in `.env`.

### 3. Seed Content & Create Admin Account
```bash
npm run seed
npm run admin:create
```
`npm run seed` is idempotent: it seeds all 8 bilingual content sections (preserving authentic Hindi copy from the legacy site), all 21 team members with portraits, authentic Gaushala gallery photos, and initial blog posts.
`npm run admin:create` prompts for a username and strong password (never hardcoded).

### 4. Run Development Servers
```bash
npm run dev
```
- Public website: `http://localhost:5173`
- Admin dashboard: `http://localhost:5173/admin/login`
- Backend API: `http://localhost:4000/api/health`

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Run Express API (`:4000`) and Vite React client (`:5173`) concurrently |
| `npm run dev:db` | Launch local persistent dev MongoDB (`mongodb-memory-server`) |
| `npm run build` | Type-check and build both client (`dist/`) and server (`dist/`) |
| `npm run start` | Start production Express server (serves built client SPA if present) |
| `npm run typecheck` | Run TypeScript checks across all workspaces |
| `npm run lint` | Run ESLint across the entire monorepo |
| `npm run test` | Run backend integration tests + frontend component tests |
| `npm run seed` | Idempotently seed bilingual content, settings, team, and local media |
| `npm run admin:create` | Create or update an admin account securely |
| `npm run assets:import` | Re-import & optimize verified legacy images from `../uploads` & `../public` |
| `npm run migrate` | Migrate legacy `blogs` & `galleries` collections (supports `-- --dry-run`) |
| `npm run migrate:validate` | Validate migrated counts & optional image URL HEAD checks (`-- --check-urls`) |

## Documentation Index

- [docs/PROJECT_AUDIT.md](docs/PROJECT_AUDIT.md) — Legacy codebase audit & content findings
- [docs/FEATURE_MAPPING.md](docs/FEATURE_MAPPING.md) — Legacy → MERN feature mapping
- [docs/ASSET_INVENTORY.md](docs/ASSET_INVENTORY.md) — Complete media inventory & optimization plan
- [docs/DATABASE_MIGRATION.md](docs/DATABASE_MIGRATION.md) — Schemas & safe staging migration workflow
- [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) — Architecture & visual design system
- [docs/API.md](docs/API.md) — Complete REST API reference
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Render production deployment guide
- [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md) — Automated & browser verification report
- [docs/PROGRESS.md](docs/PROGRESS.md) — Stage-by-stage completion log
