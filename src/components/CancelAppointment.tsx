import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePreferences } from "@/components/Preferences";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CANCEL_REASONS,
  buildCancelReason,
  cancelAppointment,
  isCancellable,
  type CancelledBy,
} from "@/lib/appointment-cancel";
import type { AppointmentView } from "@/lib/clinic-data";

/** Cancel button + reason/confirmation dialog for one appointment. */
export function CancelAppointmentButton({
  appointment,
  by,
}: {
  appointment: AppointmentView;
  by: CancelledBy;
}) {
  const { t } = usePreferences();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<string>(CANCEL_REASONS[0]);
  const [note, setNote] = useState("");

  const mutation = useMutation({
    mutationFn: (reason: string) => cancelAppointment(appointment.id, reason, by),
    onSuccess: () => {
      toast.success(t("تم إلغاء الموعد."));
      setOpen(false);
      void qc.invalidateQueries({ queryKey: ["clinic"] });
    },
    onError: () => toast.error(t("تعذر إلغاء الموعد.")),
  });

  if (!isCancellable(appointment.startsAt, appointment.status)) return null;

  const submit = () => {
    const reason = buildCancelReason(preset, note);
    if (!reason) {
      toast.error(t("اكتب سبب الإلغاء."));
      return;
    }
    mutation.mutate(reason);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-destructive/40 px-3 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"
      >
        {t("إلغاء الموعد")}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("إلغاء الموعد")}</DialogTitle>
            <DialogDescription>
              {t("سيتم إلغاء هذا الموعد وسيظهر سبب الإلغاء للمريضة في صفحتها، وسيصبح الوقت متاحاً للحجز من جديد.")}
            </DialogDescription>
          </DialogHeader>
          <label className="grid gap-1 text-sm">
            {t("سبب الإلغاء")}
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value)}
              className="rounded-xl border bg-background px-4 py-2.5 text-sm"
            >
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {t(r)}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            {t("تفاصيل إضافية (اختياري)")}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="rounded-xl border bg-background px-4 py-2.5 text-sm"
            />
          </label>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border bg-card px-5 py-2.5 text-sm font-medium hover:bg-accent"
            >
              {t("رجوع")}
            </button>
            <button
              type="button"
              disabled={mutation.isPending}
              onClick={submit}
              className="rounded-xl bg-destructive px-5 py-2.5 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-60"
            >
              {mutation.isPending ? t("جاري الإلغاء...") : t("تأكيد الإلغاء")}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Status cell: cancelled badge + reason, or scheduled. */
export function AppointmentStatus({ appointment }: { appointment: AppointmentView }) {
  const { t } = usePreferences();
  if (appointment.status !== "cancelled") {
    return <span className="text-muted-foreground">{t("مؤكد")}</span>;
  }
  return (
    <span className="grid gap-0.5">
      <span className="font-semibold text-destructive">{t("ملغي")}</span>
      {appointment.cancelReason && (
        <span className="text-xs text-muted-foreground">
          {t("السبب")}: {appointment.cancelReason.split(" — ").map((part) => t(part)).join(" — ")}
        </span>
      )}
    </span>
  );
}
