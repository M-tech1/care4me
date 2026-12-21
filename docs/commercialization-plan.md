# Care4Me — Commercialization Plan (draft, 2026-12-15)

Status: ideas parked for later. No customer conversations have happened yet.

## Recommendation
Lead with **B2B2C (HMOs + employers)**, add a **thin consumer paid layer**, and **validate before building more**.

Why: Nigerian consumers rarely pay upfront for AI health advice (free alternatives: chemist, relatives; subscription distrust). HMOs and employers already pay for care and lose money on avoidable visits and late presentations. Triage, follow-ups and clinic summaries address that directly.

## Phase 0 — Validate (2–3 weeks, near-zero code)
- ~10 conversations: 3–4 HMO medical directors/product leads, 2–3 HR leads at mid-size companies, 2–3 clinic owners, 2 community pharmacists.
- Ask about their most expensive avoidable visits and how they decide who needs care. Don't pitch features.
- Get 20–50 real users; add lightweight analytics (urgency distribution, follow-up completion).

## Phase 1 — Credibility
- **Clinical safety eval:** ~100 doctor-reviewed test cases with expected urgency; run against triage on every release. Target headline: "X% agreement with doctors, 0 missed emergencies."
- **Clinical advisor:** one MDCN-registered doctor (equity or small retainer).
- **Compliance:** register with the NDPC (Nigeria Data Protection Act 2023); one-page data protection summary.

## Phase 2 — Value-adding, monetizable features (in order)
1. **WhatsApp channel:** same triage API, much less friction.
2. **Doctor handoff:** on `CLINIC_VISIT`, paid teleconsult with a partner doctor (₦2,000–5,000), clinic summary PDF sent ahead; revenue share.
3. **Family profiles:** children and elderly parents under one account; premium tier.
4. **Org dashboard:** anonymized urgency mix, top symptoms, seasonal trends, follow-up outcomes. The thing HMOs/employers are invoiced for.

## Phase 3 — Pricing hypotheses (to test in validation, not researched)
- HMO/employer: ~₦100–300 per member per month, or a 3-month discounted pilot.
- Consumer: free triage; paid consults; optional Family plan ~₦1,500/month.
- Pharmacies (later): verified listings or referral fees.

## Usage-based pricing: decided against per-token billing
Don't charge consumers per AI token:
- **Safety:** running out of credit mid-conversation leads users to stop or under-describe symptoms, and red flags get missed.
- **Unclear unit:** users don't understand tokens; they understand "consultations".
- **Economics:** per-message AI cost is tiny, and payment providers' fixed per-transaction fees make micro top-ups lose money.
- **Misaligned with the HMO pitch:** the value we sell is early, frequent checking, and per-message pricing discourages it.

Instead: free triage with a fair-use cap; charge for things people understand (doctor consults, Family plan, premium extras). If usage-based is wanted, sell credit bundles in "consultations" (one consultation = one whole triage conversation), with emergencies always excluded. Control costs internally: cap conversation length, route simple cases to cheaper models, track AI cost per conversation.

## Tiered plans
**Rule: tiers decide convenience and extras, never safety.** Free users get the same triage quality and emergency handling as paid users.

**Never paywalled:**
- Emergency detection and the "call 112" response
- The urgency level and warning signs in every triage response
- A minimum amount of triage (the free cap must cover a normal sick day)
- Access to a user's own past records (data protection)

**Example tiers** (prices are hypotheses to test):

| | **Free** | **Plus** (~₦1,000/mo) | **Family** (~₦2,500/mo) |
|---|---|---|---|
| Triage | 5 conversations/day | Unlimited (fair use) | Unlimited, up to 5 profiles |
| Emergency detection | ✅ always | ✅ | ✅ |
| Follow-up check-ins | ✅ | ✅ | ✅ for all profiles |
| Clinic summary PDF | Basic | Full, with history | Full, per profile |
| Conversation history | 30 days | Unlimited | Unlimited |
| Doctor consult | Pay per consult | Discounted | Discounted |
| Child and elderly profiles | ❌ | ❌ | ✅ |

The HMO/employer plan sits above this as a separate contract; their members get Plus or Family through it.

**Implementation rules:**
1. The upgrade prompt never appears during a health worry. At the free cap, show a gentle notice, keep the conversation going, and include warning signs and "if this gets worse, call 112". Never block the user outright.
2. Start with manual monthly renewal through Paystack or Flutterwave (one-off payments); add bank transfer or USSD payment later. Card auto-renewal is less common in Nigeria.

**Code impact (estimate: a few days):** `plan` field on `users/{uid}`, usage counter, cap check enforced server-side in `/api/triage`, pricing page, Paystack payment flow.

## Skip for now
USSD/offline, more standalone features (medicine check, tips: good for marketing, not revenue), fundraising before a signed pilot.

## Immediate next actions
1. List 10 target organizations and contacts.
2. Build the clinical eval set and its runner.
3. Add lightweight usage analytics.
