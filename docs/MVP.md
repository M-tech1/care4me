# Care4Me — MVP Product Documentation

## Vision

Care4Me bridges Nigeria's healthcare access gap by giving anyone with a smartphone instant, safe, contextual medical triage. Users describe their symptoms in plain language and receive urgency-classified guidance — from simple home care to emergency escalation — rooted in Nigeria's specific health reality.

## Problem

- Nigeria has approximately 1 doctor per 2,500 people; rural areas are far worse.
- Most Nigerians default to self-medication, unqualified advice, or doing nothing.
- Nigeria-specific illnesses (malaria, typhoid, hypertension, sickle cell crises) are not well-served by generic global health tools.
- No accessible, trustworthy, first-line triage tool exists for the Nigerian context.

## Target users

| User | Need |
|------|------|
| Urban adult (18–45) | Fast, trusted answer before deciding to go to a clinic |
| Parent | Guidance on a child's symptoms at any hour |
| Pregnant woman | Antenatal red-flag awareness |
| Chronic condition patient | Ongoing management guidance (hypertension, diabetes, sickle cell) |

---

## MVP Feature Set

### 1. Authentication

**What it does:** Lets users create an account and log in. All subsequent features require authentication.

**Implementation:** Firebase Authentication — email and password only.

**Acceptance criteria:**
- User can register with full name, email, phone (optional), and password.
- NDPR consent checkbox is required on registration (cannot submit without it).
- User can log in with email + password.
- On success, user is redirected to `/chat`.
- On error, a clear inline error message is shown (e.g. "Email already in use", "Wrong password").
- Unauthenticated visits to `/chat`, `/profile`, `/tips` redirect to `/auth`.
- Sign-out clears session and redirects to `/`.

---

### 2. AI Triage Chat

**What it does:** The core feature. User types symptoms; the system returns a structured triage response.

**Safety rule — always runs first:**
Before any AI call, the system checks the message against 30+ hardcoded emergency red flags. If matched, the AI is bypassed entirely and an immediate `EMERGENCY` response is returned: *"Go to the nearest hospital immediately or call 112."*

Emergency red flags include (non-exhaustive):
`chest pain`, `difficulty breathing`, `can't breathe`, `seizure`, `fitting`, `stroke`, `face drooping`, `arm weakness`, `heavy bleeding`, `pregnancy bleeding`, `spotting pregnant`, `unconscious`, `not responding`, `suicidal`, `want to die`, `overdose`, `took too many pills`, `poisoning`

**Triage pipeline (mock for MVP):**
1. User sends a message.
2. `checkEmergencyFlags(message)` runs. If true → return hardcoded EMERGENCY response. Stop.
3. `triageSymptoms(message, history, profile)` runs and returns a `TriageResponse`.
4. Response is displayed in the chat UI and saved to Firestore.

**`TriageResponse` structure:**
```typescript
{
  summary: string;              // 1–2 sentence plain-language summary
  possible_causes: string[];    // 2–4 likely causes, Nigeria-contextualised
  questions_to_ask: string[];   // follow-up questions for the user to reflect on
  urgency_level: "SELF_CARE" | "CLINIC_VISIT" | "EMERGENCY";
  recommended_action: string[]; // specific, actionable steps
  warnings: string[];           // red flags to watch for
  disclaimer: string;           // always present — "not a substitute for medical advice"
}
```

**Urgency levels:**

| Level | Meaning | Colour |
|-------|---------|--------|
| `SELF_CARE` | Manage at home; monitor symptoms | Green |
| `CLINIC_VISIT` | See a doctor or PHC within 24–48 hours | Amber |
| `EMERGENCY` | Go to hospital now or call 112 | Red |

**Conversation persistence:**
- On first message, create a `conversations/{cid}` document in Firestore.
- Each message (user + assistant) is saved as a `messages/{mid}` sub-document.
- On page load, fetch the most recent conversation for the authenticated user and render its messages.
- "New chat" button creates a new `conversations` document.

**Acceptance criteria:**
- User can type and send a message.
- Emergency red flags trigger an immediate EMERGENCY response without AI delay.
- Non-emergency messages return a formatted `TriageResponse` card.
- Messages persist across page refreshes.
- User can start a new conversation.
- Conversation list shows previous chats (title = first user message, truncated to 60 chars).

---

### 3. User Health Profile

**What it does:** Stores the user's health background. Passed to the AI triage function to personalise responses.

**Fields:**

| Field | Type | Notes |
|-------|------|-------|
| Full name | string | Pre-filled from registration |
| Age | number | |
| Gender | enum | `male` / `female` / `other` |
| Blood group | enum | A+, A−, B+, B−, AB+, AB−, O+, O− |
| Nigerian geo zone | enum | North Central, North East, North West, South East, South South, South West |
| Known conditions | string[] | Free text + suggestions (malaria, hypertension, diabetes, sickle cell, etc.) |
| Current medications | string[] | Free text |
| Allergies | string[] | Free text |

**Acceptance criteria:**
- Profile loads from `users/{uid}` on mount; shows saved values.
- User can edit and save. Firestore is updated on save.
- Unsaved changes prompt confirmation before navigating away.
- Profile data is passed to `triageSymptoms` on every chat message.

---

### 4. Health Tips

**What it does:** Surfaces relevant preventive health tips. Nigeria-contextualised (seasonal, common conditions).

**MVP implementation:** Static set of 10 tips (no dynamic personalisation). Tips are defined in the component file for MVP; personalisation is a v1.1 feature.

**Tip categories:** Malaria (rainy season), typhoid prevention, hypertension management, diabetes diet, pregnancy / antenatal, harmattan care, general hygiene.

**Read state:** Each tip has a read/unread state. When marked as read, the tip ID is saved to `users/{uid}.tipsRead[]` in Firestore so it persists across sessions.

**Acceptance criteria:**
- Tips load on page visit.
- Unread tips are visually distinct from read tips.
- Marking a tip as read updates Firestore and persists on reload.

---

## Architecture

```
Browser (Next.js 14 — all client components)
│
├── hooks/useAuth.ts ─────────── Firebase Auth (onAuthStateChanged)
│
├── app/auth/page.tsx ─────────── lib/firebase/auth.ts
│                                  └── Firebase Auth SDK
│
├── app/chat/page.tsx ─────────── lib/ai/triage.ts (mock → real AI later)
│                     │            └── checkEmergencyFlags()
│                     │            └── triageSymptoms()
│                     │
│                     └─────────── lib/firebase/db.ts
│                                  └── Firestore: conversations + messages
│
├── app/profile/page.tsx ──────── lib/firebase/db.ts
│                                  └── Firestore: users/{uid}
│
└── app/tips/page.tsx ─────────── lib/firebase/db.ts
                                   └── Firestore: users/{uid}.tipsRead
```

**Note on API routes:** MVP uses the Firebase client SDK directly from browser components. When a real AI provider is wired up in v1.1, the AI call must move to a Next.js API route (`app/api/triage/route.ts`) to keep the API key server-side and out of the browser bundle.

---

## Data Model (Firestore)

### `users/{uid}`

```typescript
interface UserDocument {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  dateOfBirth?: string;        // ISO YYYY-MM-DD; age is derived from it when present
  age?: string;                // legacy / fallback when no DOB
  gender?: "male" | "female" | "other";
  bloodGroup?: string;
  genotype?: "AA" | "AS" | "AC" | "SS" | "SC";
  state?: string;              // 36 states + FCT
  geopoliticalZone?: string;   // derived from state on save
  heightCm?: string;
  weightKg?: string;
  isPregnant?: boolean;
  pregnancyWeeks?: string;
  conditions: string[];
  medications: string[];
  allergies: string[];
  pastSurgeries: string[];
  familyHistory?: string[];
  smoking?: "never" | "former" | "current";
  alcohol?: "none" | "occasional" | "regular";
  emergencyContact?: { name: string; relationship: string; phone: string };
  insuranceProvider?: string;  // NHIA / HMO
  insuranceNumber?: string;
  preferredHospital?: string;
  tipsRead: string[];          // tip IDs marked as read
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### `users/{uid}/followUps/{conversationId}`

```typescript
interface FollowUpDocument {
  conversationId: string;
  urgency: "SELF_CARE" | "CLINIC_VISIT";   // EMERGENCY results cancel instead
  summary: string;              // triage summary shown on re-triage
  firstSymptom: string;         // user's first message, quoted in the check-in
  createdAt: Timestamp;
  dueAt: Timestamp;             // createdAt + 24h
  status: "pending" | "better" | "same" | "worse" | "dismissed";
  respondedAt?: Timestamp;
}
```

Shown by `AppLayout` on the next visit after `dueAt`. Included in data export and account deletion.

### `conversations/{cid}`

```typescript
interface ConversationDocument {
  id: string;
  uid: string;                 // must match request.auth.uid
  title: string;               // first user message, max 60 chars
  messageCount: number;
  lastMessageAt: Timestamp;
  createdAt: Timestamp;
}
```

### `conversations/{cid}/messages/{mid}`

```typescript
interface MessageDocument {
  id: string;
  role: "user" | "assistant";
  content: string;             // user: raw text | assistant: JSON.stringify(TriageResponse)
  urgencyLevel?: "SELF_CARE" | "CLINIC_VISIT" | "EMERGENCY";
  createdAt: Timestamp;
}
```

---

## AI Triage Interface Contract

**File:** `lib/ai/triage.ts`

This file owns all triage logic. Its exported interface must not change between the mock and real implementations — only the internals change.

```typescript
// types/index.ts
export type UrgencyLevel = "SELF_CARE" | "CLINIC_VISIT" | "EMERGENCY";

export interface TriageResponse {
  summary: string;
  possible_causes: string[];
  questions_to_ask: string[];
  urgency_level: UrgencyLevel;
  recommended_action: string[];
  warnings: string[];
  disclaimer: string;
}

export interface UserProfile {
  age?: number;
  gender?: string;
  bloodGroup?: string;
  geoZone?: string;
  conditions: string[];
  medications: string[];
  allergies: string[];
}

// lib/ai/triage.ts
export function checkEmergencyFlags(message: string): boolean;

export async function triageSymptoms(
  userMessage: string,
  conversationHistory: { role: "user" | "assistant"; content: string }[],
  userProfile?: UserProfile
): Promise<TriageResponse>;
```

**Usage pattern in `app/chat/page.tsx`:**
```typescript
const isEmergency = checkEmergencyFlags(userMessage);
const response = isEmergency
  ? EMERGENCY_RESPONSE   // hardcoded, no AI call
  : await triageSymptoms(userMessage, history, profile);
```

---

## Firebase Setup

### Step 1 — Create project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it `care4me-production`
3. Enable Google Analytics: optional (can skip for MVP)

### Step 2 — Enable Authentication

1. Left nav → **Build → Authentication**
2. Click **Get started**
3. **Sign-in method** tab → enable **Email/Password**

### Step 3 — Enable Firestore

1. Left nav → **Build → Firestore Database**
2. Click **Create database**
3. Choose **Start in production mode**
4. Region: **`europe-west1`** (closest to Nigeria with low latency)

### Step 4 — Firestore security rules

Replace the default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }

    match /conversations/{cid} {
      allow read, write: if request.auth != null
        && resource.data.uid == request.auth.uid;

      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid;

      match /messages/{mid} {
        allow read, write: if request.auth != null
          && get(/databases/$(database)/documents/conversations/$(cid)).data.uid
             == request.auth.uid;
      }
    }
  }
}
```

### Step 5 — Get web app config

1. Project Settings (gear icon) → **Your apps** → click **</>** (web)
2. Register the app, name it `care4me-web`
3. Copy the `firebaseConfig` object values into `.env.local`

---

## Environment Variables

### `.env.local` (never commit — add to `.gitignore`)

```
NEXT_PUBLIC_FIREBASE_API_KEY=your_value_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_value_here
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_value_here
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_value_here
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_value_here
NEXT_PUBLIC_FIREBASE_APP_ID=your_value_here
```

### `.env.example` (create this file and commit it)

Copy `.env.local`, remove all values, and commit it so teammates know what variables are required:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

---

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) → import the repo.
3. Framework preset is auto-detected as **Next.js**.
4. Add all environment variables from `.env.local` in the Vercel dashboard.
5. Click **Deploy**.

**Custom domain:** Configure in Vercel → Project → Settings → Domains.

**Environment variable sync:** Any time `.env.local` changes locally, update the matching variables in the Vercel dashboard and redeploy.

---

## Development workflow

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev       # → http://localhost:3000

# Type-check
npx tsc --noEmit

# Build for production
npm run build
```

---

## Out of scope for MVP

These features are intentionally excluded. Do not implement them until the MVP is shipped and validated.

| Feature | Target version |
|---------|---------------|
| Voice input / text-to-speech | v1.1 |
| Real AI provider (Claude / GPT-4o) | v1.1 |
| Dynamic / personalised tips | v1.1 |
| Google / Apple social login | v1.2 |
| Push notifications | v1.2 |
| Conversation search | v1.2 |
| Admin analytics dashboard | v2.0 |
| Offline support (PWA) | v2.0 |
| Pidgin English / Hausa support | v2.0 |
| Telemedicine / doctor booking | v2.0 |

---

## Post-MVP Roadmap

### v1.1 — Real AI + Voice
- Wire up real AI provider (Claude or GPT-4o) via a Next.js API route to keep API keys server-side.
- Implement `checkEmergencyFlags` more robustly (semantic matching, not just keyword).
- Add voice input (Web Speech API `SpeechRecognition`) and TTS playback (`speechSynthesis`).
- Personalise tips by user profile (conditions) and Nigerian season (rainy vs. harmattan).

### v1.2 — Growth features
- Google and Apple social login.
- Push notifications for weekly health tips (Firebase Cloud Messaging).
- Conversation search and filtering.

### v2.0 — Platform
- Admin dashboard for aggregated (anonymised) health trend analytics.
- Offline-first PWA (service worker + IndexedDB cache).
- Multi-language: Pidgin English, Hausa, Yoruba, Igbo.
- Telemedicine integration: book a doctor directly from a `CLINIC_VISIT` response.

---

## Legal and compliance

- **NDPR (Nigeria Data Protection Regulation):** Consent checkbox on registration is mandatory. Do not store health data in localStorage. All data in Firestore (AES-256 encrypted at rest by Google).
- **Medical disclaimer:** Every AI response includes a disclaimer. Care4Me is not a substitute for professional medical advice.
- **Emergency escalation:** Every `EMERGENCY` response displays the Nigerian emergency number **112**.
