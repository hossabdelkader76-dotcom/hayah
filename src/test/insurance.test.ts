import { describe, expect, it } from "vitest";
import {
  applyDiscount,
  discountPercentFor,
  priceForService,
  type InsuranceData,
} from "@/lib/insurance";

const company = {
  id: "c1",
  nameAr: "أكسا",
  nameEn: "AXA",
  defaultDiscountPercent: 20,
  active: true,
};

describe("insurance discounts", () => {
  it("applies company default percent", () => {
    expect(applyDiscount(900, 20)).toEqual({
      original: 900,
      discountPercent: 20,
      discountAmount: 180,
      final: 720,
    });
  });
  it("per-service override wins over default", () => {
    const discounts = [{ companyId: "c1", serviceId: "s1", discountPercent: 50 }];
    expect(discountPercentFor(company, "s1", discounts)).toBe(50);
    expect(discountPercentFor(company, "s2", discounts)).toBe(20);
  });
  it("inactive company and expired plan give no discount", () => {
    expect(discountPercentFor({ ...company, active: false }, "s1", [])).toBe(0);
    const data: InsuranceData = {
      available: true,
      companies: [company],
      discounts: [],
      mine: {
        id: "i1",
        patientId: "p1",
        companyId: "c1",
        planName: "",
        memberNumber: "",
        validUntil: "2000-01-01",
      },
    };
    expect(priceForService(data, { id: "s1", price: 900 }).final).toBe(900);
    data.mine!.validUntil = null;
    expect(priceForService(data, { id: "s1", price: 900 }).final).toBe(720);
  });
  it("clamps percent and rounds money", () => {
    expect(applyDiscount(333, 150).final).toBe(0);
    expect(applyDiscount(333, 10)).toMatchObject({ discountAmount: 33.3, final: 299.7 });
  });
});
