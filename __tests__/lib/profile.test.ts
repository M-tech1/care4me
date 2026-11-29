import { ageFromDob, displayAge } from "@/lib/profile";

const today = new Date("2026-11-30T12:00:00");

describe("ageFromDob", () => {
  it("counts completed years only", () => {
    expect(ageFromDob("1997-12-01", today)).toBe(28);
    expect(ageFromDob("1997-11-30", today)).toBe(29);
  });

  it("rejects invalid and future dates", () => {
    expect(ageFromDob("not-a-date", today)).toBeUndefined();
    expect(ageFromDob("2030-01-01", today)).toBeUndefined();
    expect(ageFromDob(undefined, today)).toBeUndefined();
  });
});

describe("displayAge", () => {
  it("prefers date of birth, falls back to stored age", () => {
    expect(displayAge({ dateOfBirth: "1997-11-30", age: "40" }, today)).toBe("29");
    expect(displayAge({ age: "40" }, today)).toBe("40");
    expect(displayAge({}, today)).toBeUndefined();
  });
});
