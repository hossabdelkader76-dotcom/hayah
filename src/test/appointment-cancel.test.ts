import { describe, expect, it } from "vitest";
import { buildCancelReason, isCancellable } from "@/lib/appointment-cancel";

describe("buildCancelReason", () => {
  it("requires a reason", () => {
    expect(buildCancelReason("", "")).toBeNull();
    expect(buildCancelReason("سبب آخر", "  ")).toBeNull();
  });
  it("uses preset, appends note", () => {
    expect(buildCancelReason("ظرف طارئ للطبيب", "")).toBe("ظرف طارئ للطبيب");
    expect(buildCancelReason("العيادة مغلقة", "صيانة")).toBe("العيادة مغلقة — صيانة");
    expect(buildCancelReason("سبب آخر", "سفر")).toBe("سفر");
  });
});

describe("isCancellable", () => {
  const now = new Date("2026-12-20T10:00:00Z").getTime();
  it("only future, non-cancelled", () => {
    expect(isCancellable("2026-12-21T10:00:00Z", "scheduled", now)).toBe(true);
    expect(isCancellable("2026-12-21T10:00:00Z", "cancelled", now)).toBe(false);
    expect(isCancellable("2026-12-19T10:00:00Z", "scheduled", now)).toBe(false);
  });
});
