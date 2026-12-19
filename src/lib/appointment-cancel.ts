import { supabase } from "@/integrations/supabase/client";

/** Preset cancellation reasons (Arabic canonical text, translated via t()). */
export const CANCEL_REASONS = [
  "ظرف طارئ للطبيب",
  "العيادة مغلقة",
  "ظرف شخصي",
  "سبب آخر",
] as const;

export type CancelledBy = "doctor" | "patient" | "admin";

/** Combine preset + optional free text; null when no reason was given. */
export function buildCancelReason(preset: string, note: string): string | null {
  const p = preset.trim();
  const n = note.trim();
  if (!p && !n) return null;
  if (p === "سبب آخر") return n || null;
  return n ? `${p} — ${n}` : p;
}

export function isCancellable(startsAt: string, status: string, now = Date.now()): boolean {
  return status !== "cancelled" && new Date(startsAt).getTime() >= now;
}

export async function cancelAppointment(
  id: string,
  reason: string,
  by: CancelledBy,
): Promise<void> {
  const { data, error } = await supabase
    .from("appointments")
    .update({
      status: "cancelled",
      cancel_reason: reason,
      cancelled_by: by,
      cancelled_at: new Date().toISOString(),
    })
    .eq("id", id)
    .neq("status", "cancelled")
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("appointment not cancellable");
}
