import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Admin-only doctor deletion.
 *
 * Upcoming scheduled appointments are cancelled first (reason shown to the
 * patient, slot freed). Deleting the doctors row then cascades to
 * doctor_schedules and sets patients.doctor_id / appointments.doctor_id to
 * null (FKs in migration 0000), so patient records and appointment history
 * are kept, just unassigned. Patient files the doctor uploaded are kept
 * with the patient (uploaded_by has no FK). Articles keep publishing with
 * author_id set null if the login account is deleted (migration 0008).
 * The login account is deleted only when the user holds no role other
 * than "doctor"; a user who is also admin/nurse/patient keeps the account
 * and only loses the doctor role. The admin can never delete themselves.
 */

export type DeleteDoctorResult = {
  doctorId: string;
  accountDeleted: boolean;
  appointmentsCancelled: number;
};

/** Pure guard, unit-tested: may this caller delete this doctor? */
export function deleteDoctorGuard(input: {
  callerId: string;
  callerIsAdmin: boolean;
  doctorUserId: string | null;
}): string | null {
  if (!input.callerIsAdmin) return "غير مسموح: الأدمن فقط يحذف الأطباء.";
  if (input.doctorUserId && input.doctorUserId === input.callerId)
    return "لا يمكنك حذف حسابك بنفسك.";
  return null;
}

/** Pure guard, unit-tested: delete the login account only if doctor-only. */
export function shouldDeleteDoctorAccount(roles: string[]): boolean {
  return roles.every((r) => r === "doctor");
}

export const deleteDoctor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { doctorId: string }) => {
    const doctorId = input.doctorId?.trim() ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(doctorId))
      throw new Error("معرّف طبيب غير صحيح.");
    return { doctorId };
  })
  .handler(async ({ data, context }): Promise<DeleteDoctorResult> => {
    const { data: roleRows } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    const callerIsAdmin = !!roleRows?.some((r) => r.role === "admin");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: doctor, error: doctorError } = await supabaseAdmin
      .from("doctors")
      .select("id, user_id")
      .eq("id", data.doctorId)
      .maybeSingle();
    if (doctorError) throw new Error(doctorError.message);
    if (!doctor) throw new Error("الطبيب غير موجود.");

    const guard = deleteDoctorGuard({
      callerId: context.userId,
      callerIsAdmin,
      doctorUserId: doctor.user_id,
    });
    if (guard) throw new Error(guard);

    // Cancel upcoming appointments so patients see why and can rebook.
    const { data: cancelled, error: cancelError } = await supabaseAdmin
      .from("appointments")
      .update({
        status: "cancelled",
        cancel_reason: "تم إلغاء الموعد لأن الطبيب لم يعد متاحاً في القسم. يرجى إعادة الحجز مع طبيب آخر.",
        cancelled_by: "admin",
        cancelled_at: new Date().toISOString(),
      })
      .eq("doctor_id", doctor.id)
      .eq("status", "scheduled")
      .gte("starts_at", new Date().toISOString())
      .select("id");
    if (cancelError) throw new Error(cancelError.message);

    // Schedule cascades; patients/appointments keep history, doctor unassigned.
    const { data: deleted, error: deleteError } = await supabaseAdmin
      .from("doctors")
      .delete()
      .eq("id", doctor.id)
      .select("id");
    if (deleteError) throw new Error(deleteError.message);
    if (!deleted || deleted.length === 0) throw new Error("تعذر حذف الطبيب.");

    let accountDeleted = false;
    if (doctor.user_id) {
      const { data: roles } = await supabaseAdmin
        .from("user_roles")
        .select("role")
        .eq("user_id", doctor.user_id);
      if (shouldDeleteDoctorAccount((roles ?? []).map((r) => r.role))) {
        const { error } = await supabaseAdmin.auth.admin.deleteUser(doctor.user_id);
        if (error) throw new Error(error.message);
        accountDeleted = true;
      } else {
        await supabaseAdmin
          .from("user_roles")
          .delete()
          .eq("user_id", doctor.user_id)
          .eq("role", "doctor");
      }
    }

    return {
      doctorId: doctor.id,
      accountDeleted,
      appointmentsCancelled: cancelled?.length ?? 0,
    };
  });
