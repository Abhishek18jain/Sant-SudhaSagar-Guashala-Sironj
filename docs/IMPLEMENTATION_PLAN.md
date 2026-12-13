# Implementation Plan: Sant Sudhasagar Gaushala (MERN + TypeScript)

## 1. Architecture Overview

Monorepo under `C:\Jeev Daya\jeev-daya` (sibling to the untouched legacy app):
- `packages/shared`: Zod schemas, i18n validation keys, bilingual `LocalizedString` helpers, and shared TypeScript DTOs.
- `apps/server`: Express 5 + TypeScript + Mongoose REST API, Mongo-backed sessions (`connect-mongo`), Cloudinary/local upload pipeline (`multer` memory storage + `file-type` MIME sniffing + `sharp` optimization), HTML sanitization (`sanitize-html`), structured logging (`pino`), SEO (`sitemap.xml`, `robots.txt`, legacy 301 redirects).
- `apps/client`: React 19 + Vite + TypeScript + Tailwind CSS v4 + React Router + TanStack Query + React Hook Form + Zod + i18next (Hindi default, English toggle) + TipTap rich text editor + Radix Dialog + Yet Another React Lightbox + Lucide icons + Motion (used sparingly).
- `scripts/`: Legacy asset optimization & manifest importer (`import-legacy-assets.mjs`).
- `docs/`: Architecture, audit, feature mapping, asset inventory, migration, API, testing, deployment, and live progress tracking.

## 2. Visual & Design System

- **Palette:** Warm Ivory `#FAF7F0`, Soft Cream `#F2ECE0`, Earth Brown `#49372D`, Saffron `#C98228`, Sage Green `#829477`, White `#FFFFFF`.
- **Typography:** Self-hosted `@fontsource/tiro-devanagari-hindi` (editorial display serif with crisp Devanagari) + `@fontsource/mukta` (clean bilingual body sans-serif).
- **Public aesthetic:** Editorial nonprofit layout — generous whitespace, thin borders, authentic photography, subtle scroll transitions respecting `prefers-reduced-motion`, zero emoji icons, zero gimmicky gradients or glassmorphism.
- **Admin aesthetic:** Distinct crisp operational UI sharing the same brand tokens (`#FAF7F0` / `#FFFFFF` / `#49372D` / `#C98228`) with sidebar navigation, clean tables, inline bilingual (`हिन्दी | English`) tabs, drag-and-drop image upload with preview, and confirmation modals.

## 3. Execution Stages

1. **Stage 1 — Audit & Documentation:** Complete `PROJECT_AUDIT.md`, `FEATURE_MAPPING.md`, `ASSET_INVENTORY.md`, `DATABASE_MIGRATION.md`, `IMPLEMENTATION_PLAN.md`, `PROGRESS.md`.
2. **Stage 2 — Project Setup & Legacy Asset Import:** Configure TypeScript, Vite, Tailwind v4, ESLint, Vitest, tsup, `.env.example`, and import & optimize legacy assets via `scripts/import-legacy-assets.mjs`.
3. **Stage 3 — Backend API & Database Layer:** Build Express app, config, Mongoose models, auth/session middleware, media upload service (Cloudinary + local fallback for dev), and modular routes (`/api/auth`, `/api/blogs`, `/api/gallery`, `/api/team`, `/api/content`, `/api/contact`, `/api/settings`, `/api/dashboard`, `/api/media`, `/api/health`, `/sitemap.xml`, `/robots.txt`, legacy redirects).
4. **Stage 4 — Design System & Public Website:** Implement i18n (`hi` & `en`), layout, header/footer, shared UI primitives, and all public pages (Home, About, Mission/Jeev Daya, Seva, Team, Gallery + Lightbox, Blog list + detail, Donate, Contact form, Privacy, 404).
5. **Stage 5 — Admin Dashboard:** Build protected admin layout, login, dashboard metrics & activity log, Blog CRUD with TipTap rich text & SEO fields, Gallery multi-upload & category manager, Team CRUD with focal-point selector, Content CMS (all 8 sections), Contact Inquiries inbox, and Settings/Profile/Password management.
6. **Stage 6 — Data Migration & Seed Scripts:** Build idempotent `seed.ts`, `create-admin.ts`, `migrate-legacy.ts`, `validate-migration.ts`, and test them against an isolated in-memory/staging MongoDB containing realistic legacy `blogs` & `galleries` fixtures.
7. **Stage 7 — Testing, Build, Browser Verification & Deployment Docs:** Run TypeScript checks, ESLint, backend Supertest integration tests, frontend Vitest tests, production builds, live end-to-end verification in browser, and write `API.md`, `TESTING_REPORT.md`, `DEPLOYMENT.md`, `README.md`, and `render.yaml`.
