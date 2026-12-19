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

/** The Hayah mark: two cupped hands holding a soft glowing orb (nurturing care, new life). */
export function HayahMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <radialGradient id="hayah-glow" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#fbe3e6" />
          <stop offset="55%" stopColor="#f3c3cb" />
          <stop offset="100%" stopColor="#e5a3b1" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#ffffff" />
      <circle cx="32" cy="22.5" r="14" fill="#f6d3d9" opacity="0.4" />
      <circle cx="32" cy="22.5" r="10.5" fill="url(#hayah-glow)" />
      <g fill="none" stroke="#5b2a3d" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 57C21 48.5 17.2 42.8 14 36.8 11.6 32.3 10.5 26.8 11.2 20.8" />
        <path d="M15 19.6c-.3 5.2.7 9.8 3 14" />
        <path d="M18.8 21.2c-.1 4.6 1 8.8 3.2 12.4" />
        <path d="M14 36.8c3-1.6 6.2-.7 8.6 2.2" />
        <path d="M42 57c1-8.5 4.8-14.2 8-20.2 2.4-4.5 3.5-10 2.8-16" />
        <path d="M49 19.6c.3 5.2-.7 9.8-3 14" />
        <path d="M45.2 21.2c.1 4.6-1 8.8-3.2 12.4" />
        <path d="M50 36.8c-3-1.6-6.2-.7-8.6 2.2" />
      </g>
    </svg>
  );
}
