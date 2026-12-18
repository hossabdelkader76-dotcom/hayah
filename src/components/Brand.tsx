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
      <img
        src="/logo-icon.svg"
        alt=""
        width={40}
        height={40}
        decoding="async"
        className="size-10 shrink-0 rounded-xl object-contain shadow-soft"
      />
      <span className="leading-tight">
        <span className="block text-lg font-extrabold tracking-tight text-foreground">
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
