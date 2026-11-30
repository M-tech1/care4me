/** @jest-environment node */
import { buildClinicSummaryPdf } from "@/lib/pdf/clinicSummary";
import { buildProfilePdf } from "@/lib/pdf/profilePdf";
import { fullProfile, emergencyResponse } from "./fixtures";

const RAW = { compress: false };

describe("clinic summary PDF", () => {
  it("contains the patient's critical details, symptoms and urgency", async () => {
    const doc = await buildClinicSummaryPdf({
      profile: fullProfile,
      response: emergencyResponse,
      symptoms: ["chest pain since morning"],
      generatedAt: new Date("2026-11-30T10:00:00"),
    }, RAW);
    const raw = doc.output();
    expect(raw).toContain("Penicillin");
    expect(raw).toContain("chest pain since morning");
    expect(raw).toContain("EMERGENCY");
    expect(raw).toContain("Chidi Obi");
    expect(raw).not.toContain("undefined");
  });

  it("renders without a profile", async () => {
    const doc = await buildClinicSummaryPdf({ profile: null, response: emergencyResponse, symptoms: ["chest pain"], generatedAt: new Date() }, RAW);
    expect(doc.output()).not.toContain("undefined");
  });
});

describe("profile PDF", () => {
  it("handles a sparse legacy profile", async () => {
    const doc = await buildProfilePdf(
      { uid: "u", fullName: "Ada", email: "", conditions: [], allergies: [], medications: [], pastSurgeries: [], tipsRead: [] },
      new Date(),
      RAW,
    );
    expect(doc.output()).not.toContain("undefined");
  });

  it("paginates long content", async () => {
    const doc = await buildProfilePdf({ ...fullProfile, medications: Array(80).fill("Amlodipine 10mg once daily") }, new Date(), RAW);
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
  });
});
