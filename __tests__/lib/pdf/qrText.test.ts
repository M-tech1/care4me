import { buildProfileQrText, buildSummaryQrText, QR_CHAR_BUDGET } from "@/lib/pdf/qrText";
import { baseProfile, fullProfile, clinicResponse } from "./fixtures";

const now = new Date("2026-11-30T10:00:00");

describe("buildProfileQrText", () => {
  it("lists present fields and skips empty ones", () => {
    const q = buildProfileQrText(baseProfile, now);
    expect(q.startsWith("CARE4ME PATIENT PROFILE")).toBe(true);
    expect(q).toContain("Allergies: Penicillin");
    expect(q).not.toContain("undefined");
    expect(q).not.toContain("Conditions:");
    expect(q.endsWith("AI-generated. Not a diagnosis.")).toBe(true);
  });

  it("never includes the email address", () => {
    expect(buildProfileQrText(fullProfile, now)).not.toContain("ada@example.ng");
  });
});

describe("buildSummaryQrText", () => {
  it("stays within budget and keeps high-priority sections", () => {
    const q = buildSummaryQrText({
      profile: { ...baseProfile, medications: Array(40).fill("Amlodipine 10mg daily") },
      response: { ...clinicResponse, summary: "x".repeat(3000) },
      symptoms: ["fever"],
      generatedAt: now,
    });
    expect(q.length).toBeLessThanOrEqual(QR_CHAR_BUDGET);
    expect(q).toContain("Allergies: Penicillin");
    expect(q).toContain("Urgency:");
    expect(q.endsWith("AI-generated. Not a diagnosis.")).toBe(true);
  });

  it("works without a profile", () => {
    const q = buildSummaryQrText({ profile: null, response: clinicResponse, symptoms: ["fever and headache"], generatedAt: now });
    expect(q.startsWith("CARE4ME TRIAGE SUMMARY")).toBe(true);
    expect(q).toContain("Symptoms: fever and headache");
    expect(q).toContain("Urgency: CLINIC VISIT");
    expect(q).not.toContain("undefined");
  });
});
