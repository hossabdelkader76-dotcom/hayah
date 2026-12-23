import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Admin-only patient deletion.
 *
 * Deleting the patients row cascades in Postgres to appointments, bills,
 * nurse_tasks and patient_files rows (FK on delete cascade, migrations
 * 0000/0001). This function also removes the patient's uploaded storage
 * objects first, and afterwards deletes the login account itself when the
 * user holds no role other than "patient" (auth deletion cascades to
 * profiles/user_roles). A user who is also staff keeps their account;
 * only the patient record and the patient role are removed.
 * The admin can never delete their own record this way.
 */

export type DeletePatientResult = {
  patientId: string;
  accountDeleted: boolean;
  filesRemoved: number;
};

/** Pure guard, unit-tested: may this caller delete this patient? */
export function deletePatientGuard(input: {
  callerId: string;
  callerIsAdmin: boolean;
  patientUserId: string | null;
}): string | null {
  if (!input.callerIsAdmin) return "غير مسموح: الأدمن فقط يحذف المريضات.";
  if (input.patientUserId && input.patientUserId === input.callerId)
    return "لا يمكنك حذف حسابك بنفسك.";
  return null;
}

/** Pure guard, unit-tested: delete the login account only if patient-only. */
export function shouldDeleteAccount(roles: string[]): boolean {
  return roles.every((r) => r === "patient");
}

export const deletePatient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { patientId: string }) => {
    const patientId = input.patientId?.trim() ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(patientId))
      throw new Error("معرّف مريضة غير صحيح.");
    return { patientId };
  })
  .handler(async ({ data, context }): Promise<DeletePatientResult> => {
    const { data: roleRows } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    const callerIsAdmin = !!roleRows?.some((r) => r.role === "admin");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: patient, error: patientError } = await supabaseAdmin
      .from("patients")
      .select("id, user_id")
      .eq("id", data.patientId)
      .maybeSingle();
    if (patientError) throw new Error(patientError.message);
    if (!patient) throw new Error("المريضة غير موجودة.");

    const guard = deletePatientGuard({
      callerId: context.userId,
      callerIsAdmin,
      patientUserId: patient.user_id,
    });
    if (guard) throw new Error(guard);

    // Remove uploaded scan/lab objects before the rows cascade away.
    const { data: files } = await supabaseAdmin
      .from("patient_files")
      .select("storage_path")
      .eq("patient_id", patient.id);
    const paths = (files ?? []).map((f) => f.storage_path).filter(Boolean);
    if (paths.length > 0) {
      await supabaseAdmin.storage.from("patient-scans").remove(paths);
    }

    // Cascade deletes appointments, bills, nurse tasks and file rows.
    const { data: deleted, error: deleteError } = await supabaseAdmin
      .from("patients")
      .delete()
      .eq("id", patient.id)
      .select("id");
    if (deleteError) throw new Error(deleteError.message);
    if (!deleted || deleted.length === 0) throw new Error("تعذر حذف المريضة.");

    let accountDeleted = false;
    if (patient.user_id) {
      const { data: roles } = await supabaseAdmin
        .from("user_roles")
        .select("role")
        .eq("user_id", patient.user_id);
      if (shouldDeleteAccount((roles ?? []).map((r) => r.role))) {
        const { error } = await supabaseAdmin.auth.admin.deleteUser(patient.user_id);
        if (error) throw new Error(error.message);
        accountDeleted = true;
      } else {
        await supabaseAdmin
          .from("user_roles")
          .delete()
          .eq("user_id", patient.user_id)
          .eq("role", "patient");
      }
    }

    return { patientId: patient.id, accountDeleted, filesRemoved: paths.length };
  });
