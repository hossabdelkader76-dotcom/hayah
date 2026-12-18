import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { X, ShieldCheck, Stethoscope, HeartPulse, UserRound, BookOpen, CalendarCheck, ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { doctors, services } from "@/data/clinic";
import { fetchHomeCounts } from "@/lib/clinic-data";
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

        {/* Hero */}
        <section className="mt-12 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card px-3 py-1 text-xs font-bold text-primary">
              <ShieldCheck className="size-3.5" />
              {t("رعاية متكاملة لصحة المرأة")}
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-6xl">
              {t("رعاية تبدأ من الحياة")}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t(
                "نظام واحد يجمع الأطباء والتمريض والمرضى — المواعيد، الحالات، والأسعار في مكان واحد.",
              )}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#sign-in"
                className="btn-grow inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-soft hover:bg-primary/90"
              >
                {t("ابدئي الآن")}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </a>
              <Link
                to="/library"
                className="btn-grow inline-flex items-center gap-2 rounded-xl border bg-card px-6 py-3 text-sm font-semibold hover:bg-accent"
              >
                <BookOpen className="size-4 text-primary" />
                {t("تصفحي المكتبة التوعوية")}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-8 text-sm text-muted-foreground">
              <span>
                <b className="block text-2xl font-extrabold text-foreground">{doctorCount}</b>
                {t("الأطباء")}
              </span>
              <span>
                <b className="block text-2xl font-extrabold text-foreground">{serviceCount}</b>
                {t("خدمة بأسعار واضحة")}
              </span>
            </div>
          </div>

          {/* Static illustrative preview, not live data */}
          <div className="relative mx-auto w-full max-w-md">
            <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/20 via-transparent to-rose/25 blur-2xl" />
            <div className="rounded-3xl border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span>{t("معاينة توضيحية")}</span>
                <HeartPulse className="size-4 text-rose" />
              </div>
              <div className="mt-4 flex items-center gap-4 rounded-2xl bg-secondary p-4">
                <CalendarCheck className="size-9 rounded-xl bg-primary p-2 text-primary-foreground" />
                <div>
                  <div className="text-xs text-muted-foreground">{t("موعدك القادم")}</div>
                  <div className="font-bold">{t("متابعة حمل")} · 10:00</div>
                </div>
              </div>
              <div className="mt-4 rounded-2xl border p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{t("أسبوع الحمل")}</span>
                  <span className="font-bold text-primary">32 / 40</span>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-[80%] rounded-full bg-gradient-to-r from-primary to-rose" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Role cards */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold tracking-tight">{t("لكل دور مساحته الخاصة")}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map((c) => {
              const Icon = { "/admin": ShieldCheck, "/doctor": Stethoscope, "/nurse": HeartPulse, "/patient": UserRound, "/library": BookOpen }[c.to];
              return (
                <Link
                  key={c.to}
                  to={c.to}
                  onClick={(event) => handleCardClick(event, c.requiresAuth)}
                  className="hover-grow group rounded-2xl border bg-card p-5 shadow-soft"
                >
                  <Icon className="size-10 rounded-xl bg-secondary p-2.5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground" />
                  <div className="mt-4 font-bold group-hover:text-primary">{t(c.title)}</div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(c.desc)}</p>
                </Link>
              );
            })}
          </div>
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
