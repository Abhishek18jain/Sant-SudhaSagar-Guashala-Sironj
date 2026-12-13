# Gaushala Seva Assistant — Setup, Configuration & Deployment Guide

This guide covers architecture, FAQ management, knowledge sources, Gemini API configuration, Render deployment, cost controls, and known limitations for the **Gaushala Seva Assistant** hybrid chatbot.

---

## 1. Architecture Overview

The chatbot uses a **3-tier hybrid architecture** designed for high reliability, strict factual accuracy, and low API cost:

1. **Tier 1 — Curated FAQ Engine (`apps/server/src/services/chat/faqService.ts`)**
   - Handles common questions (About Gaushala, Jeev Daya Mission, Gau Seva / Chara Seva, Donation Details, Location, Contact, Visiting Hours, Seva Activities, Injured Animal Help) in **Hindi, English, and Hinglish**.
   - Reads live verified values dynamically from public `Content` documents (so Admin updates to bank details, phones, or hours immediately reflect in FAQ answers).
   - High-confidence matches (`>= CHAT_FAQ_THRESHOLD`, default `0.68`) **bypass the AI API completely (0 LLM calls)** and continue working even if `GEMINI_API_KEY` is unset or the AI provider has an outage.
2. **Tier 2 — Public Knowledge Base Retrieval (`apps/server/src/services/chat/knowledgeService.ts`)**
   - Normalizes **only** verified public records (`Settings`, public `Content` sections, `Post` with `status: 'published'`, `TeamMember` with `active: true`, and public `GalleryImage` captions).
   - Strictly excludes `Admin`, `ContactMessage`, `ActivityLog`, `sessions`, draft blogs, inactive team members, and hidden `home.stats` (`visible: false`).
   - Uses lightweight in-memory bilingual synonym-expanded keyword search (no vector database or LangChain required) with a 5-minute TTL cache that invalidates automatically whenever an admin updates content, blogs, team, gallery, or settings.
3. **Tier 3 — Grounded AI Provider & Post-Response Verifier (`aiProvider.ts`, `geminiProvider.ts`, `responseFormatter.ts`)**
   - Uses the replaceable `AIProvider` interface with `GeminiProvider` (REST `generateContent` + strict JSON `responseSchema`, `x-goog-api-key` header, `AbortSignal.timeout`).
   - Enforces a strict system prompt treating retrieved content and user messages as untrusted data (prompt-injection resistant).
   - Validates every returned `sourceId` against retrieved documents (models cannot invent URLs) and rejects unverified bank/IFSC/phone/UPI hallucinations.
   - If evidence is missing, ungrounded, or the AI provider fails, returns a transparent human-contact fallback with verified `/contact`, phone, and WhatsApp links.

---

## 2. Environment Variables

Add these to your local `.env` (never commit `.env` or put real keys in `.env.example`):

| Variable | Default | Required | Description |
|---|---|---|---|
| `CHATBOT_ENABLED` | `true` | No | Set to `false` to disable the chatbot API (`503`) and hide the widget on public pages |
| `AI_PROVIDER` | `gemini` | No | `gemini` or `none` (when `none`, FAQs work and open-ended queries return safe contact fallback) |
| `GEMINI_API_KEY` | *(empty)* | Only for AI answers | Server-side Google AI Studio Gemini API key. Never expose to frontend (`VITE_*`) |
| `GEMINI_MODEL` | `gemini-2.5-flash` | No | Currently supported Gemini model ID from Google AI Studio (e.g. `gemini-2.5-flash` or `gemini-2.5-flash-lite`) |
| `AI_TIMEOUT_MS` | `12000` | No | Hard timeout in milliseconds for provider HTTP requests (`1000–60000`) |
| `AI_MAX_OUTPUT_TOKENS` | `512` | No | Caps LLM output token usage (`64–2048`) |
| `CHAT_FAQ_THRESHOLD` | `0.68` | No | Minimum F1/intent confidence (`0.30–1.00`) required for direct FAQ bypass |

---

## 3. Managing FAQs & Knowledge Sources

- **Editing public facts (no code changes needed):** Update pages in Admin Dashboard → **Website Content**, **Blogs** (published only), **Team** (active only), **Gallery**, or **Settings**. The server calls `invalidateKnowledgeCache()` automatically after every admin save.
- **Adding or adjusting FAQs:** Edit `CURATED_FAQS` and `CHAT_QUICK_ACTIONS` in `apps/server/src/services/chat/faqService.ts`. Always ground FAQ builders on `snapshot.contents` rather than hardcoding phone numbers or bank accounts.
- **Switching AI providers later:** Implement `AIProvider` from `apps/server/src/services/chat/aiProvider.ts` and register it in `createDefaultAIProvider()` inside `chatService.ts`. No changes to FAQ, retrieval, verification, controller, or frontend UI are required.

---

## 4. Local Testing

1. **Test without an API key (FAQ + Fallback mode):**
   - Leave `GEMINI_API_KEY=` empty in `.env`.
   - Start dev stack: `npm run dev` (in `C:\Jeev Daya\jeev-daya`).
   - Open `http://localhost:5173`, open **Gaushala Seva Assistant** (bottom-right), click any quick topic (e.g., *Donation*, *Location*, *Gau Seva*) — verified answers return immediately with zero LLM calls.
   - Ask an unsupported question (e.g., *"What is the daily cost in rupees?"*) — verify transparent fallback with direct contact links.
2. **Test with a Gemini API key:**
   - Generate a key in Google AI Studio (`https://aistudio.google.com/apikey`).
   - Set `GEMINI_API_KEY=your_key_here` in local `.env` and restart `apps/server`.
   - Ask open-ended website questions in Hindi, English, or Hinglish (e.g., *"Lumpy virus vaccination mein kitni gayon ko vaccine lagi thi?"* or *"Who is the president of the committee?"*) — verify grounded response with clickable source chips (`/blog/...`, `/team`).
3. **Run automated test suites:**
   ```bash
   npm run test -w @jeevdaya/server   # runs unit.test.ts + chat.test.ts
   npm run test -w @jeevdaya/client   # runs App.test.tsx + Chatbot.test.tsx
   npm run typecheck && npm run lint && npm run build
   ```

---

## 5. Configuring the API Key in Render (Production / Staging)

Do **not** modify the legacy live EJS Render service. On the new MERN Render Web Service:

1. Open the **Render Dashboard** → select your MERN web service (`sant-sudhasagar-gaushala-mern`).
2. Go to **Environment** in the left sidebar.
3. Add or verify these environment variables (marked secret where applicable):
   - `CHATBOT_ENABLED` = `true`
   - `AI_PROVIDER` = `gemini`
   - `GEMINI_MODEL` = `gemini-2.5-flash`
   - `GEMINI_API_KEY` = *(paste your Google AI Studio API key)*
   - Optional tuning: `AI_TIMEOUT_MS` = `12000`, `AI_MAX_OUTPUT_TOKENS` = `512`, `CHAT_FAQ_THRESHOLD` = `0.68`
4. Click **Save Changes** (Render redeploys the service automatically with the updated environment).
5. Verify `GET https://<your-domain>/api/chat/config` returns `"enabled": true, "aiConfigured": true`.

---

## 6. Cost & Abuse Controls

- **FAQ bypass:** Common visitor questions never invoke Gemini.
- **Prompt-injection & greeting short-circuit:** Greetings and obvious injection probes are handled locally with 0 LLM tokens.
- **No-evidence short-circuit:** Off-domain queries (zero relevant website matches) never call Gemini.
- **Strict rate limiting:** `POST /api/chat` enforces `25 requests / 10 minutes / IP` (`429 RATE_LIMITED`) and a `16 KB` JSON body cap (`500` char message max, `6` history turns max).
- **Bounded context & output:** Max `4` retrieved excerpts (`<= 3000` chars total) and `AI_MAX_OUTPUT_TOKENS=512` keep per-request Gemini Flash costs minimal.

---

## 7. Known Limitations

- **No vector/semantic embeddings in v1:** Retrieval uses lightweight bilingual keyword + synonym expansion. Unusual wording without overlapping domain synonyms may return the honest fallback instead of retrieving a distant blog paragraph.
- **No persistent server-side conversation history:** Conversations live strictly in browser memory for privacy and reset on full page reload or clicking Reset.
- **Live Gemini API call verification:** Automated tests mock the Gemini HTTP response deterministically; live end-to-end Gemini responses require configuring a valid `GEMINI_API_KEY` in `.env` / Render.
- **Single-instance rate limit & cache:** Both `express-rate-limit` and the 5-minute knowledge cache are in-memory (ideal for Render single-instance Web Service; switch to Redis only if horizontally scaling across multiple Node instances).
