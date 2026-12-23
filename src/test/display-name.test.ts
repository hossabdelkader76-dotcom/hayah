import { describe, expect, it } from "vitest";
import {
  displayDoctorName,
  displayName,
  displaySpecialty,
  doctorInitial,
} from "@/lib/display-name";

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

describe("displayDoctorName", () => {
  it("shows the full stored name in English mode when name_en is empty", () => {
    expect(displayDoctorName("Saif Mohammad Wael", null, "en")).toBe("Dr. Saif Mohammad Wael");
    expect(displayDoctorName("Saif Mohammad Wael", "", "en")).toBe("Dr. Saif Mohammad Wael");
    expect(displayDoctorName("neblo", "  ", "en")).toBe("Dr. neblo");
  });

  it("adds the Arabic title when the stored Arabic name has none", () => {
    expect(displayDoctorName("منى عبد الرحمن", null, "ar")).toBe("د. منى عبد الرحمن");
    expect(displayDoctorName("منى عبد الرحمن", null, "en")).toBe("Dr. Mona Abdel Rahman");
  });

  it("keeps an existing title and falls back across languages", () => {
    expect(displayDoctorName("د. منى عبد الرحمن", "Dr. Mona Abdel Rahman", "en")).toBe(
      "Dr. Mona Abdel Rahman",
    );
    expect(displayDoctorName("", "Dr. Sara Fouad", "ar")).toBe("Dr. Sara Fouad");
    expect(displayDoctorName(null, null, "en")).toBe("Department doctor");
    expect(displayDoctorName(null, null, "ar")).toBe("طبيب القسم");
  });

  it("derives the avatar initial from the full displayed name", () => {
    expect(doctorInitial("Saif Mohammad Wael", null, "en")).toBe("S");
    expect(doctorInitial("د. منى عبد الرحمن", null, "ar")).toBe("م");
    expect(doctorInitial(null, "Dr. Sara Fouad", "ar")).toBe("S");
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
