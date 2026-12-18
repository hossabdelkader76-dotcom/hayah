import { CalendarCheck, Wallet, Baby } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { egp } from "@/data/clinic";
import { billDue, type PatientView } from "@/lib/clinic-data";

const TOTAL_WEEKS = 40;

function trimester(week: number) {
  return week <= 13 ? "الثلث الأول" : week <= 27 ? "الثلث الثاني" : "الثلث الثالث";
}

/** Three at-a-glance cards: pregnancy progress ring, next visit, balance due. */
export function PatientSummary({ p, nextVisit }: { p: PatientView; nextVisit: string | null }) {
  const { language, t } = usePreferences();
  const week = p.pregnancyWeek && p.pregnancyWeek > 0 ? Math.min(p.pregnancyWeek, TOTAL_WEEKS) : null;
  const R = 42;
  const C = 2 * Math.PI * R;
  const due = billDue(p.bills);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="flex items-center gap-5 rounded-2xl border bg-card p-5 shadow-soft">
        {week ? (
          <>
            <svg viewBox="0 0 100 100" className="size-24 shrink-0 -rotate-90 rtl:rotate-90 rtl:-scale-x-100" aria-hidden>
              <defs>
                <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--primary)" />
                  <stop offset="1" stopColor="var(--rose)" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r={R} fill="none" stroke="var(--muted)" strokeWidth="9" />
              <circle cx="50" cy="50" r={R} fill="none" stroke="url(#ring)" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - week / TOTAL_WEEKS)} />
            </svg>
            <div>
              <div className="text-xs text-muted-foreground">{t("أسبوع الحمل")}</div>
              <div className="text-3xl font-extrabold tracking-tight">{week}<span className="text-base font-semibold text-muted-foreground"> / {TOTAL_WEEKS}</span></div>
              <div className="mt-1 text-xs text-muted-foreground">{t(trimester(week))} · {TOTAL_WEEKS - week} {t("أسابيع متبقية")}</div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3 text-muted-foreground">
            <Baby className="size-10 text-primary" />
            <span className="text-sm">{t("لا توجد بيانات حمل")}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-soft">
        <CalendarCheck className="size-12 rounded-xl bg-secondary p-3 text-primary" />
        <div>
          <div className="text-xs text-muted-foreground">{t("موعدك القادم")}</div>
          <div className="font-bold">{nextVisit ?? t("لا يوجد موعد قادم")}</div>
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-soft">
        <Wallet className={`size-12 rounded-xl p-3 ${due > 0 ? "bg-accent text-destructive" : "bg-secondary text-primary"}`} />
        <div>
          <div className="text-xs text-muted-foreground">{t("المتبقي")}</div>
          <div className="font-bold">{egp(due, language)}</div>
        </div>
      </div>
    </div>
  );
}
