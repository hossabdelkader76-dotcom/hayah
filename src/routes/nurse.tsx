import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { requireRole, useAuth } from "@/lib/auth";
import { useState } from "react";
import { toast } from "sonner";
import { Activity, HeartPulse, Scale, Thermometer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Vital, bpFlag } from "@/components/PatientCard";
import { Shell, Panel, Table, Pill } from "@/components/Shell";
import { DataEmpty, DataError, DataLoading } from "@/components/DataState";
import { appointmentTime, fetchNurseData } from "@/lib/clinic-data";
import { usePreferences } from "@/components/Preferences";
import { displayName } from "@/lib/display-name";


export const Route = createFileRoute("/nurse")({
  beforeLoad: () => requireRole("nurse"),
  head: () => ({
    meta: [
      { title: "واجهة التمريض — حياة" },
      { name: "description", content: "مهام التمريض والعلامات الحيوية للمريضات." },
      { property: "og:title", content: "واجهة التمريض — حياة" },
      { property: "og:description", content: "مهام التمريض والعلامات الحيوية للمريضات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NursePage,
});

function NursePage() {
  const { language, t } = usePreferences();
  const { session, role } = useAuth();
  // Local checkbox overrides seeded from each task's DB `done` flag.
  const [doneOverrides, setDoneOverrides] = useState<Record<string, boolean>>({});
  const query = useQuery({
    queryKey: ["clinic", "nurse"],
    queryFn: fetchNurseData,
    enabled: !!session && (role === "nurse" || role === "admin"),
  });
  const data = query.data;
  const [filter, setFilter] = useState<"all" | "pending">("all");

  /** Saves the checkbox to the database; reverts the UI and warns if it fails. */
  async function toggleTask(id: string, next: boolean) {
    setDoneOverrides((d) => ({ ...d, [id]: next }));
    const { error } = await supabase.from("nurse_tasks").update({ done: next }).eq("id", id);
    if (error) {
      setDoneOverrides((d) => ({ ...d, [id]: !next }));
      toast.error(t("تعذر حفظ المهمة."));
    }
  }
  const isDone = (task: { id: string; done: boolean }) => doneOverrides[task.id] ?? task.done;
  const total = data?.tasks.length ?? 0;
  const doneCount = data ? data.tasks.filter(isDone).length : 0;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  const visibleTasks = data ? data.tasks.filter((x) => filter === "all" || !isDone(x)) : [];

  return (
    <Shell title="واجهة التمريض" subtitle="مهام اليوم والمريضات المقيمات">
      {query.isPending ? (
        <DataLoading />
      ) : query.isError || !data ? (
        <DataError onRetry={() => void query.refetch()} />
      ) : (
        <>
          <Panel title="مهام اليوم">
            {data.tasks.length === 0 ? (
              <DataEmpty message="لا توجد مهام بعد." />
            ) : (
              <>
                <div className="mb-4">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold">{t("المهام المنجزة")}</span>
                    <span dir="ltr" className="font-bold text-primary">{doneCount} / {total} · {pct}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-rose transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-3 flex gap-2">
                    {(["all", "pending"] as const).map((k) => (
                      <button key={k} type="button" onClick={() => setFilter(k)} className={`rounded-full border px-3 py-1 text-xs ${filter === k ? "bg-primary text-primary-foreground" : "bg-card"}`}>
                        {t(k === "all" ? "الكل" : "المتبقية")}
                      </button>
                    ))}
                  </div>
                </div>
                <ul className="space-y-2">
                  {visibleTasks.map((task) => {
                    const done = isDone(task);
                    return (
                      <li key={task.id} className="flex items-center gap-3 rounded-xl bg-muted p-3">
                        <input
                          type="checkbox"
                          aria-label={task.task}
                          checked={done}
                          onChange={() => void toggleTask(task.id, !done)}
                          className="size-4 accent-primary"
                        />
                        <span className="w-14 font-mono text-sm">{appointmentTime(task.dueAt)}</span>
                        <span className={done ? "line-through text-muted-foreground" : ""}>
                          {task.task} — {displayName(task.patientName, task.patientNameEn, language)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </Panel>
          <Panel title="المريضات المقيمات والعلامات الحيوية">
            {data.inpatients.length === 0 ? (
              <DataEmpty message="لا توجد مريضات مقيمات حالياً." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {data.inpatients.map((p) => {
                  const missing = t("غير مسجل");
                  return (
                    <div key={p.id} className="rounded-2xl border bg-background p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold">{displayName(p.name, p.nameEn, language)}</div>
                          <div className="text-xs text-muted-foreground">{t("الغرفة")}: {p.room ? t(p.room) : missing}</div>
                        </div>
                        <Pill>{t(p.status)}</Pill>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                        <Vital icon={Activity} k="الضغط" v={p.vitals.bp ?? missing} flag={bpFlag(p.vitals.bp)} />
                        <Vital icon={HeartPulse} k="النبض" v={p.vitals.pulse ?? missing} flag={p.vitals.pulse != null && (p.vitals.pulse > 100 || p.vitals.pulse < 50)} />
                        <Vital icon={Thermometer} k="الحرارة" v={p.vitals.temp != null ? `${p.vitals.temp}°` : missing} flag={p.vitals.temp != null && p.vitals.temp >= 38} />
                        <Vital icon={Scale} k="الوزن" v={p.vitals.weight != null ? `${p.vitals.weight} ${t("كجم")}` : missing} flag={false} />
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">{t("الحساسية")}: {!p.allergies || p.allergies === "لا يوجد" ? t("لا يوجد") : p.allergies}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>
          <Panel title="فريق التمريض">
            <Table
              head={["الاسم", "الوردية", "القسم"]}
              rows={data.nurses.map((n) => [displayName(n.name, n.nameEn, language), n.shift ? t(n.shift) : t("غير مسجل"), n.ward ? t(n.ward) : t("غير مسجل")])}
            />
          </Panel>
        </>
      )}
    </Shell>
  );
}
