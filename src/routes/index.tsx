import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { X, ShieldCheck, Stethoscope, HeartPulse, UserRound, BookOpen, CalendarCheck, ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { doctors, services } from "@/data/clinic";
import { fetchHomeCounts } from "@/lib/clinic-data";
import { DemoLogin, DEMO_ENABLED } from "@/components/DemoLogin";
import { ContactSection } from "@/components/ContactSection";
import { PreferencesBar, usePreferences } from "@/components/Preferences";
import { Brand, BrandFooter } from "@/components/Brand";
import { SignUpForm } from "@/components/SignUpForm";
import { SignInForm } from "@/components/SignInForm";
import { roleHome, useAuth } from "@/lib/auth";

type HomeNotice = "sign-in-required" | "role-pending";

export const Route = createFileRoute("/")({
  // Set by requireRole/Shell when a logged-out visitor hits a role page,
  // so home can explain why they landed here instead of bouncing silently.
  validateSearch: (search: Record<string, unknown>): { notice?: HomeNotice | undefined } => ({
    notice:
      search["notice"] === "sign-in-required" || search["notice"] === "role-pending"
        ? search["notice"]
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: "حياة — رعاية متكاملة لصحة المرأة" },
      {
        name: "description",
        content:
          "HAYAH — Women's Health & Gynecology. Appointments, cases, and pricing for doctors, nursing, and patients in one place.",
      },
      { property: "og:title", content: "HAYAH — Women's Health & Gynecology" },
      {
        property: "og:description",
        content:
          "Women's health and gynecology care — appointments, cases, and pricing for doctors, nursing, and patients in one place.",
      },
      { property: "og:image", content: "https://hayah.vercel.app/logo.svg" },
      { property: "og:url", content: "https://hayah.vercel.app" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://hayah.vercel.app/logo.svg" },
      { name: "twitter:title", content: "HAYAH — Women's Health & Gynecology" },
      {
        name: "twitter:description",
        content:
          "Women's health and gynecology care — appointments, cases, and pricing for doctors, nursing, and patients in one place.",
      },
      { property: "og:site_name", content: "HAYAH" },
      { property: "og:locale", content: "en_US" },
    ],
  }),
  component: Index,
});

// Titles/descriptions are Arabic dictionary keys for t(); English comes
// from Preferences.tsx. Passing English here leaves Arabic mode untranslated.
const cards = [
  {
    to: "/admin",
    title: "الأدمن",
    desc: "الأطباء، التمريض، المرضى، الأسعار والإيرادات",
    requiresAuth: true,
  },
  {
    to: "/doctor",
    title: "الدكتور",
    desc: "المواعيد، الحالات، وتفاصيل كل مريضة",
    requiresAuth: true,
  },
  { to: "/nurse", title: "التمريض", desc: "المهام، العلامات الحيوية، والغرف", requiresAuth: true },
  { to: "/patient", title: "المريضة", desc: "ملفي، مواعيدي، والفواتير", requiresAuth: true },
  {
    to: "/library",
    title: "المكتبة التوعوية",
    desc: "مقالات قصيرة في الحمل والولادة وصحة المرأة والفحوصات والمتابعة",
    requiresAuth: false,
  },
] as const;

function Index() {
  const { language, t } = usePreferences();
  const { session, role, loading, signOut } = useAuth();
  const { notice: searchNotice } = Route.useSearch();
  // Live doctor/service counts when signed in (RLS blocks anon reads);
  // logged-out visitors keep the static fallback counts.
  const countsQuery = useQuery({
    queryKey: ["clinic", "home-counts"],
    queryFn: fetchHomeCounts,
    enabled: !!session,
  });
  const doctorCount = countsQuery.data?.doctors ?? doctors.length;
  const serviceCount = countsQuery.data?.services ?? services.length;
  const [notice, setNotice] = useState<HomeNotice | null>(searchNotice ?? null);
  const [highlightSignIn, setHighlightSignIn] = useState(false);
  const noticeRef = useRef<HTMLDivElement>(null);

  // Arriving from a role-page redirect: show the notice and bring the
  // sign-in form into view.
  useEffect(() => {
    if (!searchNotice) return;
    setNotice(searchNotice);
    setHighlightSignIn(searchNotice === "sign-in-required");
    noticeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [searchNotice]);

  function handleCardClick(event: MouseEvent, requiresAuth: boolean) {
    // Logged-out visitors stay on this page (typed form text is preserved)
    // and get an explanation instead of a silent bounce. The link keeps
    // its real href, so open-in-new-tab still goes to the role page,
    // which redirects back here with ?notice=sign-in-required.
    if (!requiresAuth || loading || session) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    event.preventDefault();
    setNotice("sign-in-required");
    setHighlightSignIn(true);
    document.getElementById("sign-in")?.scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("sign-in-email")?.focus({ preventScroll: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-hero">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Brand />
          <nav className="flex gap-1" aria-label={t("الرئيسية")}>
            <Link
              to="/"
              aria-current="page"
              className="nav-grow whitespace-nowrap rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground"
            >
              {t("الرئيسية")}
            </Link>
            <Link
              to="/library"
              className="nav-grow whitespace-nowrap rounded-full px-4 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {t("المكتبة التوعوية")}
            </Link>
            <a
              href="#contact"
              className="nav-grow whitespace-nowrap rounded-full px-4 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {t("تواصل معنا")}
            </a>
          </nav>
          <PreferencesBar />
        </div>

        {/* Hero: asymmetric, with the arch as the one memorable element */}
        <section className="mt-14 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="hero-rise">
            <h1 className="font-display text-5xl font-bold leading-[1.12] text-foreground sm:text-7xl">
              {t("رعاية تبدأ من الحياة")}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
              {t("نظام واحد يجمع الأطباء والتمريض والمرضى — المواعيد، الحالات، والأسعار في مكان واحد.")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href="#sign-in"
                className="btn-grow rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground shadow-soft hover:bg-primary/90"
              >
                {t("ابدئي الآن")}
              </a>
              <Link to="/library" className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-8 hover:text-primary">
                {t("تصفحي المكتبة التوعوية")}
              </Link>
            </div>
          </div>

          <div className="hero-rise relative mx-auto w-full max-w-sm" style={{ animationDelay: "120ms" }}>
            <svg viewBox="0 0 400 480" className="w-full" role="img" aria-label={t("رسم توضيحي")}>
              <path d="M12 480V200a188 188 0 0 1 376 0v280Z" style={{ fill: "var(--secondary)" }} />
              <path d="M66 480V212a134 134 0 0 1 268 0v268Z" style={{ fill: "color-mix(in oklab, var(--primary) 22%, var(--background))" }} />
              <path d="M122 480V224a78 78 0 0 1 156 0v256Z" style={{ fill: "var(--background)" }} />
              <circle cx="200" cy="196" r="40" style={{ fill: "var(--primary)" }} />
              <circle cx="200" cy="196" r="58" fill="none" strokeWidth="2" style={{ stroke: "var(--primary)", opacity: 0.35 }} />
              <path d="M200 480V330" strokeWidth="5" strokeLinecap="round" fill="none" style={{ stroke: "var(--primary)" }} />
              <path d="M200 420c-38 0-58-22-58-50 34 0 58 20 58 50Z" style={{ fill: "var(--primary)" }} />
              <path d="M200 380c0-34 24-56 60-56 0 34-24 56-60 56Z" style={{ fill: "var(--rose)" }} />
              <path d="M200 450c24 0 40-14 40-34-24 0-40 14-40 34Z" style={{ fill: "var(--rose)", opacity: 0.8 }} />
            </svg>
            <div className="absolute -start-4 bottom-4 flex items-center gap-3 rounded-2xl bg-card p-3 pe-5 shadow-soft">
              <CalendarCheck className="size-10 rounded-xl bg-secondary p-2.5 text-primary" />
              <div>
                <div className="text-[11px] text-muted-foreground">{t("موعدك القادم")}</div>
                <div className="text-sm font-bold">{t("متابعة حمل")} · 10:00</div>
              </div>
            </div>
            <div className="absolute -end-3 top-20 rounded-2xl bg-card px-4 py-3 shadow-soft">
              <div className="text-[11px] text-muted-foreground">{t("أسبوع الحمل")}</div>
              <div className="font-display text-2xl font-bold text-primary">32<span className="text-sm text-muted-foreground"> / 40</span></div>
            </div>
          </div>
        </section>

        {DEMO_ENABLED && (
          <div className="mt-16">
            <DemoLogin />
          </div>
        )}

        {/* Role index: an editorial list instead of a grid of identical cards */}
        <section className="mt-20">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{t("لكل دور مساحته الخاصة")}</h2>
          <ul className="mt-8 border-t border-border">
            {cards.map((c) => {
              const Icon = { "/admin": ShieldCheck, "/doctor": Stethoscope, "/nurse": HeartPulse, "/patient": UserRound, "/library": BookOpen }[c.to];
              return (
                <li key={c.to} className="border-b border-border">
                  <Link
                    to={c.to}
                    onClick={(event) => handleCardClick(event, c.requiresAuth)}
                    className="group grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-1 px-2 py-6 transition-colors hover:bg-secondary/70 sm:grid-cols-[auto_14rem_1fr_auto] sm:px-5"
                  >
                    <Icon className="size-11 rounded-full bg-secondary p-3 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground" />
                    <span className="font-display text-2xl font-bold">{t(c.title)}</span>
                    <span className="col-span-2 text-muted-foreground sm:col-span-1">{t(c.desc)}</span>
                    <ArrowUpRight className="hidden size-5 text-primary opacity-0 transition-opacity group-hover:opacity-100 sm:block rtl:-scale-x-100" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <ContactSection />

        {/* Auth */}
        <div className="mt-16 space-y-6">
          {notice && (
            <div
              ref={noticeRef}
              role="alert"
              className="flex scroll-mt-6 items-start justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/5 p-4 text-sm font-medium"
            >
              <p>
                {notice === "sign-in-required"
                  ? t("يرجى تسجيل الدخول أولاً للوصول إلى هذه الصفحة.")
                  : t("حسابك لا يملك صلاحية الوصول بعد. تواصل مع الأدمن لتفعيل دورك.")}
              </p>
              <button
                type="button"
                aria-label={t("إغلاق")}
                onClick={() => {
                  setNotice(null);
                  setHighlightSignIn(false);
                }}
                className="shrink-0 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
          )}

          {!loading && session ? (
            <section className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6">
              <h2 className="text-xl font-semibold">{t("أنت مسجل الدخول بالفعل.")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{session.user.email}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {role && (
                  <Link
                    to={roleHome[role]}
                    className="btn-grow inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    {t("صفحتي")}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="rounded-lg border px-5 py-2.5 text-sm font-semibold hover:bg-accent"
                >
                  {t("تسجيل الخروج")}
                </button>
              </div>
            </section>
          ) : (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <SignInForm highlighted={highlightSignIn} />
                <SignUpForm />
              </div>
            </>
          )}
        </div>
      </div>
      <BrandFooter />
    </div>
  );
}
