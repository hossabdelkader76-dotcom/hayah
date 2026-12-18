import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { changeUserRole, fetchContactMessages, fetchUsers, setMessageHandled, type AppRoleValue } from "@/lib/extras";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { requireRole, useAuth } from "@/lib/auth";
import { Shell, Panel, Stat, Table, Pill } from "@/components/Shell";
import { DataEmpty, DataError, DataLoading } from "@/components/DataState";
import { egp } from "@/data/clinic";
import { billDue, billTotal, fetchAdminData } from "@/lib/clinic-data";
import { usePreferences } from "@/components/Preferences";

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
    () => (data ? data.doctors.map((d) => ({ name: t(d.name), cases: d.cases })) : []),
    [data, t],
  );
  const statusData = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const p of data.patients) counts.set(p.status, (counts.get(p.status) ?? 0) + 1);
    return [...counts].map(([name, value]) => ({ name, value }));
  }, [data]);
  const filteredPatients = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.patients;
    return data.patients.filter((p) =>
      `${p.name} ${p.doctorName ?? ""} ${t(p.name)} ${p.doctorName ? t(p.doctorName) : ""}`.toLowerCase().includes(q),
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
                      <Tooltip formatter={(v) => egp(Number(v), language)} />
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
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={28} />
                      <Tooltip cursor={{ fill: "var(--muted)" }} />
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
                      <Tooltip />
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
              ]}
              rows={data.doctors.map((d) => [
                <b key="n">{t(d.name)}</b>,
                t(d.specialty),
                `${d.years} ${t("سنة")}`,
                d.cases,
                d.deliveries,
                d.surgeries,
                <div key="s" className="flex flex-wrap gap-1">
                  {d.schedule.map((s) => (
                    <Pill key={s.day}>
                      {t(s.day)} {s.from}-{s.to}
                    </Pill>
                  ))}
                </div>,
                d.phone ?? t("غير مسجل"),
              ])}
            />
          </Panel>
          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="قائمة الأسعار">
              <Table
                head={["الخدمة", "السعر"]}
                rows={data.services.map((s) => [
                  t(s.name),
                  <b key="p" className="text-primary">
                    {egp(s.price, language)}
                  </b>,
                ])}
              />
            </Panel>
            <Panel title="التمريض">
              <Table
                head={["الاسم", "الوردية", "القسم"]}
                rows={data.nurses.map((n) => [t(n.name), t(n.shift), t(n.ward)])}
              />
            </Panel>
          </div>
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
                        <div className="font-semibold" dir="auto">{u.name}{self && <span className="ms-2 text-xs text-primary">({t("حسابك")})</span>}</div>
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
                head={["الاسم", "السن", "الحالة", "الطبيب", "الغرفة", "الفاتورة", "المتبقي"]}
                rows={filteredPatients.map((p) => [
                  <b key="n">{t(p.name)}</b>,
                  p.age ?? t("غير مسجل"),
                  <Pill key="s">{p.status}</Pill>,
                  p.doctorName ? t(p.doctorName) : t("لا يوجد طبيب معيّن بعد"),
                  p.room ?? t("غير مسجل"),
                  egp(billTotal(p.bills), language),
                  egp(billDue(p.bills), language),
                ])}
              />
            )}
          </Panel>
        </>
      )}
    </Shell>
  );
}
