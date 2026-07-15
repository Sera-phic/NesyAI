# NeSy AI — Project Documentation (Single Source of Truth)

> **Purpose of this file:** complete, current specification of the project so any developer
> or AI coding assistant can understand the entire system without reading anything else.
> **Keep this file updated when architecture changes.**
>
> Last updated: 2026-07-14

---

## 1. What is NeSy AI?

**NeSy AI** is an AI-powered **mental wellness platform** (explicitly **NOT a diagnostic tool**).
It combines an AI therapist chat (voice + text) with wellness tracking, journaling, tasks,
and a marketplace to connect users with real human therapists.

**Core philosophy (non-negotiable):**
- Wellness support only — **never diagnose**
- Visible disclaimers everywhere ("NesyAI provides wellness support, not medical diagnosis")
- Crisis resource fallback (988 Suicide & Crisis Lifeline, 911, Crisis Text Line)
- Long-term goal: neuro-symbolic scoring — neural emotion models + rule-based validation
  (PHQ-9/DSM rules) producing **explainable** wellness scores

---

## 2. Tech Stack (actual, verified against code)

| Layer | Technology |
|---|---|
| Framework | **Next.js 16** (App Router, Turbopack) + React 18 + TypeScript (strict) |
| Styling | Tailwind CSS 3 (custom `nesy` palette), glassmorphism, dark theme |
| Animation | Framer Motion |
| Icons | lucide-react |
| State | Zustand (`store/avatar-store.ts`), React Context (`contexts/ConversationContext.tsx`) |
| Database | **Supabase** (PostgreSQL) — accessed server-side with service-role key |
| Auth | **Custom JWT** — bcryptjs + jsonwebtoken, HTTP-only cookie `nesy_session` (7-day expiry) |
| AI chat | **OpenRouter** API with model `google/gemini-2.5-flash` (`lib/ai/ai-service.ts`) ⚠️ NOT OpenAI despite the env var history |
| Speech-to-text | **Whisper-tiny, LOCAL** via `@xenova/transformers` (~150 MB, downloads on first call, then cached). No API cost. |
| Text-to-speech | Browser `window.speechSynthesis` (Web Speech API), prefers female voice (`lib/audio/speech.ts`) |
| Validation | Zod (API request bodies) |
| Planned / unused deps | Hume AI (voice emotion), recharts (analytics graphs), react-three-fiber (3D avatar — abandoned, see §9) |

**Node note:** Supabase JS warns Node ≤20 is deprecated; project currently runs on Node 20.

---

## 3. How to Run

```bash
npm install --legacy-peer-deps   # legacy flag needed (react-three-fiber peer conflicts)
npm run dev                      # http://localhost:3000
npm run verify                   # checks env vars + DB connection (scripts/verify-setup.ts)
npx tsc --noEmit                 # typecheck
```

⚠️ `npm run db:seed` references `scripts/seed-database.ts` which **does not exist** — known dangling script.

### Environment variables (`.env.local`, template in `.env.example` — never commit secrets)
```
NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
OPENROUTER_API_KEY, JWT_SECRET, HUME_AI_API_KEY (unused yet),
NEXT_PUBLIC_APP_URL, DATABASE_URL / DIRECT_URL (unused — Supabase client is used instead)
```

---

## 4. Route Map (current)

### Pages
| Route | Status | Description |
|---|---|---|
| `/` | ✅ working | Server component; redirects → `/dashboard` if logged in, else `/login` |
| `/login`, `/signup` | ✅ working | Real auth via `components/auth/AuthForm.tsx` (shared form, Suspense-wrapped for `useSearchParams`) |
| `/dashboard` | ✅ working | **The AI chat page** — avatar, voice input, streaming responses (see §6) |
| `/dashboard/history` | ✅ working | Lists user's conversations from `/api/chathistory`, click opens `/dashboard?conversationId=...` |
| `/dashboard/profile` | 🎨 UI only | Hub of cards → analytics / journal / tasks / achievements / settings |
| `/dashboard/profile/{analytics,journal,tasks,achievements}` | ❌ not built | Future routes (cards already link to them) |
| `/dashboard/therapists` | 🎨 UI only | Browsing grid, static placeholder data |
| `/dashboard/therapist-chat` | 🎨 UI only | Two-pane placeholder for future user↔therapist chat |
| `/dashboard/settings` | 🎨 UI only | Toggles are visual, nothing persists |
| `/test-avatar` | 🧪 dev tool | Avatar animation test page (orphaned — no links to it) |

### API routes
| Route | Auth | Description |
|---|---|---|
| `POST /api/auth/signup` | — | Zod-validated; bcrypt-hashes password; inserts `users`; sets session cookie; 409 on duplicate email |
| `POST /api/auth/login` | — | Verifies password; generic "Invalid email or password" (no user enumeration) |
| `POST /api/auth/logout` | — | Clears session cookie |
| `GET /api/auth/me` | ✅ | Returns current user or 401 |
| `GET /api/conversation` | ✅ | No param → get-or-create latest conversation + messages; `?conversationId=` → that conversation's history |
| `POST /api/conversation` | ✅ | Saves a message `{conversationId?, content, role}`; falls back to latest conversation if no id given |
| `POST /api/conversation/new` | ✅ | Force-creates a fresh conversation (the "New Chat" button flow) |
| `POST /api/conversation/stream` | ⚠️ no auth check | SSE stream of AI response; gets history (last 6 msgs) → OpenRouter → streams char-by-char (30 ms delay) → saves assistant msg |
| `GET /api/chathistory` | ✅ | User's conversation list for the history page |
| `POST /api/voice/transcribe` | ⚠️ no auth check | Body = raw Float32 PCM (16 kHz mono, `application/octet-stream`) → local Whisper → `{text}` |

---

## 5. Authentication Architecture (custom JWT)

**Files:** `lib/auth/{config,password,jwt,session}.ts`, `lib/services/user-service.ts`, `proxy.ts`

1. **Signup/Login** → bcrypt (12 rounds) → JWT `{sub: userId, email, name}` signed with `JWT_SECRET`,
   7-day expiry → set as **HTTP-only cookie** `nesy_session` (secure in prod, sameSite=lax).
2. **Three protection layers:**
   - [`proxy.ts`](proxy.ts) (Next 16's middleware convention, Edge runtime) — **cookie-presence check only**
     (jsonwebtoken needs Node crypto, can't run on Edge). Redirects: no cookie + `/dashboard/*` → `/login?redirect=...`;
     has cookie + `/login|/signup` → `/dashboard`.
   - [`app/dashboard/layout.tsx`](app/dashboard/layout.tsx) — authoritative: `getSession()` fully verifies JWT
     server-side, redirects invalid sessions, passes `{name, email}` to the sidebar.
   - **Every data API** calls `getSession()` and returns 401 if invalid.
3. **Critical rule:** `lib/auth/jwt.ts` and `session.ts` are **server-only**. `lib/auth/config.ts` is pure
   constants and is the ONLY auth file `proxy.ts` may import.

---

## 6. The Chat System (core feature — HANDLE WITH CARE)

**Main file:** `app/dashboard/page.tsx` (client component)

Flow:
1. On mount, reads URL: `?new` → `POST /api/conversation/new` (fresh chat); `?conversationId=` /
   nothing → `GET /api/conversation` (resume latest). Conversation id lives in
   `contexts/ConversationContext.tsx` (provider mounted in **root** `app/layout.tsx`).
2. Auto-greeting by time of day if conversation is empty; avatar starts center, moves top-right
   after first user message (Zustand `avatar-store`).
3. Sending: save user msg (`POST /api/conversation`) → `POST /api/conversation/stream` →
   read SSE (`data: {content, done}`) → append char-by-char → on done, speak reply via
   `speakText()` (browser TTS) while avatar animates "speaking".
4. **Voice input:** Web Audio API captures raw PCM (`ScriptProcessorNode`, NOT MediaRecorder),
   linear-resamples to 16 kHz, POSTs binary to `/api/voice/transcribe` (local Whisper-tiny),
   transcript is inserted into the input box for user review (not auto-sent).

**Components:** `components/chat/ChatInput.tsx` (bottom-fixed bar: file/mic/send, auto-resize
textarea, Enter=send), `components/chat/MessageStream.tsx` (bubbles + streaming cursor),
`components/avatar/SimpleAvatar.tsx` (2D SVG avatar: blink, bounce, amplitude-driven mouth).

### ⚠️ The fixed-positioning containing-block trick (do not remove!)
Chat elements use `position: fixed`. The dashboard content column has class `.dashboard-shell`
(`transform: translateZ(0)` in `app/globals.css`), which creates a **CSS containing block** so all
fixed children anchor to the content area **right of the sidebar** instead of the viewport.
Removing that class breaks the chat layout.

---

## 7. Dashboard Shell / UI System

- `app/dashboard/layout.tsx` (server, auth gate) → `components/layout/DashboardShell.tsx` (client):
  persistent desktop sidebar (sticky, w-72) + animated mobile drawer + `<main class="dashboard-shell">`.
- Sidebar (`components/layout/Sidebar.tsx`): profile card on top (→ `/dashboard/profile` — by design
  there is **no separate Profile nav button**), New Chat (pushes `/dashboard?new=<ts>`), Chat History,
  Therapists, Therapist Chats, Settings, Logout (`POST /api/auth/logout` → `/login`).
- Reusable UI: `components/ui/{GlassCard, DashboardCard, PageHeader, Toggle}.tsx`,
  `components/therapists/TherapistCard.tsx`, `components/auth/AuthForm.tsx`.

### Design system (LOCKED — do not change values)
Canonical palette in `lib/constants.ts` `COLORS` **and** mirrored as Tailwind `nesy.*` colors
(`tailwind.config.ts`) for className usage:

| Token | Hex | Use |
|---|---|---|
| `nesy-bg` / BACKGROUND_DARK | `#0F1E33` | main background |
| `nesy-bgAlt` | `#1a2940` | gradient partner |
| `nesy-accent` / PRIMARY_ACCENT | `#3B5A80` | buttons, borders, glass tint |
| `nesy-surface` / LIGHT_SURFACE | `#DCE9F5` | text on dark |
| `nesy-positive` / CALM_POSITIVE | `#7FB69E` | success, primary CTA |
| `nesy-muted` / SECONDARY_TEXT | `#8B95A5` | secondary text |
| `nesy-warm` / WARM_ACCENT | `#D9A566` | achievements/streaks ONLY |

Aesthetic: minimal, premium, dark, glassmorphism (`bg-nesy-accent/10 + backdrop-blur + border`),
rounded-2xl/3xl, calm Framer Motion animations. Reference: Linear/Notion/Calm — **not playful**.
New UI code uses Tailwind classes (no inline styles); older chat components use inline `COLORS` — leave them.

---

## 8. Database (Supabase PostgreSQL)

Schema: [`database/schema.sql`](database/schema.sql) — **13 tables**, all with UUID PKs:

| Table | Purpose | Backend status |
|---|---|---|
| `users` | accounts (email unique, `password_hash`, `full_name`, `avatar_url`, `disclaimer_accepted_at`) | ✅ used by auth |
| `conversations` | AI chat sessions (`last_message_at` auto-updated by trigger) | ✅ used |
| `conversation_messages` | messages (`role`, `content`, `voice_url`, `emotion_analysis` JSONB) | ✅ used |
| `wellness_scores` | 0–1 score + `contributing_signals` JSONB (explainability) | ❌ not wired |
| `score_corrections` | user feedback for calibration | ❌ |
| `ai_tasks` | AI-assigned wellness tasks | ❌ |
| `todos` | user to-do list | ❌ |
| `diary_entries` | private journal | ❌ |
| `therapists`, `therapist_availability`, `sessions`, `therapist_messages` | marketplace + booking + human chat | ❌ |
| `crisis_flags` | crisis detection audit trail (severity, ML/rule/fusion outputs, review queue) | ❌ |

**Data access pattern:** ALL DB access goes through **API routes / services** using `supabaseServer`
(service-role key, `lib/supabase/server.ts`) which **bypasses RLS**. The anon client
(`lib/supabase/client.ts`) exists but is not used for data. RLS was explicitly **disabled** on
`conversations` and `conversation_messages` during MVP (historical fix; harmless now since
service-role bypasses RLS anyway).

**Service layer convention** (`lib/services/*-service.ts`): every function returns
`{ data, error }` — never throws to the route. Routes handle status codes.

**Storage:** helpers in `lib/supabase/storage.ts` (`STORAGE_BUCKETS`) for future voice/avatar uploads.

**Known data quirk:** conversations created before auth existed belong to mock user id
`47748977-63dd-47ac-9dbb-f255beefe175` and are invisible to real accounts.

---

## 9. Conventions & Hard Rules

1. **Never hardcode values** — add to `lib/constants.ts` (COLORS, API_ENDPOINTS, ANIMATION,
   CRISIS_THRESHOLDS, PAGINATION, FILE_LIMITS, THERAPIST_SPECIALTIES...).
2. `supabaseServer` in API routes only; **never import `lib/supabase/server.ts` or `lib/auth/session.ts`
   into client components**.
3. Files: components PascalCase, services/libs kebab-case. `@/*` path alias = repo root.
4. Chat/streaming/Whisper/avatar code is fragile and heavily tuned — **do not refactor casually**.
5. The 3D avatar was **abandoned** (react-three-fiber v9 needs React 19; Turbopack issues).
   `components/avatar/{NesyAvatar,PlaceholderAvatar,AvatarWrapper}.tsx` are **dead code** kept for
   reference — only `SimpleAvatar.tsx` is used. Do not try to re-enable 3D.
6. Windows dev environment (paths contain a space: `Khushi Dwivedi` — quote shell paths).
7. Wellness/crisis philosophy from §1 applies to ALL AI prompt or UX changes.

---

## 10. Feature Status & Roadmap

### ✅ Done (working end-to-end)
- Auth: signup/login/logout/session, route protection, per-user data
- AI chat: streaming responses (OpenRouter Gemini), persistence, greetings, TTS
- Voice input: local Whisper transcription
- New Chat + Chat History (list + resume)
- SaaS dashboard shell (sidebar, responsive, all page scaffolds)

### 🎨 UI built, backend missing (next candidates)
- **Journal** (`diary_entries` CRUD), **Tasks** (`todos` + `ai_tasks`), **Settings** persistence,
  **Profile** real data (mood, streak), **Therapists** from DB, **Booking** (`sessions`),
  **Therapist chat** (`therapist_messages`), **Achievements**

### ❌ Not started (original long-term vision)
- Text emotion analysis (distilBERT), voice emotion (Hume AI)
- Wellness score generation: PHQ-9/DSM rule engine + neural fusion + explainability trace
  (`wellness_scores.contributing_signals`), analytics graph (recharts installed)
- Crisis detection pipeline: keyword layer → ML classifier → symbolic validation → fusion →
  review queue (`crisis_flags`), thresholds in `CRISIS_THRESHOLDS`
- Payments for sessions (20% platform commission — `SESSION_DEFAULTS`)
- Signup does not yet record `disclaimer_accepted_at`

### Known minor issues
- `npm run db:seed` → script file missing
- `/api/conversation/stream` and `/api/voice/transcribe` don't check the session cookie
  (reachable only from authed UI, but should be hardened)
- `app/layout.tsx` metadata still says "Create Next App"
