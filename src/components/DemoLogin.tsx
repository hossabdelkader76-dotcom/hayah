import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ShieldCheck, Stethoscope, HeartPulse, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { usePreferences } from "@/components/Preferences";
import { fetchRole, roleHome } from "@/lib/auth";

/**
 * One-click demo sign-in. Only rendered when VITE_SHOW_DEMO_LOGIN="true".
 * The accounts are created by docs/DEMO_ACCOUNTS.sql. Remove them (and the env
 * variable) before using the system with real patients.
 */
export const DEMO_ENABLED = import.meta.env["VITE_SHOW_DEMO_LOGIN"] === "true";

const PASSWORD = "Hayah@2026";
const demos = [
  { email: "admin@hayah.demo", label: "الأدمن", icon: ShieldCheck },
  { email: "doctor@hayah.demo", label: "الدكتور", icon: Stethoscope },
  { email: "nurse@hayah.demo", label: "التمريض", icon: HeartPulse },
  { email: "patient@hayah.demo", label: "المريضة", icon: UserRound },
];

export function DemoLogin() {
  const { t } = usePreferences();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function enter(email: string) {
    setBusy(email);
    setError("");
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password: PASSWORD });
    if (err || !data.user) {
      setError(t("تعذر الدخول بالحساب التجريبي. تأكدي من تشغيل ملف الحسابات التجريبية."));
      setBusy(null);
      return;
    }
    const role = await fetchRole(data.user.id);
    await navigate({ to: role ? roleHome[role] : "/" });
  }

  return (
    <section aria-label={t("حسابات تجريبية")} className="rounded-[2rem] border-2 border-dashed border-primary/40 bg-card p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold">{t("جرّبي الموقع بحساب تجريبي")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{t("اختاري دوراً وادخلي بنقرة واحدة، بدون تسجيل.")}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {demos.map(({ email, label, icon: Icon }) => (
          <button
            key={email}
            type="button"
            disabled={busy !== null}
            onClick={() => void enter(email)}
            className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3 text-start font-semibold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-60"
          >
            <Icon className="size-5" />
            <span>
              {t(label)}
              <span className="block text-xs font-normal opacity-70" dir="ltr">{email}</span>
            </span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </section>
  );
}
