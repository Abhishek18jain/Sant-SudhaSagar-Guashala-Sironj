# Gaushala Seva Assistant — Hybrid AI Chatbot Implementation Plan

Date: 2026-12-13  
Project: **Sant Sudhasagar Gaushala (Jeev Daya)** (`C:\Jeev Daya\jeev-daya`)

---

## 1. Existing Architecture Findings

Inspected the live monorepo before designing the chatbot:

- **Monorepo Layout:** npm workspaces (`packages/shared`, `apps/client`, `apps/server`).
- **Frontend (`apps/client`):** React 19, Vite 8, TypeScript, Tailwind CSS v4 (`@theme` tokens in `src/index.css`: Ivory `#FAF7F0`, Cream `#F3EDE1`, Sand `#E5DDD0`, Earth `#49372D`, Deep Earth `#31231B`, Saffron `#C98228`, Sage `#829477`, White `#FFFFFF`), React Router v7, TanStack Query, `i18next` (`hi` default + `en`), Lucide icons.
  - Public routes wrap in `src/layouts/PublicLayout.tsx` (`Header`, `Outlet`, `Footer`).
  - Admin routes live under `/admin/*` using `AdminLoginPage` and `AdminLayout` — completely isolated from `PublicLayout`.
- **Backend (`apps/server`):** Express 5, TypeScript, Mongoose 9, Zod v4 (shared via `@jeevdaya/shared`), `helmet`, `cors`, `compression`, `express-session` + `connect-mongo`, `express-rate-limit` (`middleware/rateLimiters.ts`), `pino` structured logger, centralized `errorHandler`, `sendOk()` envelope (`{ success: true, data, meta? }`), and `AppError`.
- **Database Models & Public vs. Private Separation:**
  - **Public / Indexable:**
    - `Content` (`contents` collection, fallback `DEFAULT_CONTENT`): `home`, `about`, `mission`, `seva`, `contact`, `donation`, `social`, `privacy`. Note: `home.stats` has a `visible` flag (defaults to `false`) — must ONLY be indexed when `visible === true`.
    - `Settings` (`settings` collection, fallback `DEFAULT_SETTINGS`): `siteName`, `tagline`, `metaDescription`.
    - `Post` (`posts` collection): **strictly** `{ status: 'published' }` only (HTML cleaned via existing `stripHtml()`).
    - `TeamMember` (`team_members` collection): **strictly** `{ active: true }` only (public names & designations).
    - `GalleryImage` (`gallery_images` collection): public titles/descriptions grouped by category for activity awareness.
  - **Strictly Excluded (Private / Admin / Unpublished):**
    - `Admin`, `ContactMessage`, `ActivityLog`, `sessions`, draft `Post` documents (`status !== 'published'`), inactive `TeamMember` records (`active !== true`), and all environment variables/secrets.
- **Deployment (`render.yaml` & `docs/DEPLOYMENT.md`):**
  - Single Render Web Service option serves built React SPA (`apps/client/dist`) and `/api/*` REST API from one origin (`npm ci && npm run build`, start `npm run start`, health check `/api/health`).
  - Environment validation runs in `apps/server/src/config/env.ts` via Zod.

---

## 2. Verified Knowledge Sources Available

All chatbot facts are derived strictly from live public MongoDB documents (with verified `DEFAULT_CONTENT` / `DEFAULT_SETTINGS` fallback when unseeded):

| Source Collection / Key | Public Route | Verified Information Covered |
|---|---|---|
| `settings` (`site`) | `/` | Official name (*Sant Sudhasagar Gaushala, Sironj*), tagline, summary |
| `contents` (`home`) | `/` | Introduction (2017 foundation as Jinoday Jeev Daya Kendra), 4 ways to help (`Sponsor a Cow`, `Monthly Contribution`, `Feed for a Day`, `Volunteer`), verified stats **only** if `stats.visible === true` |
| `contents` (`about`) | `/about` | Foundation history (2017, blessings of Muni 108 Sudhasagar Ji), ~230 sheltered cattle, Lumpy Skin vaccination (~5,000 direct / ~15,000 via partners), 8 years weekly winter herbal laddoos, reflective radium belts, ~1,000 trees planted over 3 years, Small Veterinary Dispensary (`लघु पशु चिकित्सालय`), values & story |
| `contents` (`mission`) | `/mission` | Purpose of Jeev Daya, 4 mission pillars, Vedic quote (*Gāvo Viśvasya Mātaraḥ*), organic farming & cultural heritage |
| `contents` (`seva`) | `/seva` | 6 verified Seva activities (Daily feeding, Veterinary care, Clean shelter, Water management, Gau education & safety drives, Organic farming & tree plantation) |
| `contents` (`donation`) | `/donate` | Official SBI bank account details (`Shri Digambar Jain Atishay Kshetra Nasiyan, Sironj`, Acct `37901148805`, IFSC `SBIN0030077`, Branch Sironj), NEFT/IMPS/RTGS instructions, WhatsApp acknowledgement contact (`+91 8827311747`), committee donation contacts, explicit note that website does not process online payments (and optional UPI only if configured in DB) |
| `contents` (`contact`) | `/contact` | Sironj, District Vidisha, M.P. address, 3 verified phone numbers (`Ayush Jain`, `Divyansh Jain`, `Narendra Jain`), official email (`Jinodayjeevdayakendrasironj@gmail.com`), visiting hours (`7:00 AM – 7:00 PM` daily) |
| `contents` (`privacy`) | `/privacy` | Public privacy & data-handling policy |
| `posts` (`status: 'published'`) | `/blog/:slug` | Published articles and field campaign updates |
| `team_members` (`active: true`) | `/team` | Active committee office-bearers and Gau Sevaks (names & designations) |
| `gallery_images` | `/gallery` | Publicly published photo captions grouped by Seva category |

---

## 3. Hybrid Routing & AI Provider Architecture

```text
Visitor Message (HI / EN / Hinglish)
        │
        ▼
  POST /api/chat (Zod validation + 16 KB body limit + chatLimiter rate limit)
        │
        ▼
  Language Detector (auto: Devanagari -> hi, Romanized Hindi -> hinglish, else en)
        │
        ▼
  1. Predefined FAQ Engine (normalized matching + unverified-intent guard, threshold >= 0.68)
     ├── High-confidence match ──► Return live-DB-backed verified FAQ answer (0 LLM calls)
     │
     ▼ (Low confidence / no match)
  2. Lightweight Public Knowledge Retrieval (in-memory BM25 + HI/EN/Hinglish synonym expansion)
     ├── No relevant verified evidence ──► Honest human-contact fallback with verified links
     │
     ▼ (Relevant excerpts found, max 4 docs / <= 3200 chars)
  3. AI Provider Abstraction (`AIProvider` interface -> `GeminiProvider` via REST `generateContent`)
     ├── Provider disabled / missing key / timeout / malformed ──► Safe temporary unavailable fallback
     ├── Grounded JSON response (`answer`, `sourceIds`, `insufficientEvidence`, `suggestedQuestions`)
     │       ▼
     │   Post-AI Grounding Verifier
     │   - Filters sourceIds strictly against retrieved docs (no invented URLs)
     │   - Rejects unverified bank/IFSC/phone/UPI hallucinations
     │   - Falls back cleanly if `insufficientEvidence === true` or ungrounded
     └── Return validated `ChatResponseDTO`
```

- **AI Provider Choice:** Google Gemini REST API (`https://generativelanguage.googleapis.com/v1beta/models/<GEMINI_MODEL>:generateContent`) using Node's native `fetch`, `x-goog-api-key` request header (never in URL query string), strict `AbortSignal.timeout`, and structured JSON output (`responseMimeType: 'application/json'` + `responseSchema`).
- **Default Model:** `gemini-2.5-flash` (configurable via `GEMINI_MODEL` env var without code changes).
- **Replaceability:** `chatService` depends only on the `AIProvider` interface (`apps/server/src/services/chat/aiProvider.ts`). Adding OpenAI/Anthropic/local providers requires implementing one class with zero changes to FAQ, retrieval, grounding, or controller logic.
- **Knowledge Cache Refresh:** In-memory knowledge index caches normalized documents for 5 minutes and exposes `invalidateKnowledgeCache()`, invoked automatically on admin mutations to `Content`, `Post`, `TeamMember`, `GalleryImage`, and `Settings`.

---

## 4. Proposed API Endpoints

| Method & Path | Auth | Rate Limit | Purpose |
|---|---|---|---|
| `GET /api/chat/config` | Public | `generalLimiter` | Returns `{ enabled, quickActions }` (non-sensitive widget metadata) |
| `POST /api/chat` | Public | `chatLimiter` (25 req / 10 min / IP) | Hybrid FAQ → Knowledge Retrieval → Grounded AI → Fallback chat endpoint (`16kb` max JSON body) |

Request contract (`POST /api/chat`):
```json
{
  "message": "Main chara seva kaise kar sakta hoon?",
  "language": "auto",
  "conversationId": "anon-session-uuid",
  "history": []
}
```

Response envelope (`{ success: true, data }`):
```json
{
  "success": true,
  "data": {
    "answer": "...",
    "language": "hinglish",
    "mode": "faq",
    "sources": [{ "title": "...", "url": "/donate" }],
    "suggestions": ["..."],
    "fallback": false,
    "contact": null
  }
}
```

---

## 5. Files to Create & Modify

### New Files
- `docs/CHATBOT_IMPLEMENTATION_PLAN.md` (this document)
- `docs/CHATBOT_SETUP.md` (setup, FAQ management, Render configuration, cost & limitations)
- `apps/server/src/services/chat/languageDetector.ts`
- `apps/server/src/services/chat/knowledgeService.ts`
- `apps/server/src/services/chat/faqService.ts`
- `apps/server/src/services/chat/aiProvider.ts`
- `apps/server/src/services/chat/geminiProvider.ts`
- `apps/server/src/services/chat/responseFormatter.ts`
- `apps/server/src/services/chat/chatService.ts`
- `apps/server/src/controllers/chatController.ts`
- `apps/server/src/routes/chatRoutes.ts`
- `apps/server/tests/chat.test.ts`
- `apps/client/src/components/public/GaushalaChatWidget.tsx`
- `apps/client/src/test/Chatbot.test.tsx`

### Modified Files
- `packages/shared/src/index.ts` (add `CHAT_LANGUAGES`, `chatRequestSchema`, `ChatResponseDTO`, `ChatConfigDTO`)
- `apps/server/src/config/env.ts` (add `CHATBOT_ENABLED`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_OUTPUT_TOKENS`, `CHAT_FAQ_THRESHOLD`)
- `apps/server/src/middleware/rateLimiters.ts` (add `chatLimiter` + `createChatLimiter` factory)
- `apps/server/src/routes/index.ts` (mount `/chat`)
- `apps/server/src/controllers/{blog,content,gallery,settings,team}Controller.ts` (call `invalidateKnowledgeCache()` after admin writes)
- `apps/client/src/services/api.ts` (add `getChatConfig` and `sendChatMessage`)
- `apps/client/src/i18n/locales/{hi,en}.ts` (add `chatbot.*` UI labels)
- `apps/client/src/layouts/PublicLayout.tsx` (mount `<GaushalaChatWidget />` on public routes only)
- `.env.example` (sanitize to empty placeholders + add chatbot env vars)
- `render.yaml` (document optional non-synced chatbot env vars without touching live Render)

---

## 6. Testing Strategy

1. **Server Unit & Contract Tests (`apps/server/tests/chat.test.ts`):**
   - Language detection (`hi`, `en`, `hinglish`, explicit override).
   - FAQ engine: exact match, alternative phrasing, punctuation/case/spelling normalization, unverified-intent low-confidence guard, no-match routing.
   - Knowledge retrieval: relevant excerpts, irrelevant query empty result, accurate `sourceUrl`s, strict exclusion of `draft` posts, inactive team members, and hidden `home.stats`.
   - Grounded AI service (mocked `AIProvider` & `GeminiProvider` mocked `fetch`): grounded answer + source verification, hallucinated source URL stripping, unverified bank/phone blocking, `insufficientEvidence` fallback, malformed JSON response, provider timeout, provider unavailable (while FAQ continues working!).
   - Express HTTP API (`supertest`): valid FAQ & AI requests, empty message (`400`), oversized message (`400`), invalid payload (`400`), rate limiting (`429`), disabled chatbot (`503`), safe error envelope (no stack traces/keys).
2. **Client Component Tests (`apps/client/src/test/Chatbot.test.tsx`):**
   - Launcher open/close, keyboard `Escape`, quick actions visible & clickable, sending free-text message, typing indicator, source link rendering, error state + Retry action, Reset conversation, not rendered on `/admin/login`.
3. **Live Real-Browser QA:**
   - Verify widget on Desktop (`1440×900`) and Mobile (`390×844`) against the running dev stack (`http://localhost:5173`), testing quick actions, Hindi/English/Hinglish queries, fallback behavior, error/retry, keyboard accessibility, zero console errors, and absence on `/admin/login`.
