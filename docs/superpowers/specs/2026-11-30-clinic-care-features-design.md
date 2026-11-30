# Clinic-ready care features — design

Date: 2026-11-30 · Status: awaiting approval

## Intent

Make Care4Me useful beyond the chat itself. Four additions turn a triage result into something the patient can act on safely in Nigeria's care system:

1. **Clinic summary**: a PDF (with QR code) that a patient hands to clinic staff.
2. **Expanded health profile + profile PDF**: the information a Nigerian clinic asks for at registration, downloadable as one document.
3. **Follow-up check-ins**: "How are you feeling now?" after a non-emergency triage, with re-triage if things got worse.
4. **Fake drug check**: guided steps to verify a medicine with NAFDAC tools.
5. **Seasonal health alerts**: risks that apply to the user's state at this time of year.

Guiding principle from the owner: **complete transparency with clinicians**. Summaries show everything relevant; no hide or redact toggles.

## Goals

- A patient can walk into a clinic with a single page that tells staff who they are, what they reported, what Care4Me assessed, and their allergies, medications, conditions and pregnancy status.
- The page works offline once downloaded (PDF file) and its QR code is readable by any phone camera with no app or internet.
- Users who got a SELF_CARE or CLINIC_VISIT result are prompted to report back, and worsening triggers a fresh triage.
- Users can check a medicine against NAFDAC tools and spot counterfeit red flags.
- Users see seasonal risks for their own state, not generic national copy.

## Non-goals

- No public or shareable links to health data. No new publicly readable data.
- No push, SMS or email reminders (would need a backend; out of scope for this round).
- No automatic NAFDAC verification (there is no public API).
- No live outbreak feed and no claims that an outbreak is currently active.
- No changes to the AI provider logic, beyond the extra clinical context fields.

## Anti-goals (failure even if it "works")

- An emergency user being delayed by a check-in, summary prompt or any extra step. EMERGENCY flows stay exactly as fast as today.
- Health data leaving the user's control: written to localStorage, encoded into a URL, or sent to a third party (the QR stays inside the PDF the user holds).
- Seasonal alerts reading as confirmed outbreaks, or stale alerts presented as current.
- The AI receiving identity data (name, phone, emergency contact, insurance numbers). The `ClinicalContext` boundary must hold.

## Constraints

- CLAUDE.md conventions: `"use client"` pages, TypeScript strict with no `any`, Tailwind tokens only (now theme-aware, so light and dark must both work), named exports from `lib/`, no new UI libraries.
- Firestore only for health data; NDPR export (`exportUserData`) and delete (`deleteAllUserData`) must cover any new collections.
- Firestore rules don't cascade to subcollections; any `users/{uid}/…` subcollection needs an explicit rule.
- New dependencies, approved: `jspdf` and `qrcode` (+ `@types/qrcode`). Both are loaded via dynamic `import()` only when a download is tapped.

## Approaches

### Clinic summary delivery
| Option | Trade-off |
|---|---|
| **A. PDF document** ✅ chosen | Private, works offline, easy to hand over or print. |
| B. Shareable link | Convenient, but makes health data readable by anyone with the link; needs expiry, rules and NDPR work. Rejected. |
| **C. QR containing the summary text** ✅ chosen, embedded in A | Nothing stored online; size-limited (~1,000 chars for reliable phone scanning). |

Owner picked **A + C**: a PDF that carries a QR code of the compact text version.

### PDF generation
| Option | Trade-off |
|---|---|
| **Real PDF file via jsPDF** ✅ chosen | One tap saves `*.pdf` to the phone, shareable on WhatsApp; adds ~300 KB, lazy-loaded. |
| Browser print dialog | No dependency, but most phone users don't know "Save as PDF" lives in the print menu. |

### Follow-up reminders (my call; flagged for review)
| Option | Trade-off |
|---|---|
| **In-app check-in on next visit** ✅ proposed | Works with the current client-only architecture; misses users who never return. |
| Push or SMS reminders | Reaches users who don't return, but needs Cloud Functions, FCM or an SMS provider, and a scheduler. Deferred. |

### Seasonal alerts data (my call; flagged for review)
| Option | Trade-off |
|---|---|
| **Curated seasonal calendar in code** ✅ proposed | Reliable, reviewable, offline; describes *seasonal risk*, not live outbreaks. Needs a yearly review. |
| Admin-managed Firestore collection | Updatable without deploys, but needs an admin UI or manual console editing. Later. |
| Live NCDC feed | No API exists; scraping is brittle. Rejected. |

## Design

### 1. Profile expansion

New optional fields on `UserProfile` (optional so existing documents stay valid):

| Field | Type | Notes |
|---|---|---|
| `dateOfBirth` | `string` (ISO date) | Age is derived from it; the existing `age` string remains the fallback for older profiles. |
| `state` | `string` | 36 states + FCT. `geopoliticalZone` is auto-set from the state on save (the zone select is replaced by a state select). |
| `heightCm`, `weightKg` | `string` | Free numeric input, like `age` today. |
| `genotype` | `"AA" \| "AS" \| "AC" \| "SS" \| "SC"` | |
| `familyHistory` | `string[]` | Tag input, like `conditions`. |
| `smoking`, `alcohol` | `"never" \| "former" \| "current"` / `"none" \| "occasional" \| "regular"` | |
| `emergencyContact` | `{ name; relationship; phone }` | |
| `insuranceProvider`, `insuranceNumber` | `string` | NHIA or HMO. |
| `preferredHospital` | `string` | Hospital or regular doctor. |

- Profile page gets new sections: **Emergency contact**, **Insurance & care** (and genotype, height, weight and lifestyle inside the existing personal and medical sections). The existing component style (`Select`, `TagInput`, glass cards) is reused.
- `ClinicalContext` adds: `genotype`, `heightCm`, `weightKg`, `familyHistory`, `smoking`, `alcohol`, `state`. `toClinicalContext` computes `age` from `dateOfBirth` when present. `buildSystemPrompt` in `app/api/triage/route.ts` gets matching lines.
- Never in `ClinicalContext`: name, email, phone, emergency contact, insurance, preferred hospital.
- A state → zone map lives in `lib/nigeria.ts` (pure data + `zoneForState`).

### 2. PDFs (`lib/pdf/`)

- `lib/pdf/document.ts`: shared jsPDF helpers (header with Care4Me title and date, section headings, label/value rows, wrapped text, footer disclaimer, page breaks), plus `downloadPdf(doc, filename)`.
- `lib/pdf/qrText.ts`: pure functions building the compact QR text, with truncation to a character budget (target ≤ 1,000 chars). Priority order when trimming: identity basics → allergies → medications → conditions → pregnancy → urgency → symptoms → summary.
- `lib/pdf/clinicSummary.ts`: `downloadClinicSummary({ profile, response, symptoms, date })`.
- `lib/pdf/profilePdf.ts`: `downloadProfilePdf(profile)`.
- `jspdf` and `qrcode` are imported dynamically inside the download functions.
- jsPDF's built-in Helvetica only supports WinAnsi characters: text is sanitised (strip emoji such as "⚠️", map curly quotes and dashes) before drawing.
- The PDFs are print-friendly (white background, dark text) regardless of the app theme.

**Clinic summary contents:** patient (name, age, sex, blood group, genotype, pregnancy and weeks), allergies, medications, conditions, past surgeries, family history; urgency level (prominent); symptoms reported (the user's messages in the current conversation, in their own words); Care4Me assessment (summary, possible causes, warnings, recommended actions); emergency contact and insurance (useful at reception); generated date/time; a disclaimer that it is AI-generated and not a diagnosis; the QR code.

**Profile PDF contents:** the full profile grouped as on the profile page, the QR code, date and disclaimer.

**Entry points:**
- Chat `ResponseCard`: a "Clinic summary (PDF)" button beside the existing controls. It uses the messages already in chat state plus the loaded `userProfile`, so no extra Firestore read is needed. It is shown for every urgency level; on EMERGENCY it sits below the red banner and never above it.
- Profile page: a "Download PDF" button next to Save.

### 3. Follow-up check-ins

- **Data:** `users/{uid}/followUps/{fid}`: `{ conversationId, urgency, summary, firstSymptom, createdAt, dueAt, status: "pending" | "better" | "same" | "worse" | "dismissed", respondedAt? }`.
- **Creation:** in `chat/page.tsx`, after a SELF_CARE or CLINIC_VISIT response is saved, create one follow-up per conversation, due **24 hours** later. A newer result in the same conversation updates it. EMERGENCY results never create follow-ups.
- **Surfacing:** `AppLayout` (already loads profile-related data on mount) queries pending follow-ups with `dueAt <= now`, newest first, and shows one dismissible card at the top of the content area: *"Yesterday you asked about 'fever and headache…'. How are you feeling now?"* with **Better / Same / Worse** and dismiss.
  - **Better** → status `better`, card closes with a short reassurance line.
  - **Same / Worse** → status saved, then navigate to `/chat?followUp={fid}`. The chat starts a new conversation seeded with the previous summary as context, and sends an automatic user message such as "Follow-up: my symptoms are worse since yesterday (previously: …)". This goes through `checkEmergencyFlags` and then triage, like any message.
- **Helpers in `lib/firebase/db.ts`:** `upsertFollowUp`, `getDueFollowUps`, `respondToFollowUp`, `getFollowUp`.
- **Rules:** add `match /users/{uid}/followUps/{fid}` restricted to the owner.
- **NDPR:** `exportUserData` includes follow-ups; `deleteAllUserData` deletes them before deleting the user document.
- **Index:** the query on `status == "pending"` + `dueAt <=` may need a composite index; document it in `firestore.indexes.json` if one is needed.

### 4. Fake drug check

- New page `app/medicines/page.tsx` (inside `AppLayout`), plus a nav item **"Medicine check"** in the desktop sidebar and mobile drawer. The mobile bottom bar keeps its current 4 items; the tips page and the chat result card link to it.
- Content (static, in `lib/health/medicines.ts`):
  1. **Scratch-code check (NAFDAC MAS):** scratch the panel and send the PIN by SMS to the number on the pack (commonly 38353); the reply says whether the product is genuine.
  2. **NAFDAC registration number:** check the pack shows one, and look it up on the NAFDAC Greenbook (link).
  3. **Packaging red-flag checklist:** interactive checkboxes, kept in component state only and not stored. Examples: spelling errors, a missing or expired date, a broken seal, an unusual price, colour or shape changes, no batch number. Ticking ≥ 1 shows "Don't take it. Ask a pharmacist / report to NAFDAC".
  4. **Report a suspected fake:** NAFDAC contact details and the advice to buy from licensed pharmacies.
- No data is saved and nothing is sent anywhere.

### 5. Seasonal health alerts

- **Data:** `lib/health/seasonal.ts`: `SeasonalRisk { id, title, months: number[], zones: Zone[], states?: string[], level: "elevated" | "high", message, actions: string[] }` and a pure `getSeasonalRisks(date, state?, zone?)`.
- **Initial calendar** (owner or clinician to review the wording):
  - Malaria: rainy season, nationwide.
  - Lassa fever: dry season (about Dec–Apr), higher in known hotspot states.
  - Cerebrospinal meningitis: dry season (about Dec–Jun), northern "meningitis belt" states.
  - Cholera and diarrhoeal disease: rainy season, especially flood-prone areas.
  - Heat and dehydration: hot season (about Feb–May), northern zones.
  - Harmattan respiratory and dry-skin issues: about Nov–Feb.
- **Surfacing:**
  - Tips page: a "This season in {state}" panel at the top.
  - Chat: a compact one-line banner under the header on a fresh conversation.
  - No state set → a prompt to add the state in the profile; national risks only.
- **Wording:** always "seasonal risk", with a link to NCDC for current situation reports; never "outbreak in your area".
- **Fix:** the existing malaria tip's "It is rainy season" copy becomes season-neutral.

### Implementation order

1. Profile fields + state map + `ClinicalContext` (others depend on it)
2. PDFs: shared layout, profile PDF, clinic summary
3. Follow-up check-ins (+ rules, export/delete)
4. Seasonal alerts
5. Medicine check

### Testing

- Jest unit tests for the pure logic: `zoneForState`, age from DOB, QR text building and truncation priority, text sanitising, `getSeasonalRisks` across month and state boundaries, follow-up due logic.
- `tsc --noEmit` and `next build` must pass.
- Manual check in the browser: both themes, both PDFs open on a phone and the QR scans, the follow-up flow end to end.

## Calls I made (please check)

1. In-app check-ins only, due 24 h after a SELF_CARE or CLINIC_VISIT result; no push or SMS.
2. Same/Worse auto-starts a new triage seeded with the previous summary.
3. A curated seasonal calendar in code, labelled as risk, not outbreak.
4. Medicine check as its own page in the sidebar (not the mobile bottom bar).
5. The state select replaces the region select; the region is derived from it.
6. The clinic summary includes the emergency contact and insurance (reception uses them).

## Facts to verify before launch

- The NAFDAC MAS SMS short code and current reply format.
- The NAFDAC Greenbook URL and the official reporting phone and email.
- Lassa and meningitis hotspot state lists and month ranges (NCDC sources).

## Left to the builder

PDF typography and spacing, exact copy for cards and banners, icon choices, Firestore index details, and the component split within each page (co-located per CLAUDE.md).
