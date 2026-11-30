import { STATES, zoneForState } from "@/lib/nigeria";

describe("zoneForState", () => {
  it("covers 36 states plus FCT", () => {
    expect(STATES).toHaveLength(37);
  });

  it("maps states to their geopolitical zone", () => {
    expect(zoneForState("Lagos")).toBe("South West");
    expect(zoneForState("Kano")).toBe("North West");
    expect(zoneForState("FCT")).toBe("North Central");
    expect(zoneForState("Rivers")).toBe("South South");
    expect(zoneForState("Enugu")).toBe("South East");
    expect(zoneForState("Borno")).toBe("North East");
  });

  it("returns undefined for missing or unknown states", () => {
    expect(zoneForState(undefined)).toBeUndefined();
    expect(zoneForState("Atlantis")).toBeUndefined();
  });
});
