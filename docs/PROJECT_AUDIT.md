# Project Audit: Legacy Application (`C:\Jeev Daya`)

> Source of truth for the migration. Based on reading every source file in the legacy repo
> (`app.js`, `cloudConfig.js`, `config/`, `controllers/`, `init/`, `models/`, `routes/`, `utlis/`, `views/`, `public/`, `uploads/`)
> plus `git log`, on 2026-12-13. The legacy app was **not modified**. Production MongoDB, Cloudinary and Render were **not accessed**.

## 1. What the legacy application is

A server-rendered **Express 5 + EJS + MongoDB (Mongoose 8)** website for *Sant Sudhasagar Gaushala, Sironj (Vidisha, MP)*.
The content is almost entirely Hindi. It is deployed on Render from the public GitHub repo `Jainshab1803/GaushalaSironj` (one commit, 2025-06-22).

| Area | Legacy implementation | Status |
|---|---|---|
| Home, About (+Team), Donate pages | Static EJS (`views/pages/*`, `views/donation/donation.ejs`) rendered inline in `app.js` | Working (static) |
| Blog | `routes/blogRoutes.js` + `controllers/blogController.js`, model `Blog` | List/show/create work. **Update and delete crash** (undefined `blog`). Edit uses a text field for the image. |
| Gallery | `routes/gallery.js`, model `Gallery`, Cloudinary via multer | View works. **Upload and delete have no auth.** Delete **always fails** (`require("../cloudinary")` does not exist). Lightbox library never loaded. |
| Admin auth | Passport-local, `User` model (bcryptjs), MemoryStore sessions | Login works. No roles. The redirect target `/admin/login` (GET) does not exist. Logout is a GET. |
| Donations | Bank details, phone numbers and a **WhatsApp-contact QR** printed on a page | Informational only. **No payment gateway.** |
| Contact form, email, receipts | Mentioned in `readme.md` only | **Not implemented** |
| Volunteer | `#volunteer` anchor links | **Target does not exist** |

## 2. Routes (legacy)

| Method | Path | Guard | Notes |
|---|---|---|---|
| GET | `/` | none | `pages/index.ejs` (includes `seva`, `impact`, `gauseva`) |
| GET | `/about` | none | `pages/about.ejs` (includes `team`) |
| GET | `/donation` | none | `donation/donation.ejs` |
| GET | `/login` | none | admin login form |
| POST | `/admin/login` | none | passport-local |
| GET | `/logout` | none | state change on GET |
| GET | `/blogs`, `/blogs/:id` | none | `/:id` is a Mongo ObjectId |
| GET | `/blogs/new`, `/blogs/:id/edit` | session | |
| POST | `/blogs`, `/blogs/:id/update`, `/blogs/:id/delete` | session | update/delete broken |
| GET | `/gallery` | none | |
| POST | `/gallery/upload` | **none** | up to 50 files to Cloudinary |
| DELETE | `/gallery/:id` (`?_method=DELETE`) | **none** | broken import |

Public URLs that should be redirected by the new app: `/blogs`, `/blogs/:id`, `/donation`, `/login` (see `FEATURE_MAPPING.md`).

## 3. Data (legacy Mongoose models)

| Collection | Fields | Notes |
|---|---|---|
| `users` | `username`, `password` (bcrypt, cost 12) | No roles, no unique index. Seeded by `init/index.js` with a **hardcoded plaintext credential (public on GitHub)**. |
| `blogs` | `title`\*, `content`\* (plain text), `image{url,filename}`, `createdAt` | `filename` = Cloudinary public_id (folder `Gaushala_Blogs`) |
| `galleries` | `image{url,filename}`, `uploadedAt` | Same Cloudinary folder |

Live document counts are **unknown**: production was deliberately not read. `DATABASE_MIGRATION.md` describes the read-only inventory step.

## 4. Environment variables (names only)

`ATLASDB_URL`, `SECRET`, `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`, `NODE_ENV`. The port is hardcoded to `3000`. There is no `start` script, `render.yaml` or Procfile, so the Render start command lives only in the Render dashboard.

## 5. Security findings (summary)

Critical:
1. Hardcoded admin credential in git-tracked `init/index.js` (public repo).
2. Unauthenticated gallery upload/delete.
3. No upload size/type limits (`allowerdFormat` typo disables the whitelist).
4. No CSRF/rate limiting/helmet.
5. MemoryStore sessions.
6. No roles.

The full Phase 0 containment plan, credential rotation and backup scripts are in the conversation artifacts (`phase0_production_safety.md`, `phase0/`).

## 6. UI/UX findings (summary)

- **Inconsistent page shells:** only 2 pages use the layout.
- **Broken viewport:** `<meta name="viewport">` has no content.
- **Missing and duplicate assets:** 2 missing CSS files are linked, and two Font Awesome versions are loaded.
- **Weak visual language:** emoji icons, no coherent palette, unloaded web fonts, no mobile menu.
- **Accessibility:** generic alt text.
- **Performance:** 1-2 MB unoptimised photos.
- **Placeholder links:** team WhatsApp links use placeholder numbers (`919876543210`, `919812345678`), and "Join as Volunteer" goes nowhere.

## 7. Content facts and inconsistencies found (must be confirmed by the trust)

| Item | Source | Issue |
|---|---|---|
| Founded 2017 as "ज़िनोदय जीवदया केंद्र" | `about.ejs` intro | The "हमारी कहानी" section on the same page says **2015** ("Jeev Daya Gaushala"). Contradiction kept visible to admin, flagged in seed. |
| ~230 cattle currently | `about.ejs` | Home `impact.ejs` says "500+ sheltered", "480+ treated", "50+ गौ तृप्ति अभियान". These are unverified, so the stats block is seeded **hidden** (admin can enable). |
| Donation QR | `uploads/qrcode1.jpg` | It is a **WhatsApp contact QR** ("Ayush Jain Ghetal"), **not a UPI/payment QR**. Presented as "contact on WhatsApp". |
| Team WhatsApp numbers | `team.ejs` | Placeholders, so **not migrated**. |
| Bank account | `donation.ejs` | Migrated verbatim. Trust must re-confirm before launch. |

## 8. Environment correction

The Phase 0 report stated that drive C: had 0 GB free. That was a measurement error: `Get-PSDrive` without elevation returned null for `Free`. A re-check shows **≈30.9 GB free**.
