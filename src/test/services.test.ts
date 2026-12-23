import { describe, expect, it } from "vitest";
import { mapService, validateServiceUpdate } from "@/lib/clinic-data";

describe("admin service prices/availability", () => {
  it("maps price and availability from a DB row", () => {
    expect(mapService({ id: "1", name: "سونار 4D", price: "900", available: false })).toEqual({
      id: "1",
      name: "سونار 4D",
      price: 900,
      available: false,
    });
  });

  it("defaults available to true for pre-0013 rows", () => {
    expect(mapService({ id: "2", name: "كشف عادي", price: 400 }).available).toBe(true);
    expect(
      mapService({ id: "2", name: "كشف عادي", price: 400, available: null }).available,
    ).toBe(true);
  });

  it("rejects negative or non-numeric prices, accepts zero and positive", () => {
    expect(validateServiceUpdate(-1)).not.toBeNull();
    expect(validateServiceUpdate(Number.NaN)).not.toBeNull();
    expect(validateServiceUpdate(0)).toBeNull();
    expect(validateServiceUpdate(1250)).toBeNull();
  });
});
