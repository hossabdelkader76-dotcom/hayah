import { describe, expect, it } from "vitest";
import { validateScheduleEntry } from "@/lib/doctor-schedule";
import type { ScheduleSlot } from "@/lib/clinic-data";

const existing: ScheduleSlot[] = [
  { id: "s1", day: "السبت", from: "10:00", to: "16:00" },
  { id: "s2", day: "الاثنين", from: "10:00", to: "16:00" },
];

describe("validateScheduleEntry", () => {
  it("accepts a valid entry on a free day", () => {
    expect(validateScheduleEntry({ day: "الأربعاء", from: "12:00", to: "18:00" }, existing)).toBeNull();
  });

  it("accepts a second non-overlapping shift on the same day", () => {
    expect(validateScheduleEntry({ day: "السبت", from: "17:00", to: "20:00" }, existing)).toBeNull();
    expect(validateScheduleEntry({ day: "السبت", from: "16:00", to: "18:00" }, existing)).toBeNull();
  });

  it("rejects end at or before start", () => {
    expect(validateScheduleEntry({ day: "الأربعاء", from: "16:00", to: "16:00" }, existing)).not.toBeNull();
    expect(validateScheduleEntry({ day: "الأربعاء", from: "16:00", to: "10:00" }, existing)).not.toBeNull();
  });

  it("rejects overlapping same-day entries", () => {
    expect(validateScheduleEntry({ day: "السبت", from: "15:00", to: "17:00" }, existing)).not.toBeNull();
    expect(validateScheduleEntry({ day: "السبت", from: "09:00", to: "10:30" }, existing)).not.toBeNull();
    expect(validateScheduleEntry({ day: "السبت", from: "11:00", to: "12:00" }, existing)).not.toBeNull();
  });

  it("does not treat the entry being edited as overlapping itself", () => {
    expect(
      validateScheduleEntry({ day: "السبت", from: "10:00", to: "17:00" }, existing, "s1"),
    ).toBeNull();
  });

  it("rejects invalid day or time", () => {
    expect(validateScheduleEntry({ day: "Saturday", from: "10:00", to: "16:00" }, existing)).not.toBeNull();
    expect(validateScheduleEntry({ day: "الأربعاء", from: "", to: "16:00" }, existing)).not.toBeNull();
  });
});
