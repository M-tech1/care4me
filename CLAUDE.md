# Care4Me — CLAUDE.md

## Project in one sentence
Care4Me is an AI-powered medical triage web app built for Nigeria: users describe symptoms in a chat interface, a multi-agent pipeline classifies urgency (`SELF_CARE` / `CLINIC_VISIT` / `EMERGENCY`), and returns actionable guidance routed to the right Nigerian care facility.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router), TypeScript strict |
| Styling | Tailwind CSS v3 — custom design tokens |
| Animations | Framer Motion |
| Icons | Lucide React |
| Auth + DB | Firebase v9+ (modular SDK) — Auth & Firestore |
| AI triage | Provider TBD — abstracted behind `lib/ai/triage.ts` |
| Deployment | Vercel |

---

## Project structure

```
care4me-web/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (fonts, globals)
│   ├── page.tsx                  # Landing / marketing page
│   ├── auth/page.tsx             # Login + Register
│   ├── chat/page.tsx             # AI triage chat (core feature)
│   ├── profile/page.tsx          # User health profile
│   ├── tips/page.tsx             # Health tips + seasonal risk panel
│   ├── facilities/page.tsx       # Nearby care facilities
│   ├── medicines/page.tsx        # Fake-medicine check (NAFDAC MAS, Greenbook, red flags)
│   ├── privacy/ · terms/         # Legal pages
│   └── api/triage/route.ts       # Server-side AI triage (keeps provider keys off the client)
├── components/
│   └── layout/AppLayout.tsx      # Authenticated shell (nav + layout)
├── lib/                          # Shared logic (no React)
│   ├── firebase/
│   │   ├── config.ts             # Firebase app initialisation
│   │   ├── auth.ts               # signIn / signUp / signOut helpers
│   │   └── db.ts                 # Firestore read / write helpers
│   ├── ai/
│   │   └── triage.ts             # Triage interface (calls /api/triage, mock fallback)
│   ├── pdf/                      # Clinic summary + profile PDFs (jsPDF/qrcode, lazy-loaded)
│   ├── health/                   # seasonal.ts (risk calendar), medicines.ts (drug-check data)
│   ├── facilities/               # geo.ts (tile loading, ranking), types.ts — data in public/facilities/
│   ├── followUps.ts              # Check-in rules (24h after SELF_CARE / CLINIC_VISIT)
│   ├── nigeria.ts                # State → geopolitical zone map
│   ├── profile.ts                # Age-from-DOB helpers
│   └── theme.ts                  # Light/dark theme bootstrap
├── hooks/
│   └── useAuth.ts                # Auth state context + hook
├── types/
│   └── index.ts                  # Shared TypeScript interfaces
├── docs/
│   └── MVP.md                    # Full product documentation
├── public/facilities/            # GRID3 facility tiles (generated: scripts/build-facilities.py)
├── styles/globals.css
├── tailwind.config.js
└── CLAUDE.md
```

---

## Tailwind design tokens

Defined in `tailwind.config.js`. Never use hardcoded hex values — always use these tokens.

| Token | Usage |
|-------|-------|
| `forest-950` | Page background (near-black green) |
| `forest-400` / `500` / `600` / `700` | Primary brand green |
| `clay` | Primary text (off-white) |
| `gold` | Amber accent |

Utility classes defined in `styles/globals.css`:
- `glass` — frosted glass card background (`backdrop-blur` + subtle border)
- `text-gradient` — forest-green gradient text
- `animate-float` — gentle floating animation
- `typing-dot` — chat typing indicator bounce

---

## Coding conventions

- **All pages use `"use client"`** — Firebase client SDK prevents server components for now.
- **TypeScript strict** — no `any`. Use explicit `interface` for object shapes; `type` for unions and primitives.
- **Tailwind only** — no inline styles except dynamic `style={{}}` where Tailwind can't express the value (e.g. animation delays).
- **Named exports from `lib/`** — never default-export utility functions.
- **Component co-location** — keep sub-components in the same file unless used by 2+ pages.
- **File naming** — pages: `page.tsx`. Components: `PascalCase.tsx`. Utilities: `camelCase.ts`.
- **No comments for obvious code** — only comment non-obvious invariants or workarounds.

---

## Firebase

### Firestore collections

| Collection | Document | Purpose |
|-----------|---------|---------|
| `users` | `{uid}` | User profile + health data |
| `conversations` | `{cid}` | Conversation metadata |
| `conversations/{cid}/messages` | `{mid}` | Individual chat messages |
| `users/{uid}/followUps` | `{conversationId}` | Follow-up check-ins |

Full schema in `docs/MVP.md`.

### Auth flow
1. `app/auth/page.tsx` handles email/password login and register via `lib/firebase/auth.ts`.
2. On success → redirect to `/chat`.
3. `hooks/useAuth.ts` wraps `onAuthStateChanged` in a React context.
4. Protected routes (`/chat`, `/profile`, `/tips`) check auth state — redirect to `/auth` if unauthenticated.

### Environment variables
All Firebase config goes in `.env.local` (never committed). See `docs/MVP.md` for the full list and a `.env.example` template.

---

## AI triage interface

All triage logic lives in `lib/ai/triage.ts`. The interface is fixed; the implementation is swappable.

```typescript
// The only function callers should use
export async function triageSymptoms(
  userMessage: string,
  conversationHistory: { role: "user" | "assistant"; content: string }[],
  userProfile?: UserProfile
): Promise<TriageResponse>

// Called BEFORE triageSymptoms — bypasses AI if true
export function checkEmergencyFlags(message: string): boolean
```

**Emergency safety rule**: `checkEmergencyFlags` must be called before every `triageSymptoms` call. If it returns `true`, skip the AI call entirely and return a hardcoded `EMERGENCY` response directing the user to call 112.

The MVP ships with a mock implementation (keyword-matched responses). To wire up a real AI provider, only `lib/ai/triage.ts` needs to change.

---

## MVP checklist

Work through these in order. Each item is a discrete, shippable unit.

### Phase 1 — Firebase foundation
- [ ] Create Firebase project (`care4me-production`)
- [ ] Enable Email/Password auth + Firestore
- [ ] Add `.env.local` with Firebase config
- [ ] `lib/firebase/config.ts` — initialise Firebase app (singleton)
- [ ] `lib/firebase/auth.ts` — `signIn`, `signUp`, `signOut` helpers
- [ ] `types/index.ts` — `UserProfile`, `TriageResponse`, `Message`, `Conversation` interfaces

### Phase 2 — Auth
- [ ] `hooks/useAuth.ts` — `AuthProvider` context + `useAuth` hook
- [ ] Wrap root layout in `AuthProvider`
- [ ] `app/auth/page.tsx` — replace mock `submit` with real Firebase calls
- [ ] Add auth guard to `AppLayout.tsx` (redirect to `/auth` if unauthenticated)

### Phase 3 — Triage AI (mock)
- [ ] `lib/ai/triage.ts` — move mock responses from `chat/page.tsx` here, export `triageSymptoms` and `checkEmergencyFlags`

### Phase 4 — Chat with persistence
- [ ] `lib/firebase/db.ts` — Firestore helpers: `createConversation`, `addMessage`, `getConversations`, `getMessages`
- [ ] `app/chat/page.tsx` — load conversation history on mount, save messages on send, call `lib/ai/triage.ts`

### Phase 5 — Profile
- [ ] `app/profile/page.tsx` — load profile from `users/{uid}` on mount, save on submit

### Phase 6 — Tips
- [ ] `app/tips/page.tsx` — load `tipsRead` array from `users/{uid}`, save read state on mark-as-read

### Phase 7 — Deploy
- [ ] Push to GitHub
- [ ] Import to Vercel, add env vars
- [ ] Set Firestore security rules (see `docs/MVP.md`)
- [ ] Smoke test on production URL

---

## Do not (for this MVP)

- **No voice input / TTS** — deferred to v1.1.
- **No real AI provider** — the mock is intentional; plug in later via `lib/ai/triage.ts`.
- **No Firebase Admin SDK in client components** — client SDK only.
- **No new UI libraries** — the design system is complete. Use existing Tailwind tokens and `glass` utility.
- **No localStorage for health data** — Firestore only. localStorage is not NDPR-safe for medical data.
- **No API routes (Next.js)** — not needed for MVP. Add when wiring real AI to keep API keys server-side.
- **No over-engineering** — this is an MVP. Resist adding abstractions beyond what the feature needs.
