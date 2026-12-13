# REST API Documentation

Base URL: `/api`
Response envelope:
- Success: `{ "success": true, "data": ..., "meta"?: { "page", "limit", "total", "totalPages" } }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details"?: [{ "path", "message" }] } }`

Authentication: HTTP-only session cookie (`jeevdaya.sid`) persisted in MongoDB `sessions` collection. Every admin mutation requires an authenticated session (`401 UNAUTHORIZED` otherwise).

---

## Health & SEO

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | Public | DB status, media provider (`cloudinary`/`local`), timestamp |
| GET | `/robots.txt` | Public | Crawler rules + sitemap pointer |
| GET | `/sitemap.xml` | Public | Dynamic XML sitemap including published blog posts |
| GET | `/donation` | Public | 301 redirect → `/donate` |
| GET | `/blogs` | Public | 301 redirect → `/blog` |
| GET | `/blogs/:legacyId` | Public | 301 redirect → `/blog/:slug` (falls back to `/blog`) |



## Authentication (`/api/auth`)

| Method | Path | Auth | Body / Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public (rate-limited) | `{ username, password }` — sets HTTP-only session cookie; locks account after 5 consecutive failures |
| POST | `/api/auth/logout` | Public | Destroys session & clears cookie |
| GET | `/api/auth/me` | Admin | Current admin profile |
| PUT | `/api/auth/profile` | Admin | `{ displayName, email }` |
| POST | `/api/auth/change-password` | Admin | `{ currentPassword, newPassword, confirmPassword }` (min 12 chars, letters + numbers) |

## Blogs (`/api/blogs`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/blogs` | Public | Paginated published posts (`?page=1&limit=9&q=...`) |
| GET | `/api/blogs/:slug` | Public | Published post detail by slug |
| GET | `/api/blogs/admin/list` | Admin | All posts including drafts (`?page&limit&status&q`) |
| GET | `/api/blogs/admin/:id` | Admin | Single post by ObjectId |
| POST | `/api/blogs` | Admin | Create post (HTML sanitized server-side; slug auto-generated if blank) |
| PUT | `/api/blogs/:id` | Admin | Update post |
| DELETE | `/api/blogs/:id` | Admin | Delete post (destroys cover image only if `managed: true`) |

## Gallery (`/api/gallery`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/gallery` | Public | Paginated photos (`?page=1&limit=18&category=...&featured=true`) |
| POST | `/api/gallery` | Admin | `multipart/form-data` with `images` (max 20 files, 10 MB each, MIME + magic-byte verified) + optional `category`, `titleHi`, `titleEn`, `featured` |
| PUT | `/api/gallery/:id` | Admin | Update bilingual title, description, category, featured, order |
| DELETE | `/api/gallery/:id` | Admin | Delete gallery record (legacy `managed: false` cloud files are never destroyed) |

## Team (`/api/team`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/team` | Public | Active team members sorted by `order` |
| GET | `/api/team/admin/list` | Admin | All team members (active & hidden) |
| POST | `/api/team` | Admin | Create team member |
| PUT | `/api/team/:id` | Admin | Update team member |
| DELETE | `/api/team/:id` | Admin | Delete team member |

## Website Content (`/api/content`)

Keys: `home`, `about`, `mission`, `seva`, `contact`, `donation`, `social`, `privacy`.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/content` | Public | All 8 content sections |
| GET | `/api/content/:key` | Public | Single content section |
| PUT | `/api/content/:key` | Admin | Zod-validated update of section |

## Contact Inquiries (`/api/contact`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/contact` | Public (rate-limited) | Submit inquiry (`name`, `phone`/`email`, `subject`, `message`, honeypot `website`, timing `startedAt`) |
| GET | `/api/contact` | Admin | Paginated inquiries (`?page&limit&read=true|false`) |
| PATCH | `/api/contact/:id/read` | Admin | `{ read: boolean }` |
| DELETE | `/api/contact/:id` | Admin | Delete inquiry |

## Settings, Dashboard & Media

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/settings` | Public | Site metadata & default language |
| GET | `/api/settings/bootstrap` | Public | Combined `{ settings, contact, social }` |
| PUT | `/api/settings` | Admin | Update site settings |
| GET | `/api/dashboard` | Admin | Real counts (`posts`, `gallery`, `team`, `messages`) + 12 recent activity entries |
| POST | `/api/media/upload` | Admin | `multipart/form-data` single `image` + `folder` (`blogs`/`gallery`/`team`/`content`) |
