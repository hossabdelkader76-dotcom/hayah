import { Activity, HeartPulse, Scale, Thermometer } from "lucide-react";
import { Panel, Pill, Table } from "@/components/Shell";
import { egp } from "@/data/clinic";
import { billDue, billTotal, type PatientView } from "@/lib/clinic-data";
import { usePreferences } from "@/components/Preferences";
import { displayName } from "@/lib/display-name";


/** Patient file from a DB row; new sign-ups have many null fields. */
export function PatientCard({ p }: { p: PatientView }) {
  const { language, t } = usePreferences();
  const missing = t("غير مسجل");
  return (
    <Panel title={`${t("ملف المريضة")}: ${displayName(p.name, p.nameEn, language)}`}>
      <div className="grid gap-3 text-sm sm:grid-cols-3">
        <Info k="السن" v={p.age != null ? `${p.age} ${t("سنة")}` : missing} />
        <Info k="فصيلة الدم" v={p.bloodType ?? missing} />
        <Info k="الهاتف" v={p.phone ?? missing} />
        <Info k="الحالة" v={<Pill>{t(p.status)}</Pill>} />
        <Info
          k="أسبوع الحمل"
          v={p.pregnancyWeek ? `${t("الأسبوع")} ${p.pregnancyWeek}` : missing}
        />
        <Info k="الطبيب المعالج" v={p.doctorName ? displayName(p.doctorName, p.doctorNameEn, language) : t("لا يوجد طبيب معيّن بعد")} />
        <Info k="الغرفة" v={p.room ? t(p.room) : missing} />
        <Info k="الحساسية" v={!p.allergies || p.allergies === "لا يوجد" ? t("لا يوجد") : p.allergies} />
        <Info k="التاريخ المرضي" v={p.history ? p.history : missing} />
        <Info k="آخر زيارة" v={p.lastVisit ?? missing} />
        <Info k="الزيارة القادمة" v={p.nextVisit ?? missing} />
      </div>
      <h3 className="mt-5 mb-2 font-semibold">{t("العلامات الحيوية")}</h3>
      <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Vital icon={Activity} k="الضغط" v={p.vitals.bp ?? missing} flag={bpFlag(p.vitals.bp)} />
        <Vital icon={HeartPulse} k="النبض" v={p.vitals.pulse ?? missing} flag={p.vitals.pulse != null && (p.vitals.pulse > 100 || p.vitals.pulse < 50)} />
        <Vital icon={Thermometer} k="الحرارة" v={p.vitals.temp != null ? `${p.vitals.temp}°` : missing} flag={p.vitals.temp != null && p.vitals.temp >= 38} />
        <Vital icon={Scale} k="الوزن" v={p.vitals.weight != null ? `${p.vitals.weight} ${t("كجم")}` : missing} flag={false} />
      </div>
      <h3 className="mt-5 mb-2 font-semibold">{t("الفاتورة")}</h3>
      {p.bills.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("لا توجد فواتير بعد.")}</p>
      ) : (
        <Table
          head={["الخدمة", "السعر الأصلي", "خصم التأمين", "المبلغ النهائي", "الحالة"]}
          rows={p.bills.map((b) => [
            <span key="s">
              {t(b.service)}
              {b.insuranceName && (
                <span className="block text-xs text-muted-foreground">{b.insuranceName}</span>
              )}
            </span>,
            egp(b.originalPrice, language),
            b.discountAmount > 0
              ? `-${egp(b.discountAmount, language)} (${b.discountPercent}%)`
              : "—",
            <b key="f">{egp(b.price, language)}</b>,
            b.paid ? t("مدفوع") : <span className="text-destructive">{t("غير مدفوع")}</span>,
          ])}
        />
      )}
      <div className="mt-3 flex justify-between text-sm">
        <span>
          {t("الإجمالي")}: <b>{egp(billTotal(p.bills), language)}</b>
        </span>
        <span>
          {t("المتبقي")}: <b className="text-destructive">{egp(billDue(p.bills), language)}</b>
        </span>
      </div>
    </Panel>
  );
}

function Info({ k, v }: { k: string; v: React.ReactNode }) {
  const { t } = usePreferences();
  return (
    <div className="rounded-xl bg-muted p-3">
      <div className="text-xs text-muted-foreground">{t(k)}</div>
      <div className="mt-0.5 font-medium">{v}</div>
    </div>
  );
}

/** Simple screening thresholds (>=140/90) used only to highlight a value for staff. */
export function bpFlag(bp: string | null): boolean {
  const m = bp?.match(/^(\d{2,3})\s*\/\s*(\d{2,3})/);
  return !!m && (Number(m[1]) >= 140 || Number(m[2]) >= 90);
}

export function Vital({ icon: Icon, k, v, flag }: { icon: typeof Activity; k: string; v: React.ReactNode; flag: boolean }) {
  const { t } = usePreferences();
  return (
    <div className={`rounded-xl p-3 ${flag ? "bg-accent ring-1 ring-destructive/40" : "bg-muted"}`}>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className={`size-3.5 ${flag ? "text-destructive" : "text-primary"}`} />
        {t(k)}
      </div>
      <div className={`mt-0.5 font-semibold ${flag ? "text-destructive" : ""}`}>{v}</div>
      {flag && <div className="mt-0.5 text-[11px] font-medium text-destructive">{t("تحتاج متابعة")}</div>}
    </div>
  );
}
