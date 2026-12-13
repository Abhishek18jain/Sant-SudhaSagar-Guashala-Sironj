# Feature Mapping: Legacy → New Platform

Legend: ✅ implemented & tested · 🟡 implemented, needs production verification · ⏳ planned · ❌ intentionally not built

| # | Existing feature | Legacy implementation | New implementation | New files (main) | DB dependency | Asset dependency | Status |
|---|---|---|---|---|---|---|---|
| 1 | Home page (hero, seva, impact, why gau seva, help ways) | `views/pages/index.ejs`, `seva.ejs`, `impact.ejs`, `gauseva.ejs` | Bilingual Home with hero, intro, seva preview, (optional) stats, ways to help (each links to a real page), latest blogs, gallery preview, donate CTA, contact strip | `pages/public/HomePage.tsx`, `controllers/contentController.ts` | `contents` (`home`, `seva`), `posts`, `gallery_images` | hero + seva photos (`/media/legacy/...`) | ✅ |
| 2 | About page | `views/pages/about.ejs` | About: intro (2017 history), story, values, reasons to join, team photos | `pages/public/AboutPage.tsx` | `contents.about` | about group photos | ✅ |
| 3 | Team section (21 members) | Hardcoded in `views/pages/team.ejs` | Team page plus admin CRUD with photo, designation, display order, preserved `object-position` | `pages/public/TeamPage.tsx`, `controllers/teamController.ts` | `team_members` | 21 team photos | ✅ |
| 4 | Mission / Jeev Daya | Lists in `about.ejs`, `gauseva.ejs` | Dedicated Mission page (mission pillars, why gau seva, Sanskrit quote kept verbatim) | `pages/public/MissionPage.tsx` | `contents.mission` | photos | ✅ |
| 5 | Seva activities (6 cards) | `views/pages/seva.ejs` | Image-led Seva page, admin editable | `pages/public/SevaPage.tsx` | `contents.seva` | seva photos | ✅ |
| 6 | Donation info | `views/donation/donation.ejs` | Donate page: bank details (copy buttons), contacts, WhatsApp QR (labelled as WhatsApp), optional UPI QR field (empty until admin uploads a real one) | `pages/public/DonatePage.tsx` | `contents.donation` | `whatsapp-qr.jpg` | ✅ |
| 7 | Blog list/detail | `routes/blogRoutes.js` | Paginated list, slug URLs, featured image, sanitized rich text, SEO meta, draft/published | `pages/public/Blog*.tsx`, `controllers/blogController.ts` | `posts` (migrated from `blogs`) | Cloudinary URLs preserved | 🟡 |
| 8 | Blog admin CRUD | create works, update/delete broken | Full CRUD with TipTap editor, image upload, draft, SEO fields | `pages/admin/AdminBlog*.tsx` | `posts` | Cloudinary / local | 🟡 |
| 9 | Gallery view | `views/gallery/index.ejs` | Masonry grid, categories, accessible lightbox, lazy-loaded responsive images, pagination | `pages/public/GalleryPage.tsx` | `gallery_images` (migrated from `galleries`) | Cloudinary / static | ✅ |
| 10 | Gallery upload/delete | unauthenticated, delete broken | Admin-only multi-upload with title/description/category, preview, delete confirmation. Legacy Cloudinary assets (`managed: false`) are never destroyed. | `pages/admin/AdminGalleryPage.tsx`, `controllers/galleryController.ts` | `gallery_images` | Cloudinary / local | 🟡 |
| 11 | Admin login/logout | passport-local, MemoryStore | Session cookie (httpOnly, sameSite, secure in prod) stored in MongoDB, login rate limit + account lockout, POST logout, change password | `controllers/authController.ts` | `admins`, `sessions` | - | 🟡 |
| 12 | Error / 404 pages | `error.ejs` | Branded 404 + central API error handler | `pages/public/NotFoundPage.tsx`, `middleware/errorHandler.ts` | - | - | ✅ |
| 13 | Footer & social links | `particles/footer.ejs` | Admin-editable social links + contact details | `components/public/Footer.tsx` | `contents.contact`, `contents.social` | logo | ✅ |
| 14 | Contact form | **claimed in README only** | Validated form, honeypot + timing + rate limit, stored inquiries, admin inbox (read/unread/delete) | `pages/public/ContactPage.tsx`, `controllers/contactController.ts` | `contact_messages` | - | ✅ |
| 15 | Hindi/English | Hindi only | i18next UI strings + bilingual content fields, persisted toggle, `<html lang>` | `client/src/i18n` | all content | - | ✅ |
| 16 | Website content management | none (hardcoded EJS) | Admin editors for all 8 sections (`home`, `about`, `mission`, `seva`, `donation`, `contact`, `social`, `privacy`) | `pages/admin/AdminContentPage.tsx` | `contents`, `settings` | uploads | 🟡 |
| 17 | Dashboard | none | Real counts + recent activity log + quick actions | `pages/admin/DashboardPage.tsx`, `controllers/dashboardController.ts` | `activity_logs` | - | ✅ |
| 18 | Privacy policy | none | Admin-editable page (seeded with factual draft for trust review) | `pages/public/PrivacyPage.tsx` | `contents.privacy` | - | ✅ |
| 19 | SEO | none | Per-page titles/meta/OG, `sitemap.xml`, `robots.txt` | `components/ui/PageMeta.tsx`, `controllers/seoController.ts` | `posts` | og image | ✅ |
| 20 | Legacy URLs | `/blogs/:id`, `/donation`, `/login` | 301 redirects (`/blogs/:legacyId` → `/blog/:slug`, `/donation` → `/donate`, `/blogs` → `/blog`) | `controllers/seoController.ts`, `app.ts` | `posts.legacyId` | - | 🟡 |
| - | Online payment gateway, receipts | not present | ❌ not built (requires trust KYC; documented as future work) | - | - | - | ❌ |
| - | Volunteer sign-up | dead link | Volunteers routed to Contact form (`?subject=volunteer`) | `pages/public/ContactPage.tsx` | `contact_messages` | - | ✅ |
| - | ERP (staff, medical, feeding, inventory) | not present | ❌ out of scope by decision | - | - | - | ❌ |

The live status of every row is maintained in `PROGRESS.md` and `TESTING_REPORT.md`.
