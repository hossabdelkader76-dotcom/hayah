import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Panel } from "@/components/Shell";
import { DataEmpty } from "@/components/DataState";
import { usePreferences } from "@/components/Preferences";
import { Switch } from "@/components/ui/switch";
import type { ServiceView } from "@/lib/clinic-data";
import {
  clampPercent,
  companyName,
  createInsuranceCompany,
  deleteInsuranceCompany,
  fetchInsurance,
  removePatientInsurance,
  savePatientInsurance,
  setServiceDiscount,
  updateInsuranceCompany,
  type InsuranceCompany,
} from "@/lib/insurance";

const inputClass = "rounded-xl border bg-background px-3 py-2 text-sm";
const primaryBtn =
  "rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50";

/** Patient saves her medical-insurance company/plan; discount then applies automatically. */
export function PatientInsurancePanel({
  patientId,
  readOnly = false,
}: {
  patientId: string;
  readOnly?: boolean;
}) {
  const { language, t } = usePreferences();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["clinic", "insurance", patientId],
    queryFn: () => fetchInsurance(patientId),
  });
  const data = query.data;
  const [companyId, setCompanyId] = useState("");
  const [planName, setPlanName] = useState("");
  const [memberNumber, setMemberNumber] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    if (data?.mine && !prefilled) {
      setPrefilled(true);
      setCompanyId(data.mine.companyId);
      setPlanName(data.mine.planName);
      setMemberNumber(data.mine.memberNumber);
      setValidUntil(data.mine.validUntil ?? "");
    }
  }, [data, prefilled]);

  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: ["clinic", "insurance"] });
    void qc.invalidateQueries({ queryKey: ["clinic", "patient"] });
  };
  const save = useMutation({
    mutationFn: () =>
      savePatientInsurance({
        patientId,
        companyId,
        planName,
        memberNumber,
        validUntil: validUntil || null,
      }),
    onSuccess: () => {
      toast.success(t("تم حفظ التأمين الطبي."));
      invalidate();
    },
    onError: () => toast.error(t("تعذر حفظ التأمين الطبي.")),
  });
  const remove = useMutation({
    mutationFn: () => removePatientInsurance(patientId),
    onSuccess: () => {
      setCompanyId("");
      setPlanName("");
      setMemberNumber("");
      setValidUntil("");
      toast.success(t("تم حذف التأمين الطبي."));
      invalidate();
    },
    onError: () => toast.error(t("تعذر حذف التأمين الطبي.")),
  });

  const mine = data?.mine;
  const myCompany = mine ? data?.companies.find((c) => c.id === mine.companyId) : undefined;

  return (
    <Panel title="التأمين الطبي">
      {!data?.available ? (
        <p className="text-sm text-muted-foreground">
          {t("التأمين الطبي غير مفعّل بعد. تواصلي مع إدارة القسم.")}
        </p>
      ) : (
        <div className="grid gap-4">
          {myCompany ? (
            <p className="rounded-xl bg-primary/5 p-3 text-sm">
              <b>{companyName(myCompany, language)}</b>
              {mine?.planName ? ` — ${mine.planName}` : ""} ·{" "}
              {t("خصم")} {myCompany.defaultDiscountPercent}%
              <span className="block text-muted-foreground">
                {t("الخصم بيطبق تلقائياً على أسعار الخدمات والفواتير حسب شركتك، ونسبة بعض الخدمات ممكن تختلف.")}
              </span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t("عندك تأمين طبي؟ اختاري الشركة وهنطبق الخصم تلقائياً على أسعار الخدمات والفواتير.")}
            </p>
          )}
          {!readOnly && (
            <form
              className="grid gap-3 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!companyId) {
                  toast.error(t("يرجى اختيار شركة التأمين."));
                  return;
                }
                save.mutate();
              }}
            >
              <select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                aria-label={t("شركة التأمين")}
                className={inputClass}
              >
                <option value="">{t("شركة التأمين")}</option>
                {data.companies
                  .filter((c) => c.active)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {companyName(c, language)} — {t("خصم")} {c.defaultDiscountPercent}%
                    </option>
                  ))}
              </select>
              <input
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder={t("اسم الخطة (اختياري)")}
                aria-label={t("اسم الخطة (اختياري)")}
                className={inputClass}
              />
              <input
                value={memberNumber}
                onChange={(e) => setMemberNumber(e.target.value)}
                placeholder={t("رقم العضوية (اختياري)")}
                aria-label={t("رقم العضوية (اختياري)")}
                dir="ltr"
                className={inputClass}
              />
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">{t("ساري حتى")}</span>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  aria-label={t("ساري حتى")}
                  className={inputClass}
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={save.isPending} className={primaryBtn}>
                  {t("حفظ التأمين")}
                </button>
                {mine && (
                  <button
                    type="button"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate()}
                    className="rounded-full border border-destructive/50 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                  >
                    {t("حذف التأمين")}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}
    </Panel>
  );
}

function CompanyRow({ company }: { company: InsuranceCompany }) {
  const { language, t } = usePreferences();
  const qc = useQueryClient();
  const [percent, setPercent] = useState(String(company.defaultDiscountPercent));
  const [active, setActive] = useState(company.active);
  useEffect(() => {
    setPercent(String(company.defaultDiscountPercent));
    setActive(company.active);
  }, [company.defaultDiscountPercent, company.active]);
  const invalidate = () => void qc.invalidateQueries({ queryKey: ["clinic", "insurance"] });
  const save = useMutation({
    mutationFn: () =>
      updateInsuranceCompany(company.id, {
        defaultDiscountPercent: clampPercent(Number(percent)),
        active,
      }),
    onSuccess: () => {
      toast.success(t("تم حفظ شركة التأمين."));
      invalidate();
    },
    onError: () => toast.error(t("تعذر حفظ شركة التأمين.")),
  });
  const del = useMutation({
    mutationFn: () => deleteInsuranceCompany(company.id),
    onSuccess: () => {
      toast.success(t("تم حذف شركة التأمين."));
      invalidate();
    },
    onError: () => toast.error(t("تعذر حذف شركة التأمين.")),
  });
  const dirty =
    clampPercent(Number(percent)) !== company.defaultDiscountPercent ||
    active !== company.active;
  return (
    <li className={`flex flex-wrap items-center gap-3 py-3 ${active ? "" : "opacity-60"}`}>
      <span className="min-w-36 flex-1 font-medium">{companyName(company, language)}</span>
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">{t("خصم افتراضي %")}</span>
        <input
          type="number"
          min={0}
          max={100}
          step="any"
          inputMode="decimal"
          dir="ltr"
          value={percent}
          onChange={(e) => setPercent(e.target.value)}
          aria-label={`${t("خصم افتراضي %")} — ${companyName(company, language)}`}
          className="w-24 rounded-xl border bg-background px-3 py-2 text-sm"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <Switch
          checked={active}
          onCheckedChange={setActive}
          aria-label={`${t("مفعّلة")} — ${companyName(company, language)}`}
        />
        <span>{active ? t("مفعّلة") : t("غير مفعّلة")}</span>
      </label>
      <button
        type="button"
        disabled={!dirty || save.isPending}
        onClick={() => save.mutate()}
        className={primaryBtn}
      >
        {t("حفظ")}
      </button>
      <button
        type="button"
        disabled={del.isPending}
        onClick={() => del.mutate()}
        className="rounded-full border border-destructive/50 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
      >
        {t("حذف")}
      </button>
    </li>
  );
}

function ServiceDiscountRow({
  company,
  service,
  override,
}: {
  company: InsuranceCompany;
  service: ServiceView;
  override: number | undefined;
}) {
  const { t } = usePreferences();
  const qc = useQueryClient();
  const [percent, setPercent] = useState(override != null ? String(override) : "");
  useEffect(() => {
    setPercent(override != null ? String(override) : "");
  }, [override]);
  const save = useMutation({
    mutationFn: () =>
      setServiceDiscount(
        company.id,
        service.id,
        percent.trim() === "" ? null : clampPercent(Number(percent)),
      ),
    onSuccess: () => {
      toast.success(t("تم حفظ خصم الخدمة."));
      void qc.invalidateQueries({ queryKey: ["clinic", "insurance"] });
    },
    onError: () => toast.error(t("تعذر حفظ خصم الخدمة.")),
  });
  return (
    <li className="flex flex-wrap items-center gap-3 py-2.5">
      <span className="min-w-36 flex-1 text-sm font-medium">{t(service.name)}</span>
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">{t("خصم %")}</span>
        <input
          type="number"
          min={0}
          max={100}
          step="any"
          inputMode="decimal"
          dir="ltr"
          value={percent}
          placeholder={String(company.defaultDiscountPercent)}
          onChange={(e) => setPercent(e.target.value)}
          aria-label={`${t("خصم %")} — ${t(service.name)}`}
          className="w-24 rounded-xl border bg-background px-3 py-2 text-sm"
        />
      </label>
      <button
        type="button"
        disabled={save.isPending}
        onClick={() => save.mutate()}
        className={primaryBtn}
      >
        {t("حفظ")}
      </button>
    </li>
  );
}

/** Admin manages insurance companies, default % and per-service overrides. */
export function InsuranceAdminPanel({ services }: { services: ServiceView[] }) {
  const { language, t } = usePreferences();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["clinic", "insurance", "admin"],
    queryFn: () => fetchInsurance(null),
  });
  const data = query.data;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected =
    data?.companies.find((c) => c.id === selectedId) ?? data?.companies[0];
  const create = useMutation({
    mutationFn: createInsuranceCompany,
    onSuccess: () => {
      toast.success(t("تمت إضافة شركة التأمين."));
      void qc.invalidateQueries({ queryKey: ["clinic", "insurance"] });
    },
    onError: () => toast.error(t("تعذر إضافة شركة التأمين.")),
  });

  return (
    <Panel title="التأمين الطبي وشركاته">
      {!data?.available ? (
        <p className="text-sm text-muted-foreground">
          {t("التأمين الطبي غير مفعّل بعد. تواصلي مع إدارة القسم.")}
        </p>
      ) : (
        <div className="grid gap-5">
          <p className="text-sm text-muted-foreground">
            {t("أضيفي شركات التأمين المتعاقد معها ونسبة الخصم لكل شركة، وخصم خاص لأي خدمة لو مختلف. الخصم بيطبق تلقائياً على حجز وفواتير المريضة اللي مسجلة تأمينها.")}
          </p>
          <form
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              create.mutate({
                nameAr: String(fd.get("nameAr") ?? ""),
                nameEn: String(fd.get("nameEn") ?? ""),
                defaultDiscountPercent: clampPercent(Number(fd.get("percent"))),
              });
              e.currentTarget.reset();
            }}
          >
            <input name="nameAr" required placeholder={t("اسم الشركة")} aria-label={t("اسم الشركة")} className={inputClass} />
            <input name="nameEn" dir="ltr" placeholder={t("الاسم بالإنجليزية (اختياري)")} aria-label={t("الاسم بالإنجليزية (اختياري)")} className={inputClass} />
            <input name="percent" type="number" min={0} max={100} step="any" required dir="ltr" placeholder="20" aria-label={t("خصم افتراضي %")} className={inputClass} />
            <button type="submit" disabled={create.isPending} className={primaryBtn}>
              {t("إضافة شركة تأمين")}
            </button>
          </form>
          {data.companies.length === 0 ? (
            <DataEmpty message="لا توجد شركات تأمين بعد." />
          ) : (
            <>
              <ul className="divide-y">
                {data.companies.map((c) => (
                  <CompanyRow key={c.id} company={c} />
                ))}
              </ul>
              {selected && (
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-3">
                    <h3 className="text-sm font-semibold">{t("خصم خاص لكل خدمة")}</h3>
                    <select
                      value={selected.id}
                      onChange={(e) => setSelectedId(e.target.value)}
                      aria-label={t("شركة التأمين")}
                      className={inputClass}
                    >
                      {data.companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {companyName(c, language)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="mb-1 text-sm text-muted-foreground">
                    {t("سيبي الخانة فاضية عشان الخدمة تاخد الخصم الافتراضي للشركة.")}
                  </p>
                  <ul className="divide-y">
                    {services.map((s) => (
                      <ServiceDiscountRow
                        key={`${selected.id}-${s.id}`}
                        company={selected}
                        service={s}
                        override={
                          data.discounts.find(
                            (d) => d.companyId === selected.id && d.serviceId === s.id,
                          )?.discountPercent
                        }
                      />
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Panel>
  );
}
