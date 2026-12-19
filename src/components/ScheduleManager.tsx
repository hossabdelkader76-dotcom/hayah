import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePreferences } from "@/components/Preferences";
import type { ScheduleSlot } from "@/lib/clinic-data";
import {
  SCHEDULE_DAYS,
  addScheduleEntry,
  deleteScheduleEntry,
  updateScheduleEntry,
  validateScheduleEntry,
  type ScheduleEntryInput,
} from "@/lib/doctor-schedule";

/**
 * Add / edit / delete a doctor's weekly clinic schedule.
 * Used on the doctor dashboard (own schedule) and the admin page
 * (any doctor). Booking slots derive from these rows, so a doctor
 * becomes bookable as soon as a schedule exists.
 */
export function ScheduleManager({
  doctorId,
  schedule,
}: {
  doctorId: string;
  schedule: ScheduleSlot[];
}) {
  const { t } = usePreferences();
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [day, setDay] = useState<string>(SCHEDULE_DAYS[0]);
  const [from, setFrom] = useState("10:00");
  const [to, setTo] = useState("16:00");

  const invalidate = () => void qc.invalidateQueries({ queryKey: ["clinic"] });

  const save = useMutation({
    mutationFn: (entry: ScheduleEntryInput) =>
      editingId ? updateScheduleEntry(editingId, entry) : addScheduleEntry(doctorId, entry),
    onSuccess: () => {
      toast.success(t("تم حفظ مواعيد العيادة."));
      setEditingId(null);
      setFormOpen(false);
      invalidate();
    },
    onError: () => toast.error(t("تعذر حفظ مواعيد العيادة.")),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteScheduleEntry(id),
    onSuccess: () => {
      toast.success(t("تم حذف موعد العيادة."));
      invalidate();
    },
    onError: () => toast.error(t("تعذر حذف موعد العيادة.")),
  });

  const startAdd = () => {
    setEditingId(null);
    setDay(SCHEDULE_DAYS[0]);
    setFrom("10:00");
    setTo("16:00");
    setFormOpen(true);
  };

  const startEdit = (entry: ScheduleSlot) => {
    setEditingId(entry.id ?? null);
    setDay(entry.day);
    setFrom(entry.from);
    setTo(entry.to);
    setFormOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry = { day, from, to };
    const error = validateScheduleEntry(entry, schedule, editingId ?? undefined);
    if (error) {
      toast.error(t(error));
      return;
    }
    save.mutate(entry);
  };

  const inputClass =
    "rounded-xl border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div>
      {schedule.length === 0 && !formOpen ? (
        <div className="rounded-xl border border-dashed p-4 text-center">
          <p className="text-sm text-muted-foreground">
            {t("لا توجد مواعيد عيادة بعد — أضف أيام عيادتك ليتمكن المرضى من الحجز.")}
          </p>
          <button
            type="button"
            onClick={startAdd}
            className="btn-grow mt-3 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {t("إضافة موعد عيادة")}
          </button>
        </div>
      ) : (
        <ul className="space-y-2">
          {schedule.map((entry) => (
            <li
              key={entry.id ?? `${entry.day}-${entry.from}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card px-4 py-2.5"
            >
              <span className="text-sm font-medium">
                {t(entry.day)}: <span dir="ltr">{entry.from} – {entry.to}</span>
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(entry)}
                  className="rounded-full border px-3 py-1 text-xs font-medium hover:bg-accent"
                >
                  {t("تعديل")}
                </button>
                <button
                  type="button"
                  disabled={remove.isPending || !entry.id}
                  onClick={() => entry.id && remove.mutate(entry.id)}
                  className="rounded-full border px-3 py-1 text-xs font-medium text-destructive hover:bg-accent disabled:opacity-60"
                >
                  {t("حذف")}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {formOpen ? (
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-4">
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            {t("اليوم")}
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className={inputClass}
              aria-label={t("اليوم")}
            >
              {SCHEDULE_DAYS.map((d) => (
                <option key={d} value={d}>
                  {t(d)}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            {t("من")}
            <input
              type="time"
              required
              dir="ltr"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={inputClass}
              aria-label={t("وقت البداية")}
            />
          </label>
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            {t("إلى")}
            <input
              type="time"
              required
              dir="ltr"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className={inputClass}
              aria-label={t("وقت النهاية")}
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={save.isPending}
              className="btn-grow rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {save.isPending ? t("جاري الحفظ...") : t("حفظ")}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              className="rounded-xl border px-4 py-2.5 text-sm font-medium hover:bg-accent"
            >
              {t("إلغاء")}
            </button>
          </div>
        </form>
      ) : (
        schedule.length > 0 && (
          <button
            type="button"
            onClick={startAdd}
            className="btn-grow mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {t("إضافة موعد عيادة")}
          </button>
        )
      )}
    </div>
  );
}
