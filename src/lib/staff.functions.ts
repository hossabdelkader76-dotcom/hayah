import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getRequest } from "@tanstack/react-start/server";

/**
 * Admin-only staff account creation (doctors & nurses).
 *
 * Staff never sign up themselves. The admin fills name/email/role in the
 * Admin page; this server function verifies the caller is an admin, then
 * uses the Supabase service-role key (server-only, never shipped to the
 * browser) to create the auth user and link the doctor/nurse record.
 *
 * Two delivery modes:
 * - "password": create with a temporary password, returned ONCE to the
 *   admin to hand over; staff change it after first sign-in.
 * - "invite": Supabase emails the staff member an invite link to set
 *   their own password (needs SMTP configured in Supabase for real mail).
 */

export type StaffRole = "doctor" | "nurse";

export type CreateStaffInput = {
  fullName: string;
  fullNameEn?: string;
  email: string;
  phone?: string;
  specialty?: string;
  specialtyEn?: string;
  role: StaffRole;
  mode: "password" | "invite";
};

export type CreateStaffResult = {
  email: string;
  role: StaffRole;
  temporaryPassword: string | null;
  inviteSent: boolean;
};

function temporaryPassword(): string {
  // Readable one-time password, e.g. "Hayah-4821-Km!" — meets the strong
  // policy (8+ chars, upper, lower, number, symbol); changed on first login.
  const pick = (chars: string) =>
    chars[crypto.getRandomValues(new Uint32Array(1))[0]! % chars.length];
  const digits = Array.from({ length: 4 }, () => pick("0123456789")).join("");
  const upper = pick("ABCDEFGHJKMNPQRSTUVWXYZ");
  const lower = pick("abcdefghjkmnpqrstuvwxyz");
  return `Hayah-${digits}-${upper}${lower}!`;
}

export const createStaffAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: CreateStaffInput) => {
    const fullName = input.fullName?.trim() ?? "";
    const email = input.email?.trim().toLowerCase() ?? "";
    if (fullName.length < 2) throw new Error("الاسم قصير جداً");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("بريد إلكتروني غير صحيح");
    if (input.role !== "doctor" && input.role !== "nurse") throw new Error("دور غير صحيح");
    const phone = input.phone?.trim() ?? "";
    if (phone && !/^01\d{9}$/.test(phone))
      throw new Error("رقم الهاتف يجب أن يكون 11 رقماً ويبدأ بـ 01 (مثال: 01012345678).");
    return { ...input, fullName, fullNameEn: input.fullNameEn?.trim() || undefined, email, phone: input.phone?.trim() || undefined, specialty: input.specialty?.trim() || undefined, specialtyEn: input.specialtyEn?.trim() || undefined };
  })
  .handler(async ({ data, context }): Promise<CreateStaffResult> => {
    // 1) Caller must be an admin (checked with the caller's own token + RLS).
    const { data: roleRows, error: roleError } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    if (roleError || !roleRows?.some((r) => r.role === "admin")) {
      throw new Error("غير مسموح: الأدمن فقط ينشئ حسابات الكادر.");
    }

    // 2) Create the auth user with the service-role client (server only).
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const password = data.mode === "password" ? temporaryPassword() : null;
    const metadata = { full_name: data.fullName, full_name_en: data.fullNameEn ?? null, phone: data.phone ?? null };

    // Invite links must land on the set-password page; without redirectTo
    // Supabase sends them to the site home with a session hash and no UI to
    // set a password, so the staff member can never sign in.
    const origin =
      getRequest().headers.get("origin") ?? "https://hayah-beige.vercel.app";
    const created =
      data.mode === "invite"
        ? await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, {
            data: metadata,
            redirectTo: `${origin}/reset-password`,
          })
        : await supabaseAdmin.auth.admin.createUser({
            email: data.email,
            password: password!,
            email_confirm: true,
            user_metadata: metadata,
          });
    if (created.error || !created.data.user) {
      throw new Error(created.error?.message ?? "تعذر إنشاء الحساب.");
    }
    const userId = created.data.user.id;

    // 3) The signup trigger made them a patient; replace with the staff
    //    role and link a doctor/nurse record, removing the patient file.
    // name_en columns arrive with migration 0004; retry without them so
    // staff creation keeps working if code deploys before the migration.
    const profile = await supabaseAdmin.from("profiles").upsert({
      id: userId,
      full_name: data.fullName,
      full_name_en: data.fullNameEn ?? null,
      phone: data.phone ?? null,
    });
    if (profile.error) {
      await supabaseAdmin.from("profiles").upsert({
        id: userId,
        full_name: data.fullName,
        phone: data.phone ?? null,
      });
    }
    await supabaseAdmin.from("user_roles").delete().eq("user_id", userId);
    const { error: insertRoleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: userId, role: data.role });
    if (insertRoleError) throw new Error(insertRoleError.message);
    await supabaseAdmin.from("patients").delete().eq("user_id", userId);
    if (data.role === "doctor") {
      const row = {
        user_id: userId,
        name: data.fullName,
        name_en: data.fullNameEn ?? null,
        phone: data.phone ?? null,
        // Default matches the doctors table default when admin leaves it blank.
        specialty: data.specialty ?? "نساء وتوليد",
        specialty_en: data.specialtyEn ?? null,
      };
      const res = await supabaseAdmin.from("doctors").upsert(row, { onConflict: "user_id" });
      if (res.error) {
        // name_en / specialty_en arrive with migrations 0004 / 0007.
        const { name_en: _n, specialty_en: _s, ...legacy } = row;
        await supabaseAdmin.from("doctors").upsert(legacy, { onConflict: "user_id" });
      }
    } else {
      const row = { user_id: userId, name: data.fullName, name_en: data.fullNameEn ?? null };
      const res = await supabaseAdmin.from("nurses").upsert(row, { onConflict: "user_id" });
      if (res.error) {
        const { name_en: _ignored, ...legacy } = row;
        await supabaseAdmin.from("nurses").upsert(legacy, { onConflict: "user_id" });
      }
    }

    return {
      email: data.email,
      role: data.role,
      temporaryPassword: password,
      inviteSent: data.mode === "invite",
    };
  });
