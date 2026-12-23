import { describe, expect, it } from "vitest";
import { deletePatientGuard, shouldDeleteAccount } from "@/lib/patient-admin.functions";

describe("delete patient guards", () => {
  it("only admin may delete", () => {
    expect(deletePatientGuard({ callerId: "a", callerIsAdmin: false, patientUserId: "b" })).toBeTruthy();
    expect(deletePatientGuard({ callerId: "a", callerIsAdmin: true, patientUserId: "b" })).toBeNull();
  });
  it("admin cannot delete own record; seeded patient without account is ok", () => {
    expect(deletePatientGuard({ callerId: "a", callerIsAdmin: true, patientUserId: "a" })).toBeTruthy();
    expect(deletePatientGuard({ callerId: "a", callerIsAdmin: true, patientUserId: null })).toBeNull();
  });
  it("login account deleted only for patient-only users", () => {
    expect(shouldDeleteAccount(["patient"])).toBe(true);
    expect(shouldDeleteAccount([])).toBe(true);
    expect(shouldDeleteAccount(["patient", "doctor"])).toBe(false);
    expect(shouldDeleteAccount(["admin"])).toBe(false);
  });
});
