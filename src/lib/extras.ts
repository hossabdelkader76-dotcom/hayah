import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

/**
 * Contact messages and patient file uploads.
 * Tables, policies and the private "patient-scans" bucket are created by
 * drizzle/migrations/0001_hayah_extras.sql.
 */

// ---------- Contact messages ----------
export type ContactMessage = Tables<"contact_messages">;

export type ContactInput = { name: string; email: string; phone: string; message: string };

export async function sendContactMessage(input: ContactInput): Promise<void> {
  const { error } = await supabase.from("contact_messages").insert({
    name: input.name.trim(),
    email: input.email.trim() || null,
    phone: input.phone.trim() || null,
    message: input.message.trim(),
  });
  if (error) throw error;
}

export async function fetchContactMessages(): Promise<ContactMessage[]> {
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function setMessageHandled(id: string, handled: boolean): Promise<void> {
  const { error } = await supabase.from("contact_messages").update({ handled }).eq("id", id);
  if (error) throw error;
}

// ---------- Patient files ----------
export type PatientFile = Tables<"patient_files">;
export type FileCategory = "scan" | "lab" | "report";

export const SCAN_BUCKET = "patient-scans";
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

export async function listPatientFiles(patientId: string): Promise<PatientFile[]> {
  const { data, error } = await supabase
    .from("patient_files")
    .select("*")
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** Uploads to private storage, then records the row. Rolls the object back if the row fails. */
export async function uploadPatientFile(
  patientId: string,
  file: File,
  category: FileCategory,
): Promise<void> {
  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  // Storage keys stay ASCII-safe; the original (possibly Arabic) name lives in the table.
  const path = `${patientId}/${crypto.randomUUID()}.${ext}`;
  const up = await supabase.storage.from(SCAN_BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (up.error) throw up.error;
  const { error } = await supabase.from("patient_files").insert({
    patient_id: patientId,
    file_name: file.name,
    storage_path: path,
    mime_type: file.type,
    size_bytes: file.size,
    category,
  });
  if (error) {
    await supabase.storage.from(SCAN_BUCKET).remove([path]);
    throw error;
  }
}

/** Short-lived signed URL (5 minutes) so private files are never public. */
export async function getFileUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage.from(SCAN_BUCKET).createSignedUrl(path, 300);
  if (error || !data) throw error ?? new Error("No URL");
  return data.signedUrl;
}

export async function deletePatientFile(file: PatientFile): Promise<void> {
  const { error } = await supabase.from("patient_files").delete().eq("id", file.id);
  if (error) throw error;
  await supabase.storage.from(SCAN_BUCKET).remove([file.storage_path]);
}

// ---------- Users & roles (admin) ----------
export type AppRoleValue = "admin" | "doctor" | "nurse" | "patient";
export type UserRow = { id: string; name: string; nameEn: string | null; phone: string | null; role: AppRoleValue | null };

/** Joins profiles with user_roles. RLS lets only staff read profiles and only admins read every role. */
export async function fetchUsers(): Promise<UserRow[]> {
  const [profiles, roles] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    supabase.from("user_roles").select("user_id, role"),
  ]);
  if (profiles.error) throw profiles.error;
  if (roles.error) throw roles.error;
  const roleOf = new Map((roles.data ?? []).map((r) => [r.user_id, r.role as AppRoleValue]));
  return (profiles.data ?? []).map((p) => ({
    id: p.id,
    name: p.full_name,
    nameEn: p.full_name_en ?? null,
    phone: p.phone,
    role: roleOf.get(p.id) ?? null,
  }));
}

/** Calls the set_user_role database function (admin-only) which also creates the doctor/nurse/patient record. */
export async function changeUserRole(userId: string, role: AppRoleValue): Promise<void> {
  const { error } = await supabase.rpc("set_user_role", { _user_id: userId, _role: role });
  if (error) throw error;
}
