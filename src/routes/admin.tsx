import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { changeUserRole, fetchContactMessages, fetchUsers, setMessageHandled, type AppRoleValue } from "@/lib/extras";
import { validatePhone } from "@/lib/validation";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { requireRole, useAuth } from "@/lib/auth";
import { Shell, Panel, Stat, Table, Pill } from "@/components/Shell";
import { DataEmpty, DataError, DataLoading } from "@/components/DataState";
import { egp } from "@/data/clinic";
import { appointmentDate, appointmentTime, billDue, billTotal, fetchAdminData, updateService, validateServiceUpdate, type ServiceView } from "@/lib/clinic-data";
import { AppointmentStatus, CancelAppointmentButton } from "@/components/CancelAppointment";
import { usePreferences } from "@/components/Preferences";
import { displayName, displaySpecialty } from "@/lib/display-name";
import { ScheduleManager } from "@/components/ScheduleManager";
import { InsuranceAdminPanel } from "@/components/InsurancePanels";
import { Switch } from "@/components/ui/switch";
import type { DoctorView } from "@/lib/clinic-data";

import { createStaffAccount, type CreateStaffResult, type StaffRole } from "@/lib/staff.functions";
import { deletePatient } from "@/lib/patient-admin.functions";
import { deleteDoctor } from "@/lib/doctor-admin.functions";
import { Trash2 } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { PatientView } from "@/lib/clinic-data";

export const Route = createFileRoute("/admin")({
  beforeLoad: () => requireRole("admin"),
  head: () => ({
    meta: [
      { title: "لوحة الأدمن — حياة" },
      { name: "description", content: "إدارة الأطباء والتمريض والمرضى والأسعار." },
      { property: "og:title", content: "لوحة الأدمن — حياة" },
      { property: "og:description", content: "إدارة الأطباء والتمريض والمرضى والأسعار." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

/** Charts need the browser to measure width, so render them after mount. */
function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/**
 * Shared Recharts tooltip styling. The default tooltip is a white box with
 * text colored by the series color (pale pink), which is unreadable —
 * especially in dark mode. Use the themed popover surface + foreground so
 * contrast is correct in both light and dark themes.
 */
const CHART_TOOLTIP_PROPS = {
  contentStyle: {
    backgroundColor: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.18)",
    color: "var(--popover-foreground)",
    fontSize: 13,
    padding: "8px 12px",
  },
  labelStyle: { color: "var(--popover-foreground)", fontWeight: 600, marginBottom: 2 },
  itemStyle: { color: "var(--popover-foreground)" },
  cursor: { fill: "var(--muted)", fillOpacity: 0.55 },
} as const;

const CHART_TICK = { fontSize: 11, fill: "var(--muted-foreground)" } as const;

/** Admin creates doctor/nurse accounts; staff only sign in afterwards. */
function StaffAccountPanel() {
  const { t } = usePreferences();
  const qc = useQueryClient();
  const [role, setRole] = useState<StaffRole>("doctor");
  const [result, setResult] = useState<CreateStaffResult | null>(null);
  const mutation = useMutation({
    mutationFn: (input: {
      fullName: string;
      fullNameEn?: string;
      email: string;
      phone: string;
      specialty?: string;
      specialtyEn?: string;
      role: StaffRole;
      mode: "password" | "invite";
    }) => createStaffAccount({ data: input }),
    onSuccess: (r) => {
      setResult(r);
      toast.success(t("تم إنشاء الحساب."));
      void qc.invalidateQueries({ queryKey: ["clinic"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : t("تعذر إنشاء الحساب.")),
  });

  return (
    <Panel title="إضافة طبيب أو تمريض">
      <p className="mb-4 text-sm text-muted-foreground">
        {t("الأطباء والتمريض لا ينشئون حسابات بأنفسهم. أنشئ الحساب هنا وسلّم بيانات الدخول لصاحبه، أو أرسل له دعوة بالبريد ليضع كلمة مروره بنفسه.")}
      </p>
      <form
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          const phoneError = validatePhone(String(fd.get("phone") ?? ""));
          if (phoneError) {
            toast.error(t(phoneError));
            return;
          }
          setResult(null);
          mutation.mutate({
            fullName: String(fd.get("fullName") ?? ""),
            fullNameEn: String(fd.get("fullNameEn") ?? ""),
            email: String(fd.get("email") ?? ""),
            phone: String(fd.get("phone") ?? ""),
            specialty: String(fd.get("specialty") ?? ""),
            specialtyEn: String(fd.get("specialtyEn") ?? ""),
            role: String(fd.get("role")) as StaffRole,
            mode: String(fd.get("mode")) as "password" | "invite",
          });
          e.currentTarget.reset();
        }}
      >
        <input name="fullName" required placeholder={t("الاسم الكامل")} aria-label={t("الاسم الكامل")} className="rounded-xl border bg-background px-4 py-2.5 text-sm" />
        <input name="fullNameEn" dir="ltr" placeholder={t("الاسم بالإنجليزية (اختياري)")} aria-label={t("الاسم بالإنجليزية (اختياري)")} className="rounded-xl border bg-background px-4 py-2.5 text-sm" />
        <input name="email" type="email" required dir="ltr" placeholder="name@example.com" aria-label={t("البريد الإلكتروني")} className="rounded-xl border bg-background px-4 py-2.5 text-sm" />
        <input name="phone" dir="ltr" inputMode="numeric" maxLength={11} placeholder="01012345678" aria-label={t("رقم الهاتف (اختياري)")} className="rounded-xl border bg-background px-4 py-2.5 text-sm" />
        <select name="role" value={role} onChange={(e) => setRole(e.target.value as StaffRole)} aria-label={t("الدور")} className="rounded-xl border bg-background px-4 py-2.5 text-sm">
          <option value="doctor">{t("طبيب")}</option>
          <option value="nurse">{t("تمريض")}</option>
        </select>
        {role === "doctor" && (
          <>
            <input name="specialty" placeholder={t("التخصص (اختياري)")} aria-label={t("التخصص (اختياري)")} className="rounded-xl border bg-background px-4 py-2.5 text-sm" />
            <input name="specialtyEn" dir="ltr" placeholder={t("التخصص بالإنجليزية (اختياري)")} aria-label={t("التخصص بالإنجليزية (اختياري)")} className="rounded-xl border bg-background px-4 py-2.5 text-sm" />
          </>
        )}
        <select name="mode" aria-label={t("طريقة التسليم")} className="rounded-xl border bg-background px-4 py-2.5 text-sm">
          <option value="password">{t("كلمة مرور مؤقتة أسلّمها بنفسي")}</option>
          <option value="invite">{t("دعوة بالبريد الإلكتروني")}</option>
        </select>
        <button
          type="submit"
          disabled={mutation.isPending}
          className="btn-grow rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {mutation.isPending ? t("جاري إنشاء الحساب...") : t("إنشاء الحساب")}
        </button>
      </form>
      {result && (
        <div role="status" className="mt-4 rounded-xl bg-secondary p-4 text-sm">
          <p className="font-semibold">{t("تم إنشاء الحساب بنجاح.")}</p>
          <p className="mt-1" dir="ltr">{result.email}</p>
          {result.temporaryPassword ? (
            <>
              <p className="mt-1">
                {t("كلمة المرور المؤقتة")}: <b dir="ltr">{result.temporaryPassword}</b>
              </p>
              <p className="mt-1 text-muted-foreground">
                {t("سلّمها لصاحب الحساب مرة واحدة واطلب منه تغييرها بعد أول دخول. لن تظهر هنا مرة أخرى.")}
              </p>
              <button
                type="button"
                className="mt-2 rounded-full border bg-card px-4 py-1.5 text-xs font-medium hover:bg-accent"
                onClick={() =>
                  void navigator.clipboard.writeText(
                    `${result.email} / ${result.temporaryPassword}`,
                  )
                }
              >
                {t("نسخ بيانات الدخول")}
              </button>
            </>
          ) : (
            <p className="mt-1 text-muted-foreground">
              {t("تم إرسال دعوة بالبريد ليضع كلمة مروره بنفسه.")}
            </p>
          )}
        </div>
      )}
    </Panel>
  );
}

/** Admin manages any doctor's weekly clinic schedule. */
function ScheduleAdminPanel({ doctors }: { doctors: DoctorView[] }) {
  const { language, t } = usePreferences();
  const [docId, setDocId] = useState<string | null>(null);
  const doc = doctors.find((d) => d.id === docId) ?? doctors[0];
  return (
    <Panel title="إدارة مواعيد الأطباء">
      {doctors.length === 0 || !doc ? (
        <DataEmpty message="لا توجد بيانات." />
      ) : (
        <>
          <select
            aria-label={t("اختر الطبيب")}
            value={doc.id}
            onChange={(e) => setDocId(e.target.value)}
            className="mb-4 rounded-lg border bg-card px-3 py-2"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {displayName(d.name, d.nameEn, language)}
              </option>
            ))}
          </select>
          <ScheduleManager key={doc.id} doctorId={doc.id} schedule={doc.schedule} />
        </>
      )}
    </Panel>
  );
}

/** Admin deletes a patient (record, appointments, bills, files, account). */
function DeletePatientButton({ patient }: { patient: PatientView }) {
  const { language } = usePreferences();
  const qc = useQueryClient();
  const ar = language === "ar";
  const name = displayName(patient.name, patient.nameEn, language);
  const mutation = useMutation({
    mutationFn: () => deletePatient({ data: { patientId: patient.id } }),
    onSuccess: () => {
      toast.success(ar ? "تم حذف المريضة." : "Patient deleted.");
      void qc.invalidateQueries({ queryKey: ["clinic"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : ar ? "تعذر حذف المريضة." : "Couldn't delete the patient."),
  });
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" disabled={mutation.isPending} className="inline-flex items-center gap-1.5 rounded-full border border-destructive/50 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-60">
          <Trash2 className="size-3.5" /> {ar ? "حذف" : "Delete"}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{ar ? `حذف المريضة ${name}؟` : `Delete patient ${name}?`}</AlertDialogTitle>
          <AlertDialogDescription>
            {ar
              ? "سيتم حذف ملف المريضة ومواعيدها وفواتيرها وملفاتها وحساب دخولها نهائياً، ولا يمكن التراجع عن هذا الإجراء."
              : "This permanently deletes the patient's record, appointments, bills, files and login account. This cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{ar ? "إلغاء" : "Cancel"}</AlertDialogCancel>
          <AlertDialogAction
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {mutation.isPending ? (ar ? "جاري الحذف..." : "Deleting...") : ar ? "حذف نهائي" : "Delete permanently"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Admin deletes a doctor (schedule, upcoming appointments cancelled, account). */
function DeleteDoctorButton({ doctor }: { doctor: DoctorView }) {
  const { language } = usePreferences();
  const qc = useQueryClient();
  const ar = language === "ar";
  const name = displayName(doctor.name, doctor.nameEn, language);
  const mutation = useMutation({
    mutationFn: () => deleteDoctor({ data: { doctorId: doctor.id } }),
    onSuccess: () => {
      toast.success(ar ? "تم حذف الطبيب." : "Doctor deleted.");
      void qc.invalidateQueries({ queryKey: ["clinic"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : ar ? "تعذر حذف الطبيب." : "Couldn't delete the doctor."),
  });
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" disabled={mutation.isPending} className="inline-flex items-center gap-1.5 rounded-full border border-destructive/50 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-60">
          <Trash2 className="size-3.5" /> {ar ? "حذف" : "Delete"}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{ar ? `حذف الطبيب ${name}؟` : `Delete doctor ${name}?`}</AlertDialogTitle>
          <AlertDialogDescription>
            {ar
              ? "سيتم حذف الطبيب ومواعيد عيادته وحساب دخوله نهائياً، وإلغاء مواعيده القادمة مع إظهار السبب للمريضات. ملفات المريضات وسجل المواعيد السابقة يبقيان بدون طبيب معيّن. لا يمكن التراجع عن هذا الإجراء."
              : "This permanently deletes the doctor, their clinic schedule and login account, and cancels their upcoming appointments with the reason shown to patients. Patient records and past appointment history are kept with no doctor assigned. This cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{ar ? "إلغاء" : "Cancel"}</AlertDialogCancel>
          <AlertDialogAction
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {mutation.isPending ? (ar ? "جاري الحذف..." : "Deleting...") : ar ? "حذف نهائي" : "Delete permanently"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Admin edits service prices and toggles availability (migration 0013). */
function ServiceRowEditor({ service }: { service: ServiceView }) {
  const { t } = usePreferences();
  const qc = useQueryClient();
  const [price, setPrice] = useState(String(service.price));
  const [available, setAvailable] = useState(service.available);
  // Re-sync when the row refetches after a save.
  useEffect(() => { setPrice(String(service.price)); setAvailable(service.available); }, [service.price, service.available]);
  const mutation = useMutation({
    mutationFn: () => updateService(service.id, { price: Number(price), available }),
    onSuccess: () => {
      toast.success(t("تم حفظ الخدمة."));
      void qc.invalidateQueries({ queryKey: ["clinic"] });
    },
    onError: (e) => toast.error(e instanceof Error ? t(e.message) : t("تعذر حفظ الخدمة.")),
  });
  const dirty = Number(price) !== service.price || available !== service.available;
  return (
    <li className={`flex flex-wrap items-center gap-3 py-3 ${available ? "" : "opacity-60"}`}>
      <span className="min-w-36 flex-1 font-medium">{t(service.name)}</span>
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">{t("السعر")}</span>
        <input
          type="number" min={0} step="any" inputMode="decimal" dir="ltr" value={price}
          onChange={(e) => setPrice(e.target.value)}
          aria-label={`${t("السعر")} — ${t(service.name)}`}
          className="w-28 rounded-xl border bg-background px-3 py-2 text-sm"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Switch checked={available} onCheckedChange={setAvailable} aria-label={`${t("متاحة")} — ${t(service.name)}`} />
        <span>{available ? t("متاحة") : t("غير متاحة حالياً")}</span>
      </label>
      <button
        type="button"
        disabled={!dirty || mutation.isPending}
        onClick={() => {
          const invalid = validateServiceUpdate(Number(price));
          if (invalid) { toast.error(t(invalid)); return; }
          mutation.mutate();
        }}
        className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
      >
        {t("حفظ")}
      </button>
    </li>
  );
}

function ServicesAdminPanel({ services }: { services: ServiceView[] }) {
  const { t } = usePreferences();
  return (
    <Panel title="الخدمات والأسعار">
      <p className="mb-2 text-sm text-muted-foreground">
        {t("عدّلي سعر أي خدمة وفعّليها أو وقّفيها. التغيير بيظهر في الصفحة الرئيسية والحجز على طول.")}
      </p>
      {services.length === 0 ? (
        <DataEmpty message="لا توجد خدمات متاحة حالياً." />
      ) : (
        <ul className="divide-y">
          {services.map((s) => <ServiceRowEditor key={s.id} service={s} />)}
        </ul>
      )}
    </Panel>
  );
}

function Admin() {
  const { language, t } = usePreferences();
  const mounted = useMounted();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const { session, role } = useAuth();
  const query = useQuery({
    queryKey: ["clinic", "admin"],
    queryFn: fetchAdminData,
    enabled: !!session && role === "admin",
  });
  const data = query.data;
  const inbox = useQuery({
    queryKey: ["clinic", "contact"],
    queryFn: fetchContactMessages,
    enabled: !!session && role === "admin",
  });
  const toggleHandled = useMutation({
    mutationFn: (v: { id: string; handled: boolean }) => setMessageHandled(v.id, v.handled),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["clinic", "contact"] }),
    onError: () => toast.error(t("تعذر الحفظ.")),
  });
  const users = useQuery({
    queryKey: ["clinic", "users"],
    queryFn: fetchUsers,
    enabled: !!session && role === "admin",
  });
  const roleMutation = useMutation({
    mutationFn: (v: { id: string; role: AppRoleValue }) => changeUserRole(v.id, v.role),
    onSuccess: () => {
      toast.success(t("تم تحديث الدور."));
      void qc.invalidateQueries({ queryKey: ["clinic"] });
    },
    onError: () => toast.error(t("تعذر تحديث الدور.")),
  });
  const newMessages = inbox.data?.filter((m) => !m.handled).length ?? 0;

  // Chart data derived from the admin query (no extra requests).
  const revenueData = useMemo(
    () =>
      data
        ? [
            { name: t("المدفوع"), value: Math.max(data.revenue - data.due, 0) },
            { name: t("المتبقي"), value: data.due },
          ]
        : [],
    [data, t],
  );
  const casesData = useMemo(
    () => (data ? data.doctors.map((d) => ({ name: displayName(d.name, d.nameEn, language), cases: d.cases })) : []),
    [data, t],
  );
  const statusData = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const p of data.patients) counts.set(p.status, (counts.get(p.status) ?? 0) + 1);
    return [...counts].map(([name, value]) => ({ name: t(name), value }));
  }, [data, t]);
  const filteredPatients = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.patients;
    return data.patients.filter((p) =>
      `${p.name} ${p.nameEn ?? ""} ${p.doctorName ?? ""} ${p.doctorNameEn ?? ""}`.toLowerCase().includes(q),
    );
  }, [data, search, t]);

  return (
    <Shell title="لوحة الأدمن" subtitle="نظرة شاملة على القسم">
      {query.isPending ? (
        <DataLoading />
      ) : query.isError || !data ? (
        <DataError onRetry={() => void query.refetch()} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <Stat label="الأطباء" value={data.doctors.length} />
            <Stat label="التمريض" value={data.nurses.length} />
            <Stat label="إجمالي الفواتير" value={egp(data.revenue, language)} />
            <Stat label="مستحق غير مدفوع" value={egp(data.due, language)} />
            <Stat label="رسائل جديدة" value={newMessages} />
          </div>
          {mounted && (
            <div className="grid gap-6 lg:grid-cols-3">
              <Panel title="الإيرادات والمتبقي">
                <div className="h-56" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={revenueData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3}>
                        {revenueData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i]} />
                        ))}
                      </Pie>
                      <Tooltip {...CHART_TOOLTIP_PROPS} formatter={(v) => egp(Number(v), language)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex justify-center gap-4 text-xs text-muted-foreground">
                  {revenueData.map((d, i) => (
                    <span key={d.name} className="inline-flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full" style={{ background: CHART_COLORS[i] }} />
                      {d.name}
                    </span>
                  ))}
                </div>
              </Panel>
              <Panel title="عدد الحالات لكل طبيب">
                <div className="h-56" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={casesData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="name" tick={CHART_TICK} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} tick={CHART_TICK} tickLine={false} axisLine={false} width={28} />
                      <Tooltip {...CHART_TOOLTIP_PROPS} />
                      <Bar dataKey="cases" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
              <Panel title="المرضى حسب الحالة">
                <div className="h-56" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={80}>
                        {statusData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip {...CHART_TOOLTIP_PROPS} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
                  {statusData.map((d, i) => (
                    <span key={d.name} className="inline-flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                      {d.name} ({d.value})
                    </span>
                  ))}
                </div>
              </Panel>
            </div>
          )}
          <Panel title="الأطباء وعدد الحالات">
            <Table
              head={[
                "الاسم",
                "التخصص",
                "الخبرة",
                "إجمالي الحالات",
                "ولادات",
                "عمليات",
                "المواعيد",
                "الهاتف",
                "",
              ]}
              rows={data.doctors.map((d) => [
                <b key="n">{displayName(d.name, d.nameEn, language)}</b>,
                displaySpecialty(d.specialty, d.specialtyEn, language, t),
                `${d.years} ${t("سنة")}`,
                d.cases,
                d.deliveries,
                d.surgeries,
                <div key="s" className="flex flex-wrap gap-1">
                  {d.schedule.map((s) => (
                    <Pill key={s.id ?? `${s.day}-${s.from}`}>
                      {t(s.day)} {s.from}-{s.to}
                    </Pill>
                  ))}
                </div>,
                d.phone ?? t("غير مسجل"),
                <DeleteDoctorButton key="del" doctor={d} />,
              ])}
            />
          </Panel>
          <Panel title="المواعيد">
            {data.appointments.length === 0 ? (
              <DataEmpty message="لا توجد مواعيد بعد." />
            ) : (
              <Table
                head={["التاريخ", "الوقت", "المريضة", "الطبيب", "النوع", "الحالة", ""]}
                rows={data.appointments.map((a) => [
                  appointmentDate(a.startsAt),
                  appointmentTime(a.startsAt),
                  displayName(a.patientName, a.patientNameEn, language),
                  a.doctorName ? displayName(a.doctorName, a.doctorNameEn, language) : "-",
                  t(a.type),
                  <AppointmentStatus key="s" appointment={a} />,
                  <CancelAppointmentButton key="c" appointment={a} by="admin" />,
                ])}
              />
            )}
          </Panel>
          <Panel title="مقالات المكتبة">
            <p className="text-sm text-muted-foreground">{language === "ar" ? "مقالات الدكاترة بتفضل مستنية، والأدمن فقط هو اللي يقدر يقبلها وينشرها أو يرفضها." : "Doctor articles stay pending; only an admin can accept and publish, or reject them."}</p>
            <Link to="/library-admin" className="mt-3 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">{language === "ar" ? "مراجعة وقبول المقالات" : "Review & accept articles"}</Link>
          </Panel>
          <ScheduleAdminPanel doctors={data.doctors} />
          <ServicesAdminPanel services={data.services} />
          <InsuranceAdminPanel services={data.services} />
          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="التمريض">
              <Table
                head={["الاسم", "الوردية", "القسم"]}
                rows={data.nurses.map((n) => [displayName(n.name, n.nameEn, language), n.shift ? t(n.shift) : t("غير مسجل"), n.ward ? t(n.ward) : t("غير مسجل")])}
              />
            </Panel>
          </div>
          <StaffAccountPanel />
          <Panel title="المستخدمون والصلاحيات">
            <p className="mb-4 text-sm text-muted-foreground">
              {t("اختاري الدور المناسب لكل مستخدم. الأطباء والتمريض يحتاجون موافقتك هنا.")}
            </p>
            {users.isPending ? (
              <DataLoading />
            ) : users.isError ? (
              <DataError onRetry={() => void users.refetch()} />
            ) : users.data.length === 0 ? (
              <DataEmpty message="لا توجد بيانات." />
            ) : (
              <ul className="divide-y">
                {users.data.map((u) => {
                  const self = u.id === session?.user.id;
                  return (
                    <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <div className="font-semibold" dir="auto">{displayName(u.name, u.nameEn, language)}{self && <span className="ms-2 text-xs text-primary">({t("حسابك")})</span>}</div>
                        {u.phone && <div className="text-xs text-muted-foreground" dir="ltr">{u.phone}</div>}
                      </div>
                      <select
                        aria-label={t("الدور")}
                        value={u.role ?? ""}
                        disabled={self || roleMutation.isPending}
                        onChange={(e) => roleMutation.mutate({ id: u.id, role: e.target.value as AppRoleValue })}
                        className="rounded-full border bg-background px-4 py-1.5 text-sm disabled:opacity-60"
                      >
                        {u.role === null && <option value="" disabled>—</option>}
                        <option value="admin">{t("الأدمن")}</option>
                        <option value="doctor">{t("الدكتور")}</option>
                        <option value="nurse">{t("التمريض")}</option>
                        <option value="patient">{t("المريضة")}</option>
                      </select>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
          <Panel title="رسائل التواصل">
            {inbox.isPending ? (
              <DataLoading />
            ) : inbox.isError ? (
              <DataError onRetry={() => void inbox.refetch()} />
            ) : inbox.data.length === 0 ? (
              <DataEmpty message="لا توجد رسائل بعد." />
            ) : (
              <ul className="space-y-3">
                {inbox.data.map((m) => (
                  <li key={m.id} className={`rounded-xl border p-4 ${m.handled ? "bg-muted/50 opacity-75" : "bg-card"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-semibold" dir="auto">{m.name}</div>
                      <div className="text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString(language === "ar" ? "ar-EG" : "en-GB")}</div>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground" dir="ltr">
                      {m.email && <span>{m.email}</span>}
                      {m.phone && <span>{m.phone}</span>}
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed" dir="auto">{m.message}</p>
                    <button
                      type="button"
                      onClick={() => toggleHandled.mutate({ id: m.id, handled: !m.handled })}
                      className="mt-3 rounded-full border px-3 py-1 text-xs font-medium hover:bg-accent"
                    >
                      {m.handled ? t("إعادة فتح") : t("وضع علامة تمت المعالجة")}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="المرضى">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("ابحثي عن مريضة بالاسم أو الطبيب")}
              aria-label={t("ابحثي عن مريضة بالاسم أو الطبيب")}
              className="mb-4 w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {data.patients.length === 0 ? (
              <DataEmpty message="لا توجد مريضات بعد." />
            ) : filteredPatients.length === 0 ? (
              <DataEmpty message="لا توجد نتائج مطابقة." />
            ) : (
              <Table
                head={["الاسم", "السن", "الحالة", "الطبيب", "الغرفة", "الفاتورة", "المتبقي", ""]}
                rows={filteredPatients.map((p) => [
                  <b key="n">{displayName(p.name, p.nameEn, language)}</b>,
                  p.age ?? t("غير مسجل"),
                  <Pill key="s">{t(p.status)}</Pill>,
                  p.doctorName ? displayName(p.doctorName, p.doctorNameEn, language) : t("لا يوجد طبيب معيّن بعد"),
                  p.room ? t(p.room) : t("غير مسجل"),
                  egp(billTotal(p.bills), language),
                  egp(billDue(p.bills), language),
                  <DeletePatientButton key="del" patient={p} />,
                ])}
              />
            )}
          </Panel>
        </>
      )}
    </Shell>
  );
}
