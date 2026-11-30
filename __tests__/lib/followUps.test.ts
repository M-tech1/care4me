import { followUpActionFor, pickFollowUpToShow, followUpPrompt, buildFollowUpMessage, FOLLOW_UP_DELAY_MS } from "@/lib/followUps";
import type { FollowUp, FollowUpStatus } from "@/types";

const now = new Date("2026-11-30T12:00:00Z");

function mk(id: string, dueAt: string, status: FollowUpStatus = "pending", createdAt = dueAt): FollowUp {
  return {
    id,
    conversationId: id,
    urgency: "SELF_CARE",
    summary: "Likely a viral fever.",
    firstSymptom: "I have had fever and headache for 2 days and it is getting worse at night",
    createdAt: new Date(createdAt),
    dueAt: new Date(dueAt),
    status,
  };
}

describe("followUpActionFor", () => {
  it("schedules for non-emergencies and cancels on emergencies", () => {
    expect(followUpActionFor("SELF_CARE")).toBe("upsert");
    expect(followUpActionFor("CLINIC_VISIT")).toBe("upsert");
    expect(followUpActionFor("EMERGENCY")).toBe("cancel");
  });

  it("uses a 24 hour delay", () => {
    expect(FOLLOW_UP_DELAY_MS).toBe(86_400_000);
  });
});

describe("pickFollowUpToShow", () => {
  it("picks the newest due pending follow-up", () => {
    const picked = pickFollowUpToShow([mk("a", "2026-11-29T10:00:00Z"), mk("b", "2026-11-30T09:00:00Z")], now);
    expect(picked?.id).toBe("b");
  });

  it("ignores answered, dismissed and not-yet-due follow-ups", () => {
    expect(pickFollowUpToShow([
      mk("a", "2026-11-30T09:00:00Z", "better"),
      mk("b", "2026-11-30T09:00:00Z", "dismissed"),
      mk("c", "2026-12-01T09:00:00Z"),
    ], now)).toBeNull();
  });
});

describe("followUpPrompt", () => {
  it("says yesterday for a one-day-old triage and truncates the symptom", () => {
    const text = followUpPrompt(mk("a", "2026-11-30T09:00:00Z", "pending", "2026-11-29T09:00:00Z"), now);
    expect(text).toContain("Yesterday");
    expect(text).toContain("…");
    expect(text).not.toContain("getting worse at night");
  });

  it("counts days for older triages", () => {
    expect(followUpPrompt(mk("a", "2026-11-28T09:00:00Z", "pending", "2026-11-27T09:00:00Z"), now)).toContain("3 days ago");
  });
});

describe("buildFollowUpMessage", () => {
  it("describes the change and carries the earlier assessment", () => {
    const msg = buildFollowUpMessage(mk("a", "2026-11-30T09:00:00Z"), "worse");
    expect(msg).toMatch(/worse/i);
    expect(msg).toContain("Likely a viral fever.");
    expect(buildFollowUpMessage(mk("a", "2026-11-30T09:00:00Z"), "same")).toMatch(/not improved|same/i);
  });
});
