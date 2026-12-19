import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePreferences } from "@/components/Preferences";
import { supabase } from "@/integrations/supabase/client";

/**
 * Doctor edits his own specialty from his dashboard.
 *
 * RLS (migration 0007): a doctor may update only his own doctors row, and
 * a guard trigger limits non-admin updates to specialty / specialty_en.
 * specialty_en is optional; without it English mode falls back to the
 * known-vocabulary translation, then to the stored free text as entered.
 */
export function SpecialtyEditor({
  doctorId,
  specialty,
  specialtyEn,
}: {
  doctorId: string;
  specialty: string;
  specialtyEn: string | null;
}) {
  const { t } = usePreferences();
  const qc = useQueryClient();
  const [value, setValue] = useState(specialty);
  const [valueEn, setValueEn] = useState(specialtyEn ?? "");

  useEffect(() => {
    setValue(specialty);
    setValueEn(specialtyEn ?? "");
  }, [doctorId, specialty, specialtyEn]);

  const save = useMutation({
    mutationFn: async () => {
      const next = value.trim();
      if (!next) throw new Error("empty specialty");
      const row = { specialty: next, specialty_en: valueEn.trim() || null };
      const res = await supabase.from("doctors").update(row).eq("id", doctorId).select("id");
      if (res.error) {
        // specialty_en arrives with migration 0007; retry without it so
        // saving still works if code deploys before the migration runs.
        const retry = await supabase
          .from("doctors")
          .update({ specialty: next })
          .eq("id", doctorId)
          .select("id");
        if (retry.error) throw new Error(retry.error.message);
        if (!retry.data || retry.data.length === 0) throw new Error("update blocked by policy");
        return;
      }
      if (!res.data || res.data.length === 0) throw new Error("update blocked by policy");
    },
    onSuccess: () => {
      toast.success(t("تم حفظ التخصص."));
      void qc.invalidateQueries({ queryKey: ["clinic"] });
    },
    onError: () => toast.error(t("تعذر حفظ التخصص.")),
  });

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <p className="text-sm text-muted-foreground">
        {t("اكتب تخصصك كما تريد ظهوره للمريضات، ويمكنك كتابته بالإنجليزية أيضاً.")}
      </p>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        required
        placeholder={t("التخصص")}
        aria-label={t("التخصص")}
        className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <input
        value={valueEn}
        onChange={(e) => setValueEn(e.target.value)}
        dir="ltr"
        placeholder={t("التخصص بالإنجليزية (اختياري)")}
        aria-label={t("التخصص بالإنجليزية (اختياري)")}
        className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <button
        type="submit"
        disabled={save.isPending}
        className="btn-grow justify-self-start rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {t("حفظ التخصص")}
      </button>
    </form>
  );
}
