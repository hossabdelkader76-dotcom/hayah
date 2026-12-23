import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { requireRole, useAuth } from "@/lib/auth";
import { useState } from "react";
import { Shell, Panel, Table } from "@/components/Shell";
import { DataEmpty, DataError, DataLoading } from "@/components/DataState";
import { PatientCard } from "@/components/PatientCard";
import { PatientSummary } from "@/components/PatientSummary";
import { PregnancyWeekView } from "@/components/PregnancyWeekView";
import { PregnancyTools } from "@/components/PregnancyTools";
import { ScansPanel } from "@/components/ScansPanel";
import { BookingSection } from "@/components/BookingSection";
import { PatientInsurancePanel } from "@/components/InsurancePanels";
import { fetchInsurance, priceForService } from "@/lib/insurance";
import { AppointmentStatus, CancelAppointmentButton } from "@/components/CancelAppointment";
import { OnboardingTour } from "@/components/OnboardingTour";
import { egp } from "@/data/clinic";
import { appointmentDate, appointmentTime, fetchPatientData } from "@/lib/clinic-data";
import { usePreferences } from "@/components/Preferences";
import { displayName } from "@/lib/display-name";

import { ArticleCard } from "@/components/ArticleCard";
import { articleForCondition } from "@/data/articles";

export const Route = createFileRoute("/patient")({
  beforeLoad: () => requireRole("patient"),
  head: () => ({
    meta: [
      { title: "واجهة المريضة — حياة" },
      { name: "description", content: "ملف المريضة ومواعيدها والفواتير وقائمة الأسعار." },
      { property: "og:title", content: "واجهة المريضة — حياة" },
      { property: "og:description", content: "ملف المريضة ومواعيدها والفواتير وقائمة الأسعار." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PatientPage,
});

function PatientPage() {
  const { language, t } = usePreferences();
  const { session, role } = useAuth();
  const isAdmin = role === "admin";
  const [pid, setPid] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["clinic", "patient", session?.user.id, isAdmin],
    queryFn: () => fetchPatientData(session!.user.id, isAdmin),
    enabled: !!session && (role === "patient" || isAdmin),
  });
  const data = query.data;
  // Patients only ever receive their own row; the chooser is admin-only.
  const p = data?.patients.find((x) => x.id === pid) ?? data?.patients[0];
  const doc = data?.doctors.find((d) => d.id === p?.doctorId);
  const myAppointments = p ? (data?.appointments.filter((a) => a.patientId === p.id) ?? []) : [];
  const nextAppointment = myAppointments.find((a) => a.status !== "cancelled" && new Date(a.startsAt).getTime() >= Date.now());
  const nextVisitLabel =
    p?.nextVisit ?? (nextAppointment ? appointmentDate(nextAppointment.startsAt) : null);
  const suggested = p ? articleForCondition(p.status ?? "") : undefined;
  const insurance = useQuery({
    queryKey: ["clinic", "insurance", p?.id],
    queryFn: () => fetchInsurance(p!.id),
    enabled: !!p,
  });

  return (
    <Shell
      title={p ? `${t("أهلاً")}، ${displayName(p.name, p.nameEn, language)}` : "واجهة المريضة"}
      subtitle={
        p
          ? nextVisitLabel
            ? `${t("موعدك القادم")}: ${nextVisitLabel}${doc ? ` ${t("مع")} ${displayName(doc.name, doc.nameEn, language)}` : ""}`
            : t("لا يوجد موعد قادم")
          : "ملفي، مواعيدي، والفواتير"
      }
    >
      <OnboardingTour />
      {query.isPending ? (
        <DataLoading />
      ) : query.isError || !data ? (
        <DataError onRetry={() => void query.refetch()} />
      ) : !p && isAdmin ? (
        <Panel title="ملف المريضة">
          <DataEmpty message="لا يوجد ملف مريضة مرتبط بحسابك بعد. تواصل مع إدارة القسم لإنشاء ملفك." />
        </Panel>
      ) : !p ? (
        // New patient with no record yet: pregnancy view + profile/booking.
        <>
        <PregnancyWeekView />
        <PregnancyTools />
        <BookingSection
          userId={session!.user.id}
          accountName={(session!.user.user_metadata?.["full_name"] as string | undefined) ?? ""}
          patient={null}
          doctors={data.doctors}
          services={data.services}
          onChanged={() => void query.refetch()}
        />
        </>
      ) : (
        <>
          {isAdmin && (
            <select
              aria-label={t("اختر المريضة")}
              value={p.id}
              onChange={(e) => setPid(e.target.value)}
              className="rounded-lg border bg-card px-3 py-2"
            >
              {data.patients.map((x) => (
                <option key={x.id} value={x.id}>
                  {displayName(x.name, x.nameEn, language)}
                </option>
              ))}
            </select>
          )}
          <PatientSummary p={p} nextVisit={nextVisitLabel} />
          <PregnancyWeekView initialWeek={p.pregnancyWeek} />
          <PregnancyTools />
          <PatientCard p={p} />
          <PatientInsurancePanel patientId={p.id} readOnly={isAdmin} />
          <div data-tour="files">
            <ScansPanel patientId={p.id} canDelete={isAdmin} />
          </div>
          {!isAdmin && (
            <div data-tour="booking" id="booking">
            <BookingSection
              userId={session!.user.id}
              accountName={
                (session!.user.user_metadata?.["full_name"] as string | undefined) ?? p.name
              }
              patient={p}
              doctors={data.doctors}
              services={data.services}
              onChanged={() => void query.refetch()}
            />
            </div>
          )}
          <div data-tour="appointments">
          <Panel title="مواعيدي">
            {myAppointments.length === 0 ? (
              <DataEmpty message="لا توجد مواعيد بعد." />
            ) : (
              <Table
                head={["التاريخ", "الوقت", "الطبيب", "النوع", "الحالة", ""]}
                rows={myAppointments.map((a) => [
                  appointmentDate(a.startsAt),
                  appointmentTime(a.startsAt),
                  a.doctorName ? displayName(a.doctorName, a.doctorNameEn, language) : t("لا يوجد طبيب معيّن بعد"),
                  t(a.type),
                  <AppointmentStatus key="s" appointment={a} />,
                  a.status === "cancelled" ? (
                    <a key="b" href="#booking" className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      {t("احجزي من جديد")}
                    </a>
                  ) : isAdmin ? null : (
                    <CancelAppointmentButton key="c" appointment={a} by="patient" />
                  ),
                ])}
              />
            )}
          </Panel>
          </div>
          {suggested && (
            <Panel title="مقال مقترح لحالتك">
              <div className="max-w-md">
                <ArticleCard article={suggested} />
              </div>
            </Panel>
          )}
          {doc && (
            <Panel title={`${t("مواعيد")} ${displayName(doc.name, doc.nameEn, language)}`}>
              {doc.schedule.length === 0 ? (
                <DataEmpty message="لا توجد مواعيد بعد." />
              ) : (
                <Table
                  head={["اليوم", "من", "إلى"]}
                  rows={doc.schedule.map((s) => [t(s.day), s.from, s.to])}
                />
              )}
            </Panel>
          )}
          <div data-tour="prices">
          <Panel title="قائمة أسعار الخدمات">
            <Table
              head={["الخدمة", "السعر الأصلي", "خصم التأمين", "المبلغ النهائي"]}
              rows={data.services.map((s) => {
                const bd = priceForService(insurance.data, s);
                return [
                  <span key="n" className={s.available ? "" : "opacity-60"}>
                    {t(s.name)}
                    {!s.available && (
                      <span className="ms-2 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                        {t("غير متاحة حالياً")}
                      </span>
                    )}
                  </span>,
                  egp(bd.original, language),
                  bd.discountAmount > 0
                    ? `-${egp(bd.discountAmount, language)} (${bd.discountPercent}%)`
                    : "—",
                  <b key="p" className={s.available ? "text-primary" : "text-muted-foreground line-through"}>
                    {egp(bd.final, language)}
                  </b>,
                ];
              })}
            />
          </Panel>
          </div>
        </>
      )}
    </Shell>
  );
}
