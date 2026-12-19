import { supabase } from "@/integrations/supabase/client";
import type { ScheduleSlot } from "@/lib/clinic-data";

/**
 * Weekly clinic schedule management for doctors.
 *
 * doctor_schedules.day stores Arabic weekday names (see booking.ts);
 * start_time/end_time are "HH:MM" text. Booking availability is derived
 * from these rows by generateAvailability(), so adding a schedule here is
 * what makes a new doctor bookable.
 *
 * RLS (migration 0005): a doctor may CRUD only his own rows, an admin any
 * doctor's rows, and any authenticated user may read (booking).
 */

/** Clinic week order (Saturday first), matching the seed data. */
export const SCHEDULE_DAYS = [
  "السبت",
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
] as const;

export type ScheduleEntryInput = { day: string; from: string; to: string };

function toMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return minutes >= 0 && minutes < 24 * 60 ? minutes : null;
}

/**
 * Validate one schedule entry against the doctor's existing entries.
 * Returns an Arabic dictionary key for t(), or null when valid.
 * `excludeId` is the entry being edited (it must not overlap itself).
 */
export function validateScheduleEntry(
  entry: ScheduleEntryInput,
  existing: ScheduleSlot[],
  excludeId?: string,
): string | null {
  if (!SCHEDULE_DAYS.includes(entry.day as (typeof SCHEDULE_DAYS)[number])) {
    return "يرجى اختيار يوم العيادة.";
  }
  const start = toMinutes(entry.from);
  const end = toMinutes(entry.to);
  if (start == null || end == null) {
    return "يرجى إدخال وقت بداية ونهاية صحيحين.";
  }
  if (end <= start) {
    return "وقت نهاية العيادة يجب أن يكون بعد وقت البداية.";
  }
  const overlaps = existing.some((other) => {
    if (other.day !== entry.day || (excludeId && other.id === excludeId)) return false;
    const otherStart = toMinutes(other.from);
    const otherEnd = toMinutes(other.to);
    if (otherStart == null || otherEnd == null) return false;
    return start < otherEnd && otherStart < end;
  });
  if (overlaps) {
    return "هذا الوقت يتداخل مع موعد عيادة آخر في نفس اليوم.";
  }
  return null;
}

export async function addScheduleEntry(doctorId: string, entry: ScheduleEntryInput): Promise<void> {
  const { data, error } = await supabase
    .from("doctor_schedules")
    .insert({ doctor_id: doctorId, day: entry.day, start_time: entry.from, end_time: entry.to })
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("schedule insert blocked by policy");
}

export async function updateScheduleEntry(id: string, entry: ScheduleEntryInput): Promise<void> {
  const { data, error } = await supabase
    .from("doctor_schedules")
    .update({ day: entry.day, start_time: entry.from, end_time: entry.to })
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("schedule update blocked by policy");
}

export async function deleteScheduleEntry(id: string): Promise<void> {
  const { data, error } = await supabase
    .from("doctor_schedules")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!data || data.length === 0) throw new Error("schedule delete blocked by policy");
}
