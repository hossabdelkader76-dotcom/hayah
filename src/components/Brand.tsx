import { Link } from "@tanstack/react-router";
import { usePreferences } from "@/components/Preferences";

/** Hayah brand lockup: icon + wordmark + tagline. */
export function Brand({ compact = false }: { compact?: boolean }) {
  const { t } = usePreferences();
  return (
    <Link
      to="/"
      className="btn-grow flex items-center gap-2.5 rounded-xl"
      aria-label={`${t("حياة")} — ${t("الرئيسية")}`}
    >
      <HayahMark className="size-10 shrink-0 drop-shadow-sm" />
      <span className="leading-tight">
        <span className="block font-display text-xl font-bold leading-none text-foreground">
          {t("حياة")}
        </span>
        {!compact && (
          <span className="block text-xs font-medium text-primary">
            {t("رعاية متكاملة لصحة المرأة")}
          </span>
        )}
      </span>
    </Link>
  );
}

export function BrandFooter() {
  const { language, t } = usePreferences();
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-sm text-muted-foreground">
        <Link
          to="/"
          className="nav-grow font-bold text-foreground"
          aria-label={`${t("حياة")} — ${t("الرئيسية")}`}
        >
          {language === "ar" ? "حياة" : "HAYAH"} <span className="font-medium text-primary">| {language === "ar" ? "HAYAH" : "حياة"}</span>
        </Link>
        <span>{t("رعاية متكاملة لصحة المرأة")}</span>
      </div>
    </footer>
  );
}

/** The Hayah mark: a soft lotus inside an arch (care, birth, new life). */
export function HayahMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#ffffff" />
      <path d="M14 54V30a18 18 0 0 1 36 0v24" fill="none" strokeWidth="2.4" strokeLinecap="round" style={{ stroke: "var(--rose)" }} />
      <path d="M32 14c3.2 4.6 4.8 8.6 4.8 12.4 0 4.7-2.1 7.6-4.8 7.6s-4.8-2.9-4.8-7.6c0-3.8 1.6-7.8 4.8-12.4Z" style={{ fill: "var(--primary)" }} />
      <path d="M20.5 21.5c4.8 1.6 8.3 4 10.4 7.1 2.3 3.4 2.2 6.6.4 8.2-1.9 1.6-5 .7-7.7-2.4-2.4-2.8-3.5-7-3.1-12.9Z" style={{ fill: "var(--rose)" }} />
      <path d="M43.5 21.5c.4 5.9-.7 10.1-3.1 12.9-2.7 3.1-5.8 4-7.7 2.4-1.8-1.6-1.9-4.8.4-8.2 2.1-3.1 5.6-5.5 10.4-7.1Z" style={{ fill: "var(--rose)" }} />
      <path d="M17 39.5c4.9 4.9 9.8 7.3 15 7.3s10.1-2.4 15-7.3c-1.7 6.3-7.3 10.5-15 10.5S18.7 45.8 17 39.5Z" style={{ fill: "var(--primary)" }} />
      <circle cx="32" cy="54" r="1.8" style={{ fill: "var(--primary)" }} />
    </svg>
  );
}
