# Deployment Guide (Render + MongoDB Atlas + Cloudinary)

> **Safety rule:** Do NOT overwrite or stop the existing live EJS Render service until this new platform has been tested on a staging URL and approved by the trustees.

## 1. Recommended Topology on Render

### Option A — Single Web Service (Recommended)
Deploy `jeev-daya` as a single Node Web Service using `render.yaml`:
- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm run start`
- **Health Check Path:** `/api/health`
- **Why recommended:** Express serves the built Vite SPA (`apps/client/dist`) and the `/api/*` REST API from the **same domain**. Admin HTTP-only session cookies work seamlessly across Safari/iOS/Chrome without third-party cookie restrictions, and legacy redirects (`/blogs/:id`, `/donation`) + `sitemap.xml` work automatically.

### Option B — Split Static Site + Web Service
If you prefer separate services:
1. **API Web Service:** Build `npm ci && npm run build -w @jeevdaya/server`, Start `npm run start -w @jeevdaya/server`. Set `CLIENT_URL=https://your-frontend.onrender.com` and `COOKIE_SECURE=true`.
2. **Client Static Site:** Build `npm ci && npm run build -w @jeevdaya/client`, Publish `apps/client/dist`, Rewrite `/*` → `/index.html`. Set `VITE_API_URL=https://your-api.onrender.com`.

## 2. Required Production Environment Variables

| Variable | Example / Purpose |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Injected automatically by Render (defaults to `4000` locally) |
| `MONGODB_URI` | MongoDB Atlas URI pointing to the **new/staging database** (e.g. `gaushala_prod`) |
| `SESSION_SECRET` | Minimum 32 random hex characters (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `COOKIE_SECURE` | `true` (required over HTTPS on Render) |
| `CLIENT_URL` | `https://your-domain.com` |
| `PUBLIC_SITE_URL` | `https://your-domain.com` |
| `CLOUDINARY_CLOUD_NAME` | Existing Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Existing Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Existing Cloudinary API secret |
| `CLOUDINARY_FOLDER_PREFIX` | `gaushala` |
| `IP_HASH_SALT` | Random secret string for contact spam IP hashing |

## 3. Staging Rollout & Cutover Checklist

1. **Backup production MongoDB Atlas & Cloudinary** (see Phase 0 backup scripts).
2. Create a new database in Atlas (e.g. `gaushala_staging`).
3. Create a **new** Render Web Service pointing to this project (`autoDeploy: false`).
4. Set all environment variables above.
5. Run one-time setup via Render Shell (or locally pointing at `gaushala_staging`):
   ```bash
   npm run seed -- --content-only   # seeds bilingual content, settings & 21 team members
   npm run migrate                  # migrates legacy blogs & galleries preserving Cloudinary URLs
   npm run migrate:validate -- --check-urls
   npm run admin:create             # creates fresh admin with strong password (NEVER reuse legacy password)
   ```
6. Verify staging thoroughly:
   - Public pages in Hindi and English (`/`, `/about`, `/mission`, `/seva`, `/team`, `/gallery`, `/blog`, `/donate`, `/contact`, `/privacy`).
   - Bank account details, IFSC, phone numbers, and WhatsApp QR verified by committee.
   - Admin login (`/admin/login`), Blog CRUD, Gallery upload/delete, Team CRUD, Content editing, Contact inquiry inbox.
   - `/api/health`, `/sitemap.xml`, `/robots.txt`, and `/blogs/<legacyId>` redirect.
7. Only after committee sign-off, switch DNS / custom domain to the new Render service and keep the old service suspended (not deleted) for 14 days as a rollback safety net.
