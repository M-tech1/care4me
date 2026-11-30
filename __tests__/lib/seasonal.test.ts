import { getSeasonalRisks, SEASONAL_RISKS } from "@/lib/health/seasonal";

const ids = (d: string, s?: string) => getSeasonalRisks(new Date(d), s).map(r => r.risk.id);
const levelOf = (d: string, s: string, id: string) => getSeasonalRisks(new Date(d), s).find(r => r.risk.id === id)?.level;

describe("getSeasonalRisks", () => {
  it("raises Lassa fever to high in hotspot states during dry season", () => {
    expect(ids("2026-01-15T12:00:00", "Edo")).toEqual(expect.arrayContaining(["lassa", "harmattan"]));
    expect(levelOf("2026-01-15T12:00:00", "Edo", "lassa")).toBe("high");
    expect(levelOf("2026-03-10T12:00:00", "Kano", "lassa")).toBe("elevated");
  });

  it("applies northern-only risks to northern states", () => {
    expect(ids("2026-03-10T12:00:00", "Kano")).toEqual(expect.arrayContaining(["meningitis", "heat", "lassa"]));
    expect(ids("2026-07-01T12:00:00", "Lagos")).toEqual(expect.arrayContaining(["malaria", "cholera"]));
    expect(ids("2026-07-01T12:00:00", "Lagos")).not.toContain("meningitis");
  });

  it("wraps across the year boundary", () => {
    expect(ids("2026-12-31T12:00:00", "Sokoto")).toContain("meningitis");
  });

  it("returns only nationwide risks without a state", () => {
    expect(ids("2026-01-15T12:00:00")).not.toContain("meningitis");
    expect(ids("2026-01-15T12:00:00")).toContain("harmattan");
  });

  it("sorts high-level risks first", () => {
    expect(getSeasonalRisks(new Date("2026-07-01T12:00:00"), "Lagos")[0].level).toBe("high");
  });

  it("never claims an outbreak", () => {
    for (const r of SEASONAL_RISKS) {
      expect(`${r.title} ${r.message}`.toLowerCase()).not.toContain("outbreak in your area");
    }
  });
});
