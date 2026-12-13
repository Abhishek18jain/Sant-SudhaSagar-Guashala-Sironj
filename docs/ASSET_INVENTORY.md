# Asset Inventory & Media Management Plan

> Source of truth for all local and Cloudinary media assets in the legacy project (`C:\Jeev Daya`), inspected on 2026-12-13.
> No legacy files were deleted or overwritten. Originals remain untouched in `C:\Jeev Daya\uploads` and `C:\Jeev Daya\public`.

## 1. Storage Architecture Summary

| Storage | Location | Legacy Usage | New Platform Strategy |
|---|---|---|---|
| Local static (`uploads/`) | `C:\Jeev Daya\uploads\` (82 files, ~61 MB) | Served directly by Express via `/uploads`; 25 files referenced in EJS views, 57 unreferenced | Referenced assets copied & optimized (WebP + JPEG fallback via `scripts/import-legacy-assets.mjs`) into `apps/client/public/media/legacy/`; originals preserved untouched in parent repo |
| Local static (`public/image/`) | `C:\Jeev Daya\public\image\` (10 files, ~7.8 MB) | Navbar logo (`317662786_...removebg-preview.png`) in use; 9 others unused (including stock businessman photos) | Logo copied & optimized into `apps/client/public/media/legacy/logo.png`; stock photos NOT migrated |
| Favicons | `C:\Jeev Daya\public\favicon*` (3 files) | Referenced in `layouts/boilerplate.ejs` | Copied into `apps/client/public/` |
| Stray view image | `C:\Jeev Daya\views\particles\istockphoto-1282514444-612x612.jpg` | Unused stock photo | Not migrated |
| Cloudinary | Folder `Gaushala_Blogs` | Blog featured images (`blogs.image`) and gallery photos (`galleries.image`) | Existing URLs & `public_id`s preserved verbatim during DB migration. New uploads go to `gaushala/blogs`, `gaushala/gallery`, `gaushala/team`, `gaushala/content`. Legacy Cloudinary assets have `managed: false` so admin deletes never destroy legacy cloud files unless explicitly migrated. |

## 2. Active Referenced Local Assets (28 files)

### Brand & Site Chrome (3 files)
| Filename | Legacy Path | Purpose | Referenced In | New Path |
|---|---|---|---|---|
| `317662786_1202301980352607_156887145635820723_n-removebg-preview.png` | `public/image/logo/` | Gaushala emblem / navbar logo | `views/particles/navbar.ejs` | `/media/legacy/logo.png` |
| `favicon-32x32.png` | `public/` | Browser favicon (32×32) | `views/layouts/boilerplate.ejs` | `/favicon-32x32.png` |
| `favicon.ico` | `public/` | Browser favicon (ICO) | `views/layouts/boilerplate.ejs` | `/favicon.ico` |

### Hero, About & Donation Pages (4 files)
| Filename | Legacy Path | Purpose | Referenced In | New Path |
|---|---|---|---|---|
| `final.jpg` | `uploads/final.jpg` | Home hero banner (Sant Sudhasagar Gaushala header graphic) | `views/pages/index.ejs` | `/media/legacy/hero-banner.jpg` |
| `WhatsApp Image 2025-06-18 at 12.18.57_14389427.jpg` | `uploads/` | Team & ambulance group photo | `views/pages/about.ejs` | `/media/legacy/about-team-1.jpg` |
| `WhatsApp Image 2025-06-18 at 12.11.39_e6430e66.jpg` | `uploads/` | Gaushala volunteers group photo | `views/pages/about.ejs` | `/media/legacy/about-team-2.jpg` |
| `qrcode1.jpg` | `uploads/qrcode1.jpg` | WhatsApp contact QR ("Ayush Jain Ghetal" — **NOT a UPI payment QR**) | `views/donation/donation.ejs` | `/media/legacy/whatsapp-qr.jpg` |

### Team Member Portraits (21 files — all in `uploads/`, referenced in `views/pages/team.ejs`)
| # | Name (Hindi) | Designation | Legacy File | Legacy `object-position` | New Path |
|---|---|---|---|---|---|
| 1 | श्री महेंद्र जी जैन | अध्यक्ष | `adhaksh.jpg` | `center 65%` | `/media/legacy/team/mahendra-jain.jpg` |
| 2 | श्रीमान दिव्यांश जैन | सचिव | `IMG-20250619-WA0127.jpg` | `center 16%` | `/media/legacy/team/divyansh-jain.jpg` |
| 3 | श्रीमान पंकज जैन | कोषाध्यक्ष | `pankaj.jpg` | `center top` | `/media/legacy/team/pankaj-jain.jpg` |
| 4 | श्री राजकुमार जी जैन | उपाध्यक्ष | `raj.jpg` | `center 27%` | `/media/legacy/team/rajkumar-jain.jpg` |
| 5 | श्री शैलेश जैन | उपाध्यक्ष | `shailesh.jpg` | `center 6%` | `/media/legacy/team/shailesh-jain.jpg` |
| 6 | श्री विवेक जैन | उपाध्यक्ष | `vivek.jpg` | `center 42%` | `/media/legacy/team/vivek-jain.jpg` |
| 7 | श्री आकाश जैन | उपाध्यक्ष | `akash.jpg` | `center 10%` | `/media/legacy/team/akash-jain.jpg` |
| 8 | श्री मयंक जैन | उपाध्यक्ष | `mayank.jpg` | `center 9%` | `/media/legacy/team/mayank-jain.jpg` |
| 9 | श्री नितिन जैन | उपाध्यक्ष | `nitin.jpg` | `center 25%` | `/media/legacy/team/nitin-jain.jpg` |
| 10 | नरेंद्र जैन | सह सचिव | `narendra.jpg` | `center 13%` | `/media/legacy/team/narendra-jain.jpg` |
| 11 | दीपेश जैन | सह सचिव | `dipeshjain.jpg` | `center 25%` | `/media/legacy/team/dipesh-jain.jpg` |
| 12 | आशीष जैन | सह सचिव | `ashish .jpg` | `center 34%` | `/media/legacy/team/ashish-jain.jpg` |
| 13 | अंशुल जैन | मीडिया प्रभारी | `anshul.jpg` | `center top` | `/media/legacy/team/anshul-media-jain.jpg` |
| 14 | अंकुर जैन | मीडिया प्रभारी | `ankur.jpg` | `center 25%` | `/media/legacy/team/ankur-jain.jpg` |
| 15 | आयुष जैन | गौसेवक | `IMG-20250619-WA0125.jpg` | `center top` | `/media/legacy/team/ayush-jain.jpg` |
| 16 | संवेग जैन | गौसेवक | `IMG-20250619-WA0123.jpg` | `center 25%` | `/media/legacy/team/samveg-jain.jpg` |
| 17 | रोहन | गौसेवक | `rohan.jpg` | `center top` | `/media/legacy/team/rohan.jpg` |
| 18 | गीतांश जैन | गौसेवक | `geetanh.jpg` | `center 35%` | `/media/legacy/team/geetansh-jain.jpg` |
| 19 | अमन जैन | गौसेवक | `aman.jpg` | `center top` | `/media/legacy/team/aman-jain.jpg` |
| 20 | अंशुल जैन | गौसेवक | `anshulgowseva.jpg` | `center 35%` | `/media/legacy/team/anshul-gausevak-jain.jpg` |
| 21 | जैनम जैन | गौसेवक | `jainam .jpg` | `center top` | `/media/legacy/team/jainam-jain.jpg` |

## 3. Authentic Gaushala Photographs Selected for Seva, Hero & Initial Gallery

From visual inspection of the legacy `uploads/` contact sheet, the following **authentic** Gaushala photographs (not stock) are copied into `/media/legacy/gaushala/` for the Seva activities, Home hero background, Mission page, and initial local-dev Gallery showcase (and deduplicated by SHA-256):
- Shelter & cows in shed (`WhatsApp Image 2025-06-17 at 14.46.04_faf5fac6.jpg`, `14.46.06_baa58fcc.jpg`, `14.46.08_3fb4b92c.jpg`, `14.46.13_d4ce5cee.jpg`)
- Gate & sanctuary entrance (`WhatsApp Image 2025-06-17 at 13.52.03_666de5eb.jpg`)
- Feeding & care (`WhatsApp Image 2025-06-17 at 14.46.12_d8862137.jpg`, `13.49.25_56df6654.jpg`, `14.44.25_1711a189.jpg`)
- Veterinary treatment & night rescue (`WhatsApp Image 2025-06-17 at 14.46.38_73187b5e.jpg`, `15.36.50_8b8413d0.jpg`, `15.37.04_89029bf2.jpg`, `15.37.05_8938b237.jpg`)
- Radium belt & medicinal laddoo campaign (`WhatsApp Image 2025-06-17 at 13.49.15_980a71a7.jpg`, `15.36.59_bdf6ef7a.jpg`, `18 at 12.21.52_74bdfe5e.jpg`, `18 at 12.21.57_605dc6f8.jpg`)
- Mosquito net / calf shelter care (`WhatsApp Image 2025-06-17 at 13.49.00_8dfc7187.jpg`, `13.49.21_4f6680c8.jpg`, `14.46.05_0e32224e.jpg`)
- Overview collage (`WhatsApp Image 2025-06-17 at 13.48.45_838a6ad3.jpg`)

## 4. Unreferenced & Duplicate Legacy Files (Preserved Untouched in `C:\Jeev Daya`)

- **6 SHA-256 duplicate groups (7 redundant files):**
  - `263fb6207dde08502a338e1e3d582318` == `aff0667666d8335289040be4036c76d3`
  - `IMG-20250619-WA0123 - Copy.jpg` == `IMG-20250619-WA0123.jpg`
  - `13.49.21_4f6680c8` == `4f7145ae` == `5dd90856`
  - `13.49.22_b1698351` == `f2604c09`
  - `14.46.08_3fb4b92c` == `ed0e5876`
  - `14.46.38_73187b5e` == `ba0c1bd6`
- **Untracked local-only file:** `uploads/WhatsApp Image.jpg` (exists only locally, not in legacy git).
- **Off-brand stock images (NOT migrated):** `public/image/index/istockphoto-1399565382-612x612.jpg`, `portrait-happy-businessman-*.avif`, `portrait-smiling-businessman-*.avif`, `views/particles/istockphoto-1282514444-612x612.jpg`.
- **Full machine-readable manifest:** generated by `scripts/import-legacy-assets.mjs` into `docs/asset-manifest.json` with dimensions, SHA-256, source path, optimized path, and verification status.

## 5. Cloudinary Delivery Optimization

For every Cloudinary URL (`res.cloudinary.com/.../image/upload/...`), the client helper `optimizeImageUrl(url, width)` injects `f_auto,q_auto,w_<width>,c_limit` without modifying the stored URL or `publicId` in MongoDB.
