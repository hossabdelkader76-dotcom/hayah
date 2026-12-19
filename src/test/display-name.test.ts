import { describe, expect, it } from "vitest";
import { displayName, displaySpecialty } from "@/lib/display-name";

describe("displayName", () => {
  it("shows the Arabic name in Arabic mode", () => {
    expect(displayName("د. منى عبد الرحمن", "Dr. Mona Abdel Rahman", "ar")).toBe(
      "د. منى عبد الرحمن",
    );
  });

  it("shows name_en in English mode", () => {
    expect(displayName("د. منى عبد الرحمن", "Dr. Mona Abdel Rahman", "en")).toBe(
      "Dr. Mona Abdel Rahman",
    );
  });

  it("falls back to the known seeded-name map before migration 0004 runs", () => {
    expect(displayName("دعاء إبراهيم", null, "en")).toBe("Doaa Ibrahim");
    expect(displayName("ياسمين حسن", undefined, "en")).toBe("Yasmine Hassan");
  });

  it("falls back to the stored name when no English name exists", () => {
    expect(displayName("test1", null, "en")).toBe("test1");
    expect(displayName(null, null, "en")).toBe("");
  });
});

describe("displaySpecialty", () => {
  const t = (v: string) => (v === "نساء وتوليد" ? "Obstetrics & Gynecology" : v);

  it("shows the stored specialty in Arabic mode", () => {
    expect(displaySpecialty("نساء وتوليد", "OB/GYN", "ar", (v) => v)).toBe("نساء وتوليد");
  });

  it("prefers specialty_en in English mode", () => {
    expect(displaySpecialty("نساء وتوليد", "OB/GYN consultant", "en", t)).toBe("OB/GYN consultant");
  });

  it("falls back to known-vocabulary translation, then free text as entered", () => {
    expect(displaySpecialty("نساء وتوليد", null, "en", t)).toBe("Obstetrics & Gynecology");
    expect(displaySpecialty("جراحة مناظير متقدمة", null, "en", t)).toBe("جراحة مناظير متقدمة");
  });
});
