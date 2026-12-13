# Complete Image Integration Audit

Date: 2026-12-13
Scope: Every image asset across `C:\Jeev Daya\uploads/`, `C:\Jeev Daya\public/`, legacy Cloudinary (`ddecsupbz / Gaushala_Blogs`), and the migrated MERN platform (`C:\Jeev Daya\jeev-daya`).

---

## 1. Root Causes Discovered Before Fix

| # | Issue Found | Technical Cause | Resolution Implemented |
|---|---|---|---|
| 1 | **Team, Gallery, and Blog pages appeared completely empty** on `http://localhost:5173` | The dev MongoDB database configured in `jeev-daya/.env` (`test`) had **0 documents** in `team_members`, `gallery_images`, `posts`, `contents`, `settings`, and `admins`. | Seeded all 8 bilingual content sections, site settings, all 21 team members with exact portrait mappings, 28 authentic Gaushala gallery photos, and 3 verified bilingual stories into the dev database via idempotent `npm run seed`. |
| 2 | **Only 18 of 41 unique Gaushala photos** had been imported from `C:\Jeev Daya\uploads/` | Initial import script selected a small subset of WhatsApp photographs. | Expanded `scripts/import-legacy-assets.mjs` to import **61 verified assets** (favicons, official emblem logo, devotional banner, WhatsApp QR, both volunteer group photos, all 21 team portraits, and 32 unique authentic Gaushala photographs), deduplicating by SHA-256 and excluding only stock/duplicate/corrupt files. |
| 3 | **Cloudinary `Gaushala_Blogs` folder audit** | Read-only audit of legacy Cloudinary (`ddecsupbz`) confirmed **68 uploads** (52 unique by dimensions+bytes, 16 duplicates). 39 match local `uploads/` photographs; 13 are Cloudinary-only blog/banner uploads (all verified `HTTP 200`). | Preserved legacy `cloudId` metadata in `docs/asset-manifest.json` and `seedData.ts`. Migrated legacy Cloudinary URLs remain untouched (`managed: false`) by `scripts/migrate-legacy.ts`. |
| 4 | **No visual fallback or focal-point discipline** | Raw `<img>` tags had no graceful error state and inconsistent lazy/eager priority. | Built reusable `SmartImage` component with explicit aspect ratios, `object-cover` / `object-contain`, per-portrait `objectPosition`, `fetchPriority="high"` on hero images, `loading="lazy"` below the fold, Cloudinary `f_auto,q_auto` URL optimization, and visible fallback UI if an image ever fails. |

---

## 2. Storage Inventory Summary

| Source | Total Files | Unique Files | Action Taken |
|---|---:|---:|---|
| Legacy `uploads/` | 82 | 75 (7 SHA-256 dupes) | 21 team portraits + 32 authentic Gaushala photos + devotional banner + WhatsApp QR + 2 volunteer group photos imported & optimized into `apps/client/public/media/legacy/`. Originals preserved untouched in `C:\Jeev Daya\uploads/`. |
| Legacy `public/image/logo/` | 3 | 3 | Transparent official emblem (`317662786_...removebg-preview.png`) optimized to `/media/legacy/logo.png`. |
| Legacy `public/image/index/` | 7 | 7 | Off-brand stock photos (`istockphoto-1399565382`, `portrait-*-businessman*.avif`) and unreferenced drafts intentionally **not migrated**. |
| Legacy `public/favicon*` | 3 | 3 | Copied verbatim to `apps/client/public/`. |
| Legacy Cloudinary (`Gaushala_Blogs/`) | 68 | 52 (16 dupes) | Verified `HTTP 200` on all 13 Cloudinary-only images; 39 matched to local `uploads/` photos. All preserved read-only (`managed: false` when migrated via `npm run migrate`). |

---

## 3. Active Image Integration Mapping (Verified HTTP 200)

### Brand, Hero, About & Donation Assets
| Original Asset | Storage | New Served Path | Page / Component | Crop / Fit | Status |
|---|---|---|---|---|---|
| `public/image/logo/317662786_...removebg-preview.png` | Local | `/media/legacy/logo.png` | Header, Footer, Admin Login | `object-contain` | ✅ Verified 200 |
| `public/favicon.{ico,png}` | Local | `/favicon.ico`, `/favicon-32x32.png`, `/favicon-96x96.png` | `index.html` | Raw | ✅ Verified 200 |
| `uploads/final.jpg` | Local | `/media/legacy/hero-banner.jpg` | Home Hero (primary banner), Site OG Image, Admin Login | `object-contain` (uncropped 1280×851) | ✅ Verified 200 |
| `uploads/WhatsApp Image 2025-06-17 at 14.46.08_3fb4b92c.jpg` | Local + Cloud (`Gaushala_Blogs/nsa5gfq3tthydm87foy2`) | `/media/legacy/gaushala/shelter-wide.jpg` | About sidebar, Gallery | `object-cover` | ✅ Verified 200 |
| `uploads/WhatsApp Image 2025-06-17 at 14.46.05_0e32224e.jpg` | Local + Cloud (`Gaushala_Blogs/iakofbbdprqvbxwvghdw`) | `/media/legacy/gaushala/mother-calf.jpg` | Home Mission spread, Seva, Gallery | `object-cover` | ✅ Verified 200 |
| `uploads/WhatsApp Image 2025-06-18 at 12.18.57_14389427.jpg` | Local only | `/media/legacy/about-team-1.jpg` | Home About, About page, Gallery | `object-cover` | ✅ Verified 200 |
| `uploads/WhatsApp Image 2025-06-18 at 12.11.39_e6430e66.jpg` | Local + Cloud (`Gaushala_Blogs/gk0tyzu7nleatokjxb2y`) | `/media/legacy/about-team-2.jpg` | About page, Gallery | `object-cover` | ✅ Verified 200 |
| `uploads/qrcode1.jpg` | Local | `/media/legacy/whatsapp-qr.jpg` | Donate page (WhatsApp Contact QR) | `object-contain` (never cropped) | ✅ Verified 200 |

### Team Member Portraits (All 21 Members — Exact Mapping from `views/pages/team.ejs`)
| # | Member Name | Designation | Original File | New Served Path | Focal Point (`objectPosition`) | Status |
|---:|---|---|---|---|---|---|
| 1 | श्री महेंद्र जी जैन | अध्यक्ष | `uploads/adhaksh.jpg` | `/media/legacy/team/mahendra-jain.jpg` | `center 42%` | ✅ Verified 200 |
| 2 | श्रीमान दिव्यांश जैन | सचिव | `uploads/IMG-20250619-WA0127.jpg` | `/media/legacy/team/divyansh-jain.jpg` | `center top` | ✅ Verified 200 |
| 3 | श्रीमान पंकज जैन | कोषाध्यक्ष | `uploads/pankaj.jpg` | `/media/legacy/team/pankaj-jain.jpg` | `center 18%` | ✅ Verified 200 |
| 4 | श्री राजकुमार जी जैन | उपाध्यक्ष | `uploads/raj.jpg` | `/media/legacy/team/rajkumar-jain.jpg` | `center top` | ✅ Verified 200 |
| 5 | श्री शैलेश जैन | उपाध्यक्ष | `uploads/shailesh.jpg` | `/media/legacy/team/shailesh-jain.jpg` | `center top` | ✅ Verified 200 |
| 6 | श्री विवेक जैन | उपाध्यक्ष | `uploads/vivek.jpg` | `/media/legacy/team/vivek-jain.jpg` | `center top` | ✅ Verified 200 |
| 7 | श्री आकाश जैन | उपाध्यक्ष | `uploads/akash.jpg` | `/media/legacy/team/akash-jain.jpg` | `center top` | ✅ Verified 200 |
| 8 | श्री मयंक जैन | उपाध्यक्ष | `uploads/mayank.jpg` | `/media/legacy/team/mayank-jain.jpg` | `center top` | ✅ Verified 200 |
| 9 | श्री नितिन जैन | उपाध्यक्ष | `uploads/nitin.jpg` | `/media/legacy/team/nitin-jain.jpg` | `center top` | ✅ Verified 200 |
| 10 | नरेंद्र जैन | सह सचिव | `uploads/narendra.jpg` | `/media/legacy/team/narendra-jain.jpg` | `center top` | ✅ Verified 200 |
| 11 | दीपेश जैन | सह सचिव | `uploads/dipeshjain.jpg` | `/media/legacy/team/dipesh-jain.jpg` | `center top` | ✅ Verified 200 |
| 12 | आशीष जैन | सह सचिव | `uploads/ashish .jpg` | `/media/legacy/team/ashish-jain.jpg` | `center top` | ✅ Verified 200 |
| 13 | अंशुल जैन | मीडिया प्रभारी | `uploads/anshul.jpg` | `/media/legacy/team/anshul-media-jain.jpg` | `center top` | ✅ Verified 200 |
| 14 | अंकुर जैन | मीडिया प्रभारी | `uploads/ankur.jpg` | `/media/legacy/team/ankur-jain.jpg` | `center top` | ✅ Verified 200 |
| 15 | आयुष जैन | गौसेवक | `uploads/IMG-20250619-WA0125.jpg` | `/media/legacy/team/ayush-jain.jpg` | `center top` | ✅ Verified 200 |
| 16 | संवेग जैन | गौसेवक | `uploads/IMG-20250619-WA0123.jpg` | `/media/legacy/team/samveg-jain.jpg` | `center top` | ✅ Verified 200 |
| 17 | रोहन | गौसेवक | `uploads/rohan.jpg` | `/media/legacy/team/rohan.jpg` | `center top` | ✅ Verified 200 |
| 18 | गीतांश जैन | गौसेवक | `uploads/geetanh.jpg` | `/media/legacy/team/geetansh-jain.jpg` | `center top` | ✅ Verified 200 |
| 19 | अमन जैन | गौसेवक | `uploads/aman.jpg` | `/media/legacy/team/aman-jain.jpg` | `center top` | ✅ Verified 200 |
| 20 | अंशुल जैन | गौसेवक | `uploads/anshulgowseva.jpg` | `/media/legacy/team/anshul-gausevak-jain.jpg` | `center top` | ✅ Verified 200 |
| 21 | जैनम जैन | गौसेवक | `uploads/jainam .jpg` | `/media/legacy/team/jainam-jain.jpg` | `center top` | ✅ Verified 200 |

### Seva, Mission, Blog & Gallery Photographs
All 32 unique authentic Gaushala photographs under `apps/client/public/media/legacy/gaushala/` are mapped to their real contexts across Home, About, Mission, Seva, Blog, and Gallery (categories: `shelter`, `care`, `feeding`, `campaigns`, `events`, `team`). Full dimensions, SHA-256 hashes, byte savings, and Cloudinary `publicId`s are recorded in [docs/asset-manifest.json](asset-manifest.json).

### Excluded Files (Preserved Untouched in Legacy Folder, Not Displayed)
- **Exact SHA-256 duplicates (7 files):** `aff0667666d8335289040be4036c76d3`, `IMG-20250619-WA0123 - Copy.jpg`, `13.49.21_4f7145ae`, `13.49.21_5dd90856`, `13.49.22_f2604c09`, `14.46.08_ed0e5876`, `14.46.38_ba0c1bd6`.
- **Off-brand stock images:** `public/image/index/istockphoto-1399565382-612x612.jpg`, `portrait-happy-businessman-*.avif`, `portrait-smiling-businessman-*.avif`, `views/particles/istockphoto-1282514444-612x612.jpg`.
- **Duplicate/superseded QR & alternates:** `uploads/qrcode.jpg` (zoomed-out screenshot duplicate of `qrcode1.jpg`), `uploads/dipesh.jpg` (superseded by `dipeshjain.jpg`), `uploads/anshul go.jpg` (superseded by `anshulgowseva.jpg`), `uploads/background.png` & `1000346163.png` & `kmc_20250619_180858.png` (earlier banner drafts of `final.jpg`).
