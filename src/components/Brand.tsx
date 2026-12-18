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

/** The Hayah mark, drawn inline so it takes the colors of the active palette. */
export function HayahMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="18" style={{ fill: "var(--primary)" }} />
      <path d="M32 52C12 38 10 24 19 17.5c6-4.4 11-1.2 13 3 2-4.2 7-7.4 13-3C54 24 52 38 32 52Z" fill="#fff" />
      <path d="M32 45V30" stroke="var(--primary)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M32 36c-5.5 0-8.5-3.2-8.5-7.5 5 0 8.5 3 8.5 7.5Z" style={{ fill: "var(--primary)" }} />
      <path d="M32 31c0-4.6 3.4-7.8 8.6-7.8 0 4.8-3.6 7.8-8.6 7.8Z" style={{ fill: "var(--rose)" }} />
    </svg>
  );
}
