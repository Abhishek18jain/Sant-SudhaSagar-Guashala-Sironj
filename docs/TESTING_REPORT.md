# Testing & Multi-Viewport Visual QA Report

Date: 2026-12-13
Environment: Windows · Node v23.5.0 · Live Dev Stack (`http://localhost:5173` + `http://localhost:4000`)

## 1. Automated Quality Gate

| Check | Command | Result | Details |
|---|---|---|---|
| TypeScript | `npm run typecheck` | ✅ PASS | 0 errors across `@jeevdaya/shared`, `@jeevdaya/client`, `@jeevdaya/server` |
| ESLint | `npm run lint` | ✅ PASS | 0 errors across monorepo (1 minor React Fast Refresh warning in `AuthContext.tsx`) |
| Production Build (Client) | `npm run build -w @jeevdaya/client` | ✅ PASS | Vite 8 build clean with self-hosted `Manrope`, `Inter`, `Noto Sans Devanagari`, `Tiro Devanagari Hindi` & lazy admin chunks |
| Production Build (Server) | `npm run build -w @jeevdaya/server` | ✅ PASS | tsup ESM bundle clean |
| Client Vitest Suite | `npm run test -w @jeevdaya/client` | ✅ PASS | 4 / 4 passed (Donate HI→EN toggle, AdminGuard redirect, 404, Contact validation & submit) |
| Server Vitest Suite | `npm run test -w @jeevdaya/server` | ✅ PASS | 8 / 8 unit & HTTP security contract tests passed (`api.test.ts` full DB suite ready via `TEST_MONGODB_URI`) |
| Local Asset HTTP Check | `verify-urls.mjs` | ✅ PASS | 61 / 61 imported assets returned `HTTP 200` on `http://localhost:5173`; 13 / 13 Cloudinary-only `Gaushala_Blogs` assets returned `HTTP 200` |

## 2. Post-Fix Real-Browser QA (`http://localhost:5173`)

Audited live in headless Chromium across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) after replacing `/media/legacy/gaushala/shelter-wide.jpg` with `/media/legacy/hero-banner.jpg` and implementing complete loading, progress, error, and empty states:

### Critical Hero Banner Verification
- **Homepage `/` Hero**: Renders `/media/legacy/hero-banner.jpg` (`1280 × 851`, HTTP `200`, `object-contain`, zero overlapping inset card) — NOT `shelter-wide.jpg`.
  - Desktop (`1440×900`): `566.4 × 376.56` CSS px, completely uncropped with golden devotional border, Acharya/Muni portraits, and Sironj Hindi heading intact.
  - Mobile (`390×844`): `325.6 × 216.46` CSS px, completely uncropped with zero clipping or horizontal overflow.
- **Admin Sign-In `/admin/login`**: Left brand panel renders `/media/legacy/hero-banner.jpg` (`502.4 × 334.01`, `object-contain`, uncropped; NOT `shelter-wide.jpg`).
- **About Sidebar `/about`**: Displays `/media/legacy/gaushala/shelter-wide.jpg` so the devotional banner is not duplicated across pages.

### Route-by-Route Results (Desktop `1440×900`)

| Route | Result | Images Loaded / Broken | Horizontal Overflow | Verified Interactions & Details |
|---|---|---|---|---|
| `/` Home | ✅ PASS | 25 / 0 | None (`1424.8 <= 1440`) | Hero banner (`hero-banner.jpg`), Mission (`mother-calf.jpg`), Seva, Team preview, interactive Home Gallery Mosaic Lightbox (open + `Escape` close), Latest Blogs, `HI ↔ EN` toggle (`<html lang>` + all copy), Footer. |
| `/about` | ✅ PASS | 5 visible / 0 | None (`1424.8 <= 1440`) | `shelter-wide.jpg` sidebar photo (no banner duplicate), `sanctuary-gate.jpg`, `about-team-1.jpg`, `about-team-2.jpg`. |
| `/mission` | ✅ PASS | 4 / 0 | None (`1424.8 <= 1440`) | `herd-grazing.jpg`, `radium-belt-seva.jpg`, Sanskrit centerpiece & mission pillars. |
| `/seva` | ✅ PASS | 8 / 0 | None (`1424.8 <= 1440`) | All 6 alternating Seva activities with authentic photos. |
| `/team` | ✅ PASS | 21 portraits / 0 | None (`1424.8 <= 1440`) | Managing Committee (14) + Gau Sevaks (7) = 21 portraits loaded cleanly with per-portrait focal framing (`center top`, `center 42%` for Mahendra Ji, `center 18%` for Pankaj Ji). |
| `/gallery` | ✅ PASS | 26 / 0 | None (`1424.8 <= 1440`) | Category filter pills (`गौ आश्रय` filtered 24 → 11; `सभी` restored 24), pagination `"अगला"` → page 2, lightbox opened & closed cleanly. |
| `/blog` & `/blog/:slug` | ✅ PASS | 5 (list), 3 (detail) / 0 | None (`1424.8 <= 1440`) | Search `"zzzznotfound"` showed empty state + `"सभी"` reset button restoring 3 posts; `/blog/laghu-pashu-chikitsalaya-sironj` rendered `vet-care.jpg` + full sanitized prose. |
| `/donate` | ✅ PASS | 3 / 0 | None (`1424.8 <= 1440`) | SBI bank card (`37901148805`, `SBIN0030077`), Copy button state (`कॉपी हो गया`) + toast, uncropped WhatsApp Contact QR (`/media/legacy/whatsapp-qr.jpg`, `198.4 × 198.4`). |
| `/contact` | ✅ PASS | 3 / 0 | None (`1424.8 <= 1440`) | Empty submit triggered Hindi Zod validation cleanly without backend submission. |
| `/privacy` | ✅ PASS | 2 / 0 | None (`1424.8 <= 1440`) | Bilingual privacy policy rendered cleanly. |
| `/this-page-does-not-exist` | ✅ PASS | — / 0 | None (`1424.8 <= 1440`) | Clean 404 page with working Home navigation. |
| `/admin` → `/admin/login` | ✅ PASS | 2 / 0 | None (`1424.8 <= 1440`) | Unauthenticated redirect to `/admin/login`; framed `hero-banner.jpg`; invalid login returned `401` and showed inline error alert cleanly with button re-enabling. |

### Tablet (`768×1024`) & Mobile (`390×844`) Results

| Viewport | Routes Tested | Broken Images | Overflow | Highlights |
|---|---|---|---|---|
| Tablet (`768×1024`) | `/`, `/team`, `/gallery`, `/donate` | `0` | None (`752.8 <= 768`) | Clean stacked hero + banner, 3-column team grid, clean donate layout. |
| Mobile (`390×844`) | `/`, `/team`, `/gallery`, `/donate`, `/contact`, `/admin/login` | `0` | None (`<= 390`) | Uncropped hero banner (`325.6 × 216.46`), mobile drawer opens with all 8 nav links + phone + donate CTA and closes cleanly on `Escape`. |

### Console & Network Summary
- **Browser Console Errors / Page Errors**: `0`
- **Unexpected Failed Network Requests (`>= 400`)**: `0` (only the expected `401` on `GET /api/auth/me` while logged out and intentional `401` on `POST /api/auth/login` during invalid-credential QA).

## 3. Post-QA Final Polish Applied

1. **Per-portrait focal refinement**: Tuned `mahendra-jain.jpg` to `center 42%` (so both festive turban and full face stay centered) and `pankaj-jain.jpg` to `center 18%` in both `seedData.ts` and the dev database.
2. **Mobile header & contact polish**: Tightened mobile header spacing/font scale (`text-[0.92rem]`, `h-10 w-10`) so `"संत सुधासागर गौशाला, सिरोंज"` fits cleanly on `390px` screens without premature truncation, and changed `/contact` email wrapping from `break-all` to `break-words [overflow-wrap:anywhere] text-[13px] sm:text-sm` so `Jinodayjeevdayakendrasironj@gmail.com` no longer splits mid-TLD.
3. **Localized single-surface login error**: Added `admin.invalidCredentials` / `admin.loginFailed` in `hi.ts` & `en.ts` and removed the duplicate error toast on `AdminLoginPage.tsx` so `401` errors render once cleanly in the active UI language inside the accessible `role="alert"` banner.
