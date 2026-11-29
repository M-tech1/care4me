# Clinic-Ready Care Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an expanded health profile with a PDF download, a clinic summary PDF with QR code, in-app follow-up check-ins, seasonal health alerts and a fake-medicine check to Care4Me.

**Architecture:** Pure logic (state→zone, age, QR text, seasonal selection, follow-up rules) lives in `lib/` with Jest tests. PDFs are built client-side with jsPDF, and the QR is drawn as vector squares from `qrcode`'s module matrix (no canvas). Follow-ups are stored in `users/{uid}/followUps/{conversationId}` and shown by `AppLayout`. Seasonal risks and medicine guidance are static data files.

**Tech Stack:** Next.js 14 App Router, TypeScript strict, Tailwind (theme-aware tokens), Firebase v12 client SDK, Jest + jsdom, `jspdf`, `qrcode`.

**Spec:** `docs/superpowers/specs/2026-11-30-clinic-care-features-design.md`

## Global Constraints

- Every page is `"use client"`; no `any`; `interface` for objects, `type` for unions; named exports from `lib/`.
- Tailwind tokens only, and they must work in both themes: use `bg-veil/*` and `border-veil/*`, never `bg-white/*` or `border-white/*`. No hex values in components.
- No new UI libraries. The only new deps are `jspdf`, `qrcode` and `@types/qrcode` (dev), loaded via dynamic `import()` inside download functions.
- No health data in localStorage, URLs (except an opaque follow-up id) or any third party. The QR exists only inside the downloaded PDF.
- `ClinicalContext` (sent to the AI) must never include name, email, phone, emergency contact, insurance or preferred hospital.
- EMERGENCY responses must not gain extra steps before the red banner; they never create follow-ups.
- QR text budget: `QR_CHAR_BUDGET = 1000` characters.
- Follow-up delay: `24 * 60 * 60 * 1000` ms. Applies to `SELF_CARE` and `CLINIC_VISIT` only.
- Seasonal copy always says "seasonal risk" and links to NCDC (`https://ncdc.gov.ng`); it never says "outbreak in your area".
- Tests live in `__tests__/**/*.test.ts(x)` (see `jest.config.js`). Run with `npx jest <path>`.
- Work on branch `feat/clinic-care`, not `main`. Commit only with the owner's go-ahead.

## Review Focus

1. **Legacy or sparse profiles** (no DOB, only `age`, `familyHistory` undefined, no profile at all): PDFs and QR text must omit empty fields, never print "undefined", and never throw. Tests in Task 2 and Task 3.
2. **Very long content** (10+ medications, long AI summaries): QR text stays ≤ 1000 chars, trimming lowest-priority sections first; PDF text wraps and adds pages instead of running off the page. Tests in Task 2 and Task 3.
3. **Non-WinAnsi characters** (emoji "⚠️", "₦", Yoruba/Igbo diacritics like "ẹ ọ ṣ", curly quotes): sanitised to readable ASCII-ish text, not garbled glyphs. Test in Task 2.
4. **EMERGENCY after an earlier SELF_CARE in the same conversation:** the pending follow-up must be cancelled, not shown later. Test in Task 4.
5. **Several due follow-ups:** show only the newest pending one; responded or dismissed ones never reappear. Test in Task 4.

---

### Task 1: Profile model, state→zone map, AI context

**Files:**
- Create: `lib/nigeria.ts`, `lib/profile.ts`
- Modify: `types/index.ts`, `lib/ai/triage.ts` (`toClinicalContext`), `app/api/triage/route.ts` (`buildSystemPrompt`), `app/profile/page.tsx`, `docs/MVP.md` (users schema)
- Test: `__tests__/lib/nigeria.test.ts`, `__tests__/lib/profile.test.ts`

**Interfaces:**
- Produces:
  - `types/index.ts`: `type Zone = "North Central" | "North East" | "North West" | "South East" | "South South" | "South West"`; `type Genotype = "AA" | "AS" | "AC" | "SS" | "SC"`; `type SmokingStatus = "never" | "former" | "current"`; `type AlcoholUse = "none" | "occasional" | "regular"`; `interface EmergencyContact { name: string; relationship: string; phone: string }`.
  - `UserProfile` gains these optional fields: `dateOfBirth?: string` (ISO `YYYY-MM-DD`), `state?: string`, `heightCm?: string`, `weightKg?: string`, `genotype?: Genotype`, `familyHistory?: string[]`, `smoking?: SmokingStatus`, `alcohol?: AlcoholUse`, `emergencyContact?: EmergencyContact`, `insuranceProvider?: string`, `insuranceNumber?: string`, `preferredHospital?: string`.
  - `ClinicalContext` picks those plus `"genotype" | "heightCm" | "weightKg" | "familyHistory" | "smoking" | "alcohol" | "state"`.
  - `lib/nigeria.ts`: `export const STATE_ZONES: Readonly<Record<string, Zone>>` (36 states + "FCT"), `export const STATES: string[]` (sorted keys), `export function zoneForState(state: string | undefined): Zone | undefined`.
  - `lib/profile.ts`: `export function ageFromDob(dob: string | undefined, today?: Date): number | undefined`, `export function displayAge(profile: Pick<UserProfile, "dateOfBirth" | "age">, today?: Date): string | undefined` (DOB-derived first, else `age`, else undefined).

- [ ] **Step 1: Write failing tests**

```ts
// __tests__/lib/nigeria.test.ts
expect(STATES).toHaveLength(37);
expect(zoneForState("Lagos")).toBe("South West");
expect(zoneForState("Kano")).toBe("North West");
expect(zoneForState("FCT")).toBe("North Central");
expect(zoneForState("Rivers")).toBe("South South");
expect(zoneForState("Enugu")).toBe("South East");
expect(zoneForState("Borno")).toBe("North East");
expect(zoneForState(undefined)).toBeUndefined();
expect(zoneForState("Atlantis")).toBeUndefined();

// __tests__/lib/profile.test.ts
const today = new Date("2026-11-30");
expect(ageFromDob("1997-12-01", today)).toBe(28);   // birthday tomorrow
expect(ageFromDob("1997-11-30", today)).toBe(29);   // birthday today
expect(ageFromDob("not-a-date", today)).toBeUndefined();
expect(ageFromDob("2030-01-01", today)).toBeUndefined(); // future DOB
expect(displayAge({ dateOfBirth: "1997-11-30", age: "40" }, today)).toBe("29");
expect(displayAge({ age: "40" }, today)).toBe("40");
expect(displayAge({}, today)).toBeUndefined();
```

- [ ] **Step 2: Run** `npx jest __tests__/lib` and expect FAIL (modules not found).
- [ ] **Step 3: Implement** the types, `lib/nigeria.ts` and `lib/profile.ts` as specified.
- [ ] **Step 4: Run** `npx jest __tests__/lib` and expect PASS.
- [ ] **Step 5: Update the AI context.** In `toClinicalContext`, add the new clinical fields and set `age: displayAge(profile)`. In `buildSystemPrompt`, add one line each for genotype, height/weight, family history, smoking, alcohol, and state (`- Location: {state} State, {zone}`). Don't add identity fields.
- [ ] **Step 6: Update the profile page.**
  - Add a DOB `<input type="date">` beside the age input (the age input stays for profiles without a DOB). Replace the Region select with a State select over `STATES`; on save, set `geopoliticalZone = zoneForState(state)`.
  - Add Genotype, Height (cm) and Weight (kg) to the personal section; Family History (`TagInput`), Smoking and Alcohol selects to the medical section.
  - Add two new cards in the existing card style: **Emergency Contact** (name, relationship, phone) and **Insurance & Care** (provider, member number, preferred hospital).
  - Extend `EMPTY_FORM` and the load mapping so missing fields default to `""` / `[]`.
- [ ] **Step 7: Verify.** Run `npx tsc --noEmit`, expecting no errors. Then save a profile in the dev server, reload, and check the values persist and the region is derived.
- [ ] **Step 8:** Update the `users` schema in `docs/MVP.md`. Commit `feat: expand health profile fields`.

---

### Task 2: PDF text utilities and QR text

**Files:**
- Create: `lib/pdf/text.ts`, `lib/pdf/qrText.ts`
- Modify: `types/index.ts`
- Test: `__tests__/lib/pdf/text.test.ts`, `__tests__/lib/pdf/qrText.test.ts`

**Interfaces:**
- Consumes: `displayAge` (Task 1), `UserProfile`, `TriageResponse`.
- Produces:
  - `types/index.ts`: `interface ClinicSummaryInput { profile: UserProfile | null; response: TriageResponse; symptoms: string[]; generatedAt: Date }`.
  - `lib/pdf/text.ts`: `export function sanitizePdfText(s: string): string`. NFD-normalise, strip combining marks, map ‘’→' “”→" –—→- …→... ₦→"NGN ", then drop any remaining char outside printable ASCII + `\n`, and collapse doubled spaces.
  - `lib/pdf/qrText.ts`: `export const QR_CHAR_BUDGET = 1000`; `export function buildProfileQrText(profile: UserProfile, now: Date): string`; `export function buildSummaryQrText(input: ClinicSummaryInput): string`.
  - Both QR builders output sanitised `Label: value` lines, skip empty fields, start with `CARE4ME PATIENT PROFILE` or `CARE4ME TRIAGE SUMMARY` plus the date, and end with `AI-generated. Not a diagnosis.`
  - Section priority, highest first: identity (name, age, sex, blood group, genotype) → allergies → medications → conditions → pregnancy → urgency → symptoms → summary → the rest. When over budget, drop or trim sections from the lowest priority up. The header and footer are always kept.

- [ ] **Step 1: Write failing tests**

```ts
expect(sanitizePdfText("⚠️ Call 112 — now")).toBe("Call 112 - now");
expect(sanitizePdfText("Ọ̀ṣun “state”")).toBe('Osun "state"');
expect(sanitizePdfText("₦5,000")).toBe("NGN 5,000");

const base: UserProfile = { uid: "u", fullName: "Ada Obi", email: "a@x.ng", conditions: [], allergies: ["Penicillin"], medications: ["Metformin"], pastSurgeries: [], tipsRead: [] };
const q = buildProfileQrText(base, new Date("2026-11-30"));
expect(q).toContain("Allergies: Penicillin");
expect(q).not.toContain("undefined");
expect(q).not.toContain("a@x.ng");               // email never in QR
expect(q.endsWith("AI-generated. Not a diagnosis.")).toBe(true);

const long = buildSummaryQrText({ profile: { ...base, medications: Array(40).fill("Amlodipine 10mg daily") }, response: { ...mockResponse, summary: "x".repeat(3000) }, symptoms: ["fever"], generatedAt: new Date() });
expect(long.length).toBeLessThanOrEqual(QR_CHAR_BUDGET);
expect(long).toContain("Allergies: Penicillin");   // high priority survives
expect(long).toContain("Urgency:");

const noProfile = buildSummaryQrText({ profile: null, response: mockResponse, symptoms: ["fever and headache"], generatedAt: new Date() });
expect(noProfile).toContain("Symptoms: fever and headache");
```

(`mockResponse` is a `CLINIC_VISIT` `TriageResponse` fixture defined in the test file.)

- [ ] **Step 2: Run** `npx jest __tests__/lib/pdf` and expect FAIL.
- [ ] **Step 3: Implement** `sanitizePdfText`, `buildProfileQrText` and `buildSummaryQrText`.
- [ ] **Step 4: Run** `npx jest __tests__/lib/pdf` and expect PASS.
- [ ] **Step 5: Commit** `feat: pdf text sanitising and QR text builders`.

---

### Task 3: PDF documents and download buttons

**Files:**
- Create: `lib/pdf/document.ts`, `lib/pdf/profilePdf.ts`, `lib/pdf/clinicSummary.ts`
- Modify: `package.json` (deps), `app/profile/page.tsx`, `app/chat/page.tsx` (`ResponseCard` + `ChatPage`)
- Test: `__tests__/lib/pdf/documents.test.ts`

**Interfaces:**
- Consumes: Task 2's `sanitizePdfText`, `buildProfileQrText`, `buildSummaryQrText`, `ClinicSummaryInput`; Task 1's `displayAge`.
- Produces:
  - `lib/pdf/document.ts`: `export interface PdfWriter { heading(text: string): void; row(label: string, value: string | undefined): void; paragraph(text: string): void; list(items: string[]): void; banner(text: string, tone: "emergency" | "clinic" | "self"): void; qr(text: string): Promise<void>; finish(): jsPDF }` and `export async function createPdfWriter(title: string, generatedAt: Date): Promise<PdfWriter>`.
    - A4 portrait, 15 mm margins, white page, dark text. Every string goes through `sanitizePdfText`. `row` skips empty values.
    - Automatic page break when the cursor passes the bottom margin. The footer disclaimer goes on every page: "Generated by Care4Me. AI-assisted guidance, not a medical diagnosis."
    - `qr` uses `QRCode.create(text, { errorCorrectionLevel: "L" })` and draws each dark module with `doc.rect(..., "F")`, about 45 mm square.
  - `lib/pdf/profilePdf.ts`: `export async function buildProfilePdf(profile: UserProfile, now: Date): Promise<jsPDF>` and `export async function downloadProfilePdf(profile: UserProfile): Promise<void>`, which saves `Care4Me-Profile-YYYY-MM-DD.pdf`.
  - `lib/pdf/clinicSummary.ts`: `export async function buildClinicSummaryPdf(input: ClinicSummaryInput): Promise<jsPDF>` and `export async function downloadClinicSummary(input: ClinicSummaryInput): Promise<void>`, which saves `Care4Me-Clinic-Summary-YYYY-MM-DD.pdf`.
  - Clinic summary section order:
    1. Urgency banner
    2. Patient (name, age, sex, blood group, genotype, pregnancy)
    3. Allergies, medications, conditions, past surgeries, family history
    4. Symptoms reported ("patient's own words")
    5. Care4Me assessment (summary, possible causes, warnings, recommended actions)
    6. Emergency contact and insurance
    7. QR
  - Profile PDF order: the same as the profile page sections, then the QR.

- [ ] **Step 1: Install** with `npm install jspdf qrcode` and `npm install -D @types/qrcode`.
- [ ] **Step 2: Write failing tests.** Read text with `doc.output()`; jsPDF writes text as `(…) Tj`, so `toContain` on the raw string works when compression is off (`new jsPDF({ compress: false })`).

```ts
const doc = await buildClinicSummaryPdf({ profile: fullProfile, response: emergencyResponse, symptoms: ["chest pain since morning"], generatedAt: new Date("2026-11-30T10:00:00") });
const raw = doc.output();
expect(raw).toContain("Penicillin");
expect(raw).toContain("chest pain since morning");
expect(raw).toContain("EMERGENCY");
expect(raw).not.toContain("undefined");

const sparse = await buildProfilePdf({ uid: "u", fullName: "Ada", email: "", conditions: [], allergies: [], medications: [], pastSurgeries: [], tipsRead: [] }, new Date());
expect(sparse.output()).not.toContain("undefined");

const long = await buildProfilePdf({ ...fullProfile, medications: Array(80).fill("Amlodipine 10mg once daily") }, new Date());
expect(long.getNumberOfPages()).toBeGreaterThan(1);
```

- [ ] **Step 3: Run** `npx jest __tests__/lib/pdf/documents.test.ts` and expect FAIL.
- [ ] **Step 4: Implement** `document.ts`, `profilePdf.ts` and `clinicSummary.ts`. `jspdf` and `qrcode` are imported with `await import(...)` inside `createPdfWriter`.
- [ ] **Step 5: Run** `npx jest __tests__/lib/pdf` and expect PASS.
- [ ] **Step 6: Add the buttons.**
  - Profile page: a "Download PDF" button (lucide `FileDown`) next to Save. It builds from the current saved form values, and shows a spinner while generating.
  - Chat: `ResponseCard` gets a prop `onDownloadSummary: () => Promise<void>` and renders a "Clinic summary (PDF)" button in the expanded area, above the disclaimer. On EMERGENCY it stays below the red banner.
  - `ChatPage` supplies the handler: `symptoms` = the contents of all user messages before that assistant message in `messages`; `profile` = the loaded `userProfile`.
- [ ] **Step 7: Verify.**
  - `npx tsc --noEmit` and `npx next build` pass, and the build output shows jspdf is not in the shared first-load chunk. `/chat` First Load JS must not grow by more than about 10 kB.
  - In the dev server, download both PDFs. Open them, and scan the QR with a phone camera: it shows the text.
- [ ] **Step 8: Commit** `feat: clinic summary and profile PDF downloads`.

---

### Task 4: Follow-up check-ins

**Files:**
- Create: `lib/followUps.ts`
- Modify: `types/index.ts`, `lib/firebase/db.ts`, `firestore.rules`, `components/layout/AppLayout.tsx`, `app/chat/page.tsx`, `docs/MVP.md`
- Test: `__tests__/lib/followUps.test.ts`

**Interfaces:**
- Produces:
  - `types/index.ts`: `type FollowUpStatus = "pending" | "better" | "same" | "worse" | "dismissed"`; `interface FollowUp { id: string; conversationId: string; urgency: UrgencyLevel; summary: string; firstSymptom: string; createdAt: Date; dueAt: Date; status: FollowUpStatus; respondedAt?: Date }`.
  - `lib/followUps.ts`:
    - `export const FOLLOW_UP_DELAY_MS = 86_400_000`
    - `export function followUpActionFor(urgency: UrgencyLevel): "upsert" | "cancel"` (EMERGENCY → "cancel")
    - `export function pickFollowUpToShow(list: FollowUp[], now: Date): FollowUp | null` (pending, `dueAt <= now`, newest `dueAt`)
    - `export function followUpPrompt(fu: FollowUp, now: Date): string` ("Yesterday" if 1 day ago, else "N days ago"; quotes `firstSymptom` truncated to 50 chars with "…")
    - `export function buildFollowUpMessage(fu: FollowUp, answer: "same" | "worse"): string`
  - `lib/firebase/db.ts`:
    - `upsertFollowUp(uid: string, input: { conversationId: string; urgency: UrgencyLevel; summary: string; firstSymptom: string }): Promise<void>`. The doc id is `conversationId`. It uses `setDoc`, resetting status to `"pending"` and `dueAt` to now + delay.
    - `cancelFollowUp(uid: string, conversationId: string): Promise<void>`, which sets `"dismissed"` only if the doc exists.
    - `getDueFollowUps(uid: string, now: Date): Promise<FollowUp[]>`. Query `where("dueAt", "<=", Timestamp.fromDate(now))` only, so no composite index is needed; filter `status` with `pickFollowUpToShow`.
    - `respondToFollowUp(uid: string, id: string, status: Exclude<FollowUpStatus, "pending">): Promise<void>`
    - `getFollowUp(uid: string, id: string): Promise<FollowUp | null>`

- [ ] **Step 1: Write failing tests**

```ts
expect(followUpActionFor("SELF_CARE")).toBe("upsert");
expect(followUpActionFor("CLINIC_VISIT")).toBe("upsert");
expect(followUpActionFor("EMERGENCY")).toBe("cancel");

const now = new Date("2026-11-30T12:00:00Z");
const mk = (id: string, dueAt: string, status: FollowUpStatus = "pending"): FollowUp => ({ id, conversationId: id, urgency: "SELF_CARE", summary: "s", firstSymptom: "fever and headache for 2 days", createdAt: new Date(dueAt), dueAt: new Date(dueAt), status });
expect(pickFollowUpToShow([mk("a", "2026-11-29T10:00:00Z"), mk("b", "2026-11-30T09:00:00Z")], now)?.id).toBe("b");
expect(pickFollowUpToShow([mk("a", "2026-11-30T09:00:00Z", "better"), mk("c", "2026-12-01T09:00:00Z")], now)).toBeNull();
expect(followUpPrompt({ ...mk("a", "2026-11-30T09:00:00Z"), createdAt: new Date("2026-11-29T09:00:00Z") }, now)).toContain("Yesterday");
expect(buildFollowUpMessage(mk("a", "2026-11-30T09:00:00Z"), "worse")).toMatch(/worse/i);
```

- [ ] **Step 2: Run** `npx jest __tests__/lib/followUps.test.ts` and expect FAIL.
- [ ] **Step 3: Implement** `lib/followUps.ts`.
- [ ] **Step 4: Run** the same test and expect PASS.
- [ ] **Step 5: Add the db helpers, rules and NDPR coverage.**
  - Add the db helpers as specified.
  - In `firestore.rules`, inside `match /users/{uid}`, add `match /followUps/{fid} { allow read, write: if request.auth != null && request.auth.uid == uid; }`.
  - `exportUserData` adds `followUps` (serialised).
  - `deleteAllUserData` deletes every `users/{uid}/followUps` doc before deleting `users/{uid}`.
- [ ] **Step 6: Wire up the chat.**
  - In `send`, after the assistant message is persisted and `conversationId` is set, call `upsertFollowUp` or `cancelFollowUp` according to `followUpActionFor`. Fire-and-forget with `.catch(console.error)`, like the existing `addMessage`. `firstSymptom` is the first user message of the conversation.
  - On mount, read `?followUp=` via `new URLSearchParams(window.location.search)` inside an effect, not `useSearchParams`, which would need a Suspense boundary for the static build. When it's present and `conversationId` is ready:
    1. Load it with `getFollowUp`.
    2. Insert an assistant message `Earlier assessment ({date}): {summary}`.
    3. Call `send(buildFollowUpMessage(fu, fu.status as "same" | "worse"))` once (guard with a ref).
    4. Strip the query string with `history.replaceState`.
- [ ] **Step 7: Add the check-in card to `AppLayout`.**
  - Once consent is `"ok"`, call `getDueFollowUps` and `pickFollowUpToShow`.
  - Render a dismissible glass card at the top of the content area (above `children`) with `followUpPrompt` and three buttons: Better / Same / Worse, plus a dismiss ×.
  - Better → `respondToFollowUp(…, "better")`, then show "Glad you're feeling better." for 3 s and hide.
  - Same/Worse → respond, then `router.push("/chat?followUp=" + id)`.
  - × → `"dismissed"`.
  - Co-locate it as `FollowUpCard` inside `AppLayout.tsx`.
- [ ] **Step 8: Verify.**
  - `npx tsc --noEmit` and `npx next build` pass.
  - Manually: create a follow-up, temporarily set its `dueAt` in the past via the Firebase console, reload `/tips`, and check the card shows. "Worse" must open chat with an auto-sent follow-up that gets a triage response.
  - Then send an emergency message in a conversation with a pending follow-up, and check its status becomes `dismissed`.
- [ ] **Step 9: Deploy and commit.** Deploy rules (`firebase deploy --only firestore:rules`) with the owner. Update the schema in `docs/MVP.md`. Commit `feat: follow-up check-ins after triage`.

---

### Task 5: Seasonal health alerts

**Files:**
- Create: `lib/health/seasonal.ts`
- Modify: `app/tips/page.tsx`, `app/chat/page.tsx`
- Test: `__tests__/lib/seasonal.test.ts`

**Interfaces:**
- Consumes: `Zone`, `zoneForState` (Task 1).
- Produces:
  - `export interface SeasonalRisk { id: string; title: string; months: number[]; zones: Zone[]; hotspotStates?: string[]; level: "elevated" | "high"; message: string; actions: string[] }`
  - `export interface ActiveRisk { risk: SeasonalRisk; level: "elevated" | "high" }`
  - `export const SEASONAL_RISKS: SeasonalRisk[]`
  - `export const NCDC_URL = "https://ncdc.gov.ng"`
  - `export function getSeasonalRisks(date: Date, state?: string): ActiveRisk[]`
    - The zone comes from `zoneForState(state)`. With no state, only risks covering all 6 zones are returned.
    - Hotspot states raise the level to `"high"`.
    - Results are sorted high first, then by title.
- Calendar values (months are 1–12):

| id | months | zones | level | hotspotStates |
|---|---|---|---|---|
| malaria | 4–10 | all 6 | high | none |
| lassa | 12,1,2,3,4 | all 6 | elevated | Edo, Ondo, Bauchi, Taraba, Ebonyi, Plateau |
| meningitis | 12,1–6 | North West, North East, North Central | high | none |
| cholera | 6–10 | all 6 | elevated | none |
| heat | 2–5 | North West, North East, North Central | elevated | none |
| harmattan | 11,12,1,2 | all 6 | elevated | none |

Copy: one short message and 2–3 actions each, plain language, with "seasonal risk" wording.

- [ ] **Step 1: Write failing tests**

```ts
const ids = (d: string, s?: string) => getSeasonalRisks(new Date(d), s).map(r => r.risk.id);
expect(ids("2026-01-15", "Edo")).toEqual(expect.arrayContaining(["lassa", "harmattan"]));
expect(getSeasonalRisks(new Date("2026-01-15"), "Edo").find(r => r.risk.id === "lassa")?.level).toBe("high");
expect(getSeasonalRisks(new Date("2026-03-10"), "Kano").find(r => r.risk.id === "lassa")?.level).toBe("elevated");
expect(ids("2026-03-10", "Kano")).toEqual(expect.arrayContaining(["meningitis", "heat", "lassa"]));
expect(ids("2026-07-01", "Lagos")).toEqual(expect.arrayContaining(["malaria", "cholera"]));
expect(ids("2026-07-01", "Lagos")).not.toContain("meningitis");
expect(ids("2026-12-31", "Sokoto")).toContain("meningitis");   // year-boundary month
expect(ids("2026-01-15")).not.toContain("meningitis");        // no state → national only
expect(getSeasonalRisks(new Date("2026-07-01"), "Lagos")[0].level).toBe("high"); // sorted
```

- [ ] **Step 2: Run** `npx jest __tests__/lib/seasonal.test.ts` and expect FAIL.
- [ ] **Step 3: Implement** `lib/health/seasonal.ts` with the table above. Use `date.getMonth() + 1`.
- [ ] **Step 4: Run** the same test and expect PASS.
- [ ] **Step 5: Add the UI.**
  - Tips page: a "This season in {state}" panel above the tips (or "This season in Nigeria" plus a link to `/profile` to add a state). It shows each active risk with a level chip (`text-red-400` for high, `text-amber-400` for elevated), the message, the actions, and the NCDC link.
  - Chat: a single-line banner under the header while `messages.length <= 1`, naming the top risk ("Seasonal risk: Lassa fever · tap for tips" → `/tips`).
  - Rewrite the malaria tip copy: drop "It is rainy season in Nigeria"; keep it season-neutral.
- [ ] **Step 6: Verify.** `npx tsc --noEmit` and `npx next build` pass; check both themes in the browser.
- [ ] **Step 7: Commit** `feat: seasonal health risk alerts`.

---

### Task 6: Medicine check page

**Files:**
- Create: `lib/health/medicines.ts`, `app/medicines/page.tsx`
- Modify: `components/layout/AppLayout.tsx` (desktop `NAV` and mobile drawer only, not the bottom bar), `app/tips/page.tsx`, `app/chat/page.tsx` (`ResponseCard` link)
- Test: `__tests__/lib/medicines.test.ts`

**Interfaces:**
- Produces in `lib/health/medicines.ts`:
  - `export const MAS_SHORT_CODE = "38353"`
  - `export const GREENBOOK_URL = "https://greenbook.nafdac.gov.ng"`
  - `export const NAFDAC_URL = "https://nafdac.gov.ng"`
  - `export const MAS_STEPS: string[]`
  - `export interface RedFlag { id: string; label: string }`
  - `export const RED_FLAGS: RedFlag[]` (at least: misspelt name or text; no NAFDAC number; expired or missing expiry; broken or resealed pack; no batch number; price far below normal; colour, shape or smell different from usual; bought from an unlicensed seller)
  - `export function medicineVerdict(checkedIds: string[]): "no-flags" | "do-not-use"`
  - Put a `// VERIFY before launch: …` comment on `MAS_SHORT_CODE` and the URLs (per the spec's "Facts to verify").

- [ ] **Step 1: Write failing tests**

```ts
expect(RED_FLAGS.length).toBeGreaterThanOrEqual(8);
expect(new Set(RED_FLAGS.map(f => f.id)).size).toBe(RED_FLAGS.length);
expect(medicineVerdict([])).toBe("no-flags");
expect(medicineVerdict([RED_FLAGS[0].id])).toBe("do-not-use");
expect(medicineVerdict(["unknown-id"])).toBe("no-flags");
```

- [ ] **Step 2: Run** `npx jest __tests__/lib/medicines.test.ts` and expect FAIL.
- [ ] **Step 3: Implement** `lib/health/medicines.ts`.
- [ ] **Step 4: Run** the same test and expect PASS.
- [ ] **Step 5: Build the page.** `app/medicines/page.tsx` in `AppLayout` has four glass cards:
  1. Scratch-code steps (shows `MAS_SHORT_CODE`)
  2. NAFDAC number + Greenbook link (opens in a new tab with `rel="noopener noreferrer"`)
  3. Red-flag checklist: checkbox state in `useState` only. A `do-not-use` verdict shows a red panel: "Don't take this medicine. Show it to a licensed pharmacist and report it to NAFDAC."
  4. Report a suspected fake (`NAFDAC_URL`)
- [ ] **Step 6: Add the links.**
  - Nav item `{ href: "/medicines", icon: Pill, label: "Medicine Check", sub: "Spot fake drugs" }` in the sidebar and drawer. The bottom bar maps a separate 4-item list.
  - Link from the tips page.
  - Link from non-emergency `ResponseCard`s: "Check your medicine is genuine →".
- [ ] **Step 7: Verify.** `npx tsc --noEmit`, `npx jest` (all suites) and `npx next build` pass; check `/medicines` in both themes at phone width.
- [ ] **Step 8:** Update CLAUDE.md's project structure with the new `lib/` folders and routes. Commit `feat: fake medicine check page`.
