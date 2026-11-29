import { sanitizePdfText } from "@/lib/pdf/text";

describe("sanitizePdfText", () => {
  it("strips emoji and normalises dashes", () => {
    expect(sanitizePdfText("⚠️ Call 112 — now")).toBe("Call 112 - now");
  });

  it("removes diacritics and straightens quotes", () => {
    expect(sanitizePdfText("Ọ̀ṣun “state”")).toBe('Osun "state"');
  });

  it("spells out the naira sign", () => {
    expect(sanitizePdfText("₦5,000")).toBe("NGN 5,000");
  });

  it("keeps newlines", () => {
    expect(sanitizePdfText("a\nb")).toBe("a\nb");
  });
});
