import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { requireRole, useAuth } from "@/lib/auth";
import { useState } from "react";
import { Shell, Panel, Stat, Table } from "@/components/Shell";
import { DataEmpty, DataError, DataLoading } from "@/components/DataState";
import { PatientCard } from "@/components/PatientCard";
import { PatientSummary } from "@/components/PatientSummary";
import { ScansPanel } from "@/components/ScansPanel";
import { ScheduleManager } from "@/components/ScheduleManager";
import { SpecialtyEditor } from "@/components/SpecialtyEditor";
import { AppointmentStatus, CancelAppointmentButton } from "@/components/CancelAppointment";
import { appointmentDate, appointmentTime, fetchDoctorData } from "@/lib/clinic-data";
import { usePreferences } from "@/components/Preferences";
import { displayName, displaySpecialty } from "@/lib/display-name";


export const Route = createFileRoute("/doctor")({
  beforeLoad: () => requireRole("doctor"),
  head: () => ({
    meta: [
      { title: "واجهة الدكتور — حياة" },
      { name: "description", content: "مواعيد الطبيب وحالاته وتفاصيل المريضات." },
      { property: "og:title", content: "واجهة الدكتور — حياة" },
      { property: "og:description", content: "مواعيد الطبيب وحالاته وتفاصيل المريضات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DoctorPage,
});

function DoctorPage() {
  const { language, t } = usePreferences();
  const { session, role } = useAuth();
  const [docId, setDocId] = useState<string | null>(null);
  const [pid, setPid] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const isAdmin = role === "admin";
  const query = useQuery({
    queryKey: ["clinic", "doctor", session?.user.id, isAdmin],
    queryFn: () => fetchDoctorData(session!.user.id, isAdmin),
    enabled: !!session && (role === "doctor" || role === "admin"),
  });
  const data = query.data;
  const doc = data?.doctors.find((d) => d.id === docId) ?? data?.doctors[0];
  // A doctor's data is already scoped to his own patients by the query;
  // only the admin selector needs client-side filtering.
  const mine = doc
    ? isAdmin
      ? (data?.patients.filter((p) => p.doctorId === doc.id) ?? [])
      : (data?.patients ?? [])
    : [];
  const selected = mine.find((p) => p.id === pid) ?? mine[0];
  const shown = mine.filter((p) => `${p.name} ${p.nameEn ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  const upcoming = (data?.appointments ?? []).filter((a) => a.doctorId === doc?.id && a.status !== "cancelled" && new Date(a.startsAt).getTime() >= Date.now()).length;
  const appointments = doc ? (data?.appointments.filter((a) => a.doctorId === doc.id) ?? []) : [];

  return (
    <Shell
      title={doc ? displayName(doc.name, doc.nameEn, language) : "واجهة الدكتور"}
      subtitle={doc ? displaySpecialty(doc.specialty, doc.specialtyEn, language, t) : "مواعيد الطبيب وحالاته"}
    >
      {query.isPending ? (
        <DataLoading />
      ) : query.isError || !data || !doc ? (
        <DataError onRetry={() => void query.refetch()} />
      ) : (
        <>
          {isAdmin && (
          <select
            aria-label={t("اختر الطبيب")}
            value={doc.id}
            onChange={(e) => {
              setDocId(e.target.value);
              setPid(null);
            }}
            className="rounded-lg border bg-card px-3 py-2"
          >
            {data.doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {displayName(d.name, d.nameEn, language)}
              </option>
            ))}
          </select>
          )}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <Stat label="إجمالي الحالات" value={doc.cases} />
            <Stat label="ولادات" value={doc.deliveries} />
            <Stat label="عمليات" value={doc.surgeries} />
            <Stat label="مريضات حالياً" value={mine.length} />
            <Stat label="مواعيد قادمة" value={upcoming} />
          </div>
          <Panel title="مقالات المكتبة">
            <p className="text-sm text-muted-foreground">{language === "ar" ? "ضيف مقال جديد أو راجع مقالات زمايلك واقبلها للنشر. مقالك ما بيتنشرش غير لما دكتور تاني يقبله." : "Add an article or review colleagues' articles. Yours is published only after another doctor accepts it."}</p>
            <Link to="/library-admin" className="mt-3 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">{language === "ar" ? "إضافة ومراجعة المقالات" : "Add & review articles"}</Link>
          </Panel>
          {!isAdmin && (
            <Panel title="تعديل التخصص">
              <SpecialtyEditor doctorId={doc.id} specialty={doc.specialty} specialtyEn={doc.specialtyEn} />
            </Panel>
          )}
          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="مواعيد العيادة">
              <ScheduleManager doctorId={doc.id} schedule={doc.schedule} />
            </Panel>
            <Panel title="مواعيد اليوم">
              {appointments.length === 0 ? (
                <DataEmpty message="لا توجد مواعيد بعد." />
              ) : (
                <Table
                  head={["التاريخ", "الوقت", "المريضة", "النوع", "الحالة", ""]}
                  rows={appointments.map((a) => [
                    appointmentDate(a.startsAt),
                    appointmentTime(a.startsAt),
                    displayName(a.patientName, a.patientNameEn, language),
                    t(a.type),
                    <AppointmentStatus key="s" appointment={a} />,
                    <CancelAppointmentButton key="c" appointment={a} by={isAdmin ? "admin" : "doctor"} />,
                  ])}
                />
              )}
            </Panel>
          </div>
          <Panel title="مريضاتي">
            {mine.length === 0 ? (
              <DataEmpty message="لا توجد مريضات لهذا الطبيب بعد." />
            ) : (
              <>
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("ابحثي عن مريضة")}
                  aria-label={t("ابحثي عن مريضة")}
                  className="mb-3 w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:max-w-sm"
                />
                <div className="flex flex-wrap gap-2">
                  {shown.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPid(p.id)}
                      className={`rounded-full border px-4 py-1.5 text-sm ${selected?.id === p.id ? "bg-primary text-primary-foreground" : "bg-card"}`}
                    >
                      {displayName(p.name, p.nameEn, language)}
                    </button>
                  ))}
                  {shown.length === 0 && <span className="text-sm text-muted-foreground">{t("لا توجد نتائج مطابقة.")}</span>}
                </div>
              </>
            )}
          </Panel>
          {selected && (
            <>
              <PatientSummary p={selected} nextVisit={selected.nextVisit} />
              <PatientCard p={selected} />
              <ScansPanel patientId={selected.id} canDelete />
            </>
          )}
        </>
      )}
    </Shell>
  );
}
