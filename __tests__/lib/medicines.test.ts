import { RED_FLAGS, medicineVerdict, MAS_STEPS, MAS_SHORT_CODE } from "@/lib/health/medicines";

describe("medicine check data", () => {
  it("has at least 8 uniquely identified red flags", () => {
    expect(RED_FLAGS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(RED_FLAGS.map(f => f.id)).size).toBe(RED_FLAGS.length);
  });

  it("mentions the MAS short code in the steps", () => {
    expect(MAS_STEPS.join(" ")).toContain(MAS_SHORT_CODE);
  });
});

describe("medicineVerdict", () => {
  it("flags any ticked red flag", () => {
    expect(medicineVerdict([])).toBe("no-flags");
    expect(medicineVerdict([RED_FLAGS[0].id])).toBe("do-not-use");
  });

  it("ignores unknown ids", () => {
    expect(medicineVerdict(["unknown-id"])).toBe("no-flags");
  });
});
