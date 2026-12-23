import { describe, expect, it } from "vitest";
import { deleteDoctorGuard, shouldDeleteDoctorAccount } from "@/lib/doctor-admin.functions";

describe("deleteDoctorGuard", () => {
  it("blocks non-admins", () => {
    expect(deleteDoctorGuard({ callerId: "a", callerIsAdmin: false, doctorUserId: "b" })).toBeTruthy();
  });
  it("allows admin deleting another doctor", () => {
    expect(deleteDoctorGuard({ callerId: "a", callerIsAdmin: true, doctorUserId: "b" })).toBeNull();
  });
  it("blocks deleting yourself", () => {
    expect(deleteDoctorGuard({ callerId: "a", callerIsAdmin: true, doctorUserId: "a" })).toBeTruthy();
  });
  it("allows deleting a doctor with no login account", () => {
    expect(deleteDoctorGuard({ callerId: "a", callerIsAdmin: true, doctorUserId: null })).toBeNull();
  });
});

describe("shouldDeleteDoctorAccount", () => {
  it("deletes account only when doctor-only", () => {
    expect(shouldDeleteDoctorAccount(["doctor"])).toBe(true);
    expect(shouldDeleteDoctorAccount([])).toBe(true);
    expect(shouldDeleteDoctorAccount(["doctor", "admin"])).toBe(false);
    expect(shouldDeleteDoctorAccount(["doctor", "patient"])).toBe(false);
  });
});
