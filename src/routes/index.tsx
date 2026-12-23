import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  X,
  BookOpen,
  CalendarCheck,
  HeartPulse,
  Baby,
  Stethoscope,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { doctors as fallbackDoctors, services as fallbackServices, egp } from "@/data/clinic";
import { fetchPublicDoctors, fetchPublicServices, type PublicDoctor, type PublicService } from "@/lib/clinic-data";
import { displayDoctorName, displaySpecialty, doctorInitial } from "@/lib/display-name";
import { ContactSection } from "@/components/ContactSection";
import { PreferencesBar, usePreferences } from "@/components/Preferences";

import { Brand, BrandFooter } from "@/components/Brand";
import { Reveal, AnimatedCounter, FloatingShapes } from "@/components/Motion";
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
      { title: "حياة — قسم النساء والتوليد" },
      {
        name: "description",
        content:
          "HAYAH Obstetrics & Gynecology — book your appointment, follow your pregnancy, and read trusted awareness articles.",
      },
      { property: "og:title", content: "HAYAH — Obstetrics & Gynecology" },
      {
        property: "og:description",
        content:
          "Book your appointment, follow your pregnancy week by week, and keep your scans and reports in one safe place.",
      },
      { property: "og:image", content: "https://hayah-beige.vercel.app/logo.svg" },
      { property: "og:url", content: "https://hayah.vercel.app" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://hayah-beige.vercel.app/logo.svg" },
      { name: "twitter:title", content: "HAYAH — Obstetrics & Gynecology" },
      {
        name: "twitter:description",
        content:
          "Book your appointment, follow your pregnancy week by week, and keep your scans and reports in one safe place.",
      },
      { property: "og:site_name", content: "HAYAH" },
      { property: "og:locale", content: "en_US" },
    ],
  }),
  component: Index,
});

// Patient-facing services of the Obstetrics & Gynecology department.
const careAreas = [
  {
    icon: Baby,
    title: "متابعة الحمل والولادة",
    desc: "متابعة أسبوع بأسبوع، سونار، وخطة ولادة واضحة من أول زيارة لحد ما تشوفي مولودك.",
  },
  {
    icon: Stethoscope,
    title: "أمراض النساء",
    desc: "كشف وعلاج اضطرابات الدورة، الأورام الليفية، بطانة الرحم المهاجرة، والالتهابات.",
  },
  {
    icon: HeartPulse,
    title: "الحقن المجهري والعقم",
    desc: "تقييم كامل لأسباب تأخر الحمل وخطة علاج مناسبة لحالتك خطوة بخطوة.",
  },
  {
    icon: Baby,
    title: "سونار 3D و4D",
    desc: "سونار تشوهات ومتابعة نمو الجنين، وصور 4D تشوفي بيها ملامح البيبي.",
  },
  {
    icon: HeartPulse,
    title: "الحمل الخطر والعناية بعد الولادة",
    desc: "متابعة خاصة للضغط والسكري والحمل الخطر، ودعم كامل بعد الولادة والرضاعة.",
  },
  {
    icon: ShieldCheck,
    title: "الفحص الدوري والوقاية",
    desc: "مسحة عنق الرحم، فحص الثدي، ومتابعة ما بعد الولادة وانقطاع الطمث.",
  },
] as const;

const steps = [
  { title: "أنشئي حسابك", desc: "حساب مريضة في أقل من دقيقة برقم هاتفك وبريدك الإلكتروني." },
  { title: "احجزي موعدك", desc: "اختاري الطبيب والخدمة والوقت المناسب، والسعر واضح قبل الحجز." },
  { title: "تابعي ملفك", desc: "مواعيدك وأشعتك وتحاليلك وفواتيرك محفوظة في صفحتك الخاصة." },
] as const;

function Index() {
  const { language, t } = usePreferences();
  const { session, role, loading, signOut } = useAuth();
  const { notice: searchNotice } = Route.useSearch();
  const [notice, setNotice] = useState<HomeNotice | null>(searchNotice ?? null);
  // Live doctors from the DB: stats count + doctors section update
  // automatically when an admin creates a doctor account.
  const [liveDoctors, setLiveDoctors] = useState<PublicDoctor[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void fetchPublicDoctors().then((rows) => {
        if (!cancelled && rows && rows.length > 0) setLiveDoctors(rows);
      }).catch(() => { /* keep fallback list */ });
    };
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    const interval = setInterval(load, 60_000);
    return () => { cancelled = true; window.removeEventListener("focus", onFocus); clearInterval(interval); };
  }, []);
  const doctors = liveDoctors ?? fallbackDoctors.map((d) => ({ ...d, specialty: "نساء وتوليد", specialtyEn: "Obstetrics & Gynecology" }));
  // Live services/prices: admin price edits + availability toggles
  // (migration 0013) reflect here; unavailable services are hidden.
  const [liveServices, setLiveServices] = useState<PublicService[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void fetchPublicServices().then((rows) => {
        if (!cancelled && rows && rows.length > 0) setLiveServices(rows);
      }).catch(() => { /* keep fallback list */ });
    };
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    const interval = setInterval(load, 60_000);
    return () => { cancelled = true; window.removeEventListener("focus", onFocus); clearInterval(interval); };
  }, []);
  const services = (liveServices ?? fallbackServices).filter((s) => s.available);

  return (
    <div className="flex min-h-screen flex-col bg-hero">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Brand />
          <nav className="flex flex-wrap items-center gap-1" aria-label={t("الرئيسية")}>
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
            <Link
              to="/contact"
              className="nav-grow whitespace-nowrap rounded-full px-4 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {t("تواصل معنا")}
            </Link>
            {!loading && session && role ? (
              <>
                <Link
                  to={roleHome[role]}
                  className="nav-grow whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold text-primary hover:bg-accent"
                >
                  {t("صفحتي")}
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="nav-grow whitespace-nowrap rounded-full px-4 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  {t("تسجيل الخروج")}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="nav-grow whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold text-foreground hover:bg-accent"
                >
                  {t("تسجيل الدخول")}
                </Link>
                <Link
                  to="/signup"
                  className="btn-grow whitespace-nowrap rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  {t("إنشاء حساب")}
                </Link>
              </>
            )}
          </nav>
          <PreferencesBar />
        </div>

        {notice && (
          <div
            role="alert"
            className="mt-6 flex items-start justify-between gap-3 rounded-2xl border border-primary/40 bg-primary/5 p-4 text-sm font-medium"
          >
            <p>
              {notice === "sign-in-required" ? (
                <>
                  {t("يرجى تسجيل الدخول أولاً للوصول إلى هذه الصفحة.")}{" "}
                  <Link to="/login" className="font-semibold text-primary hover:underline">
                    {t("تسجيل الدخول")}
                  </Link>
                </>
              ) : (
                t("حسابك لا يملك صلاحية الوصول بعد. تواصل مع الأدمن لتفعيل دورك.")
              )}
            </p>
            <button
              type="button"
              aria-label={t("إغلاق")}
              onClick={() => setNotice(null)}
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Hero */}
        <section className="relative mt-14 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <FloatingShapes />
          <div className="hero-rise">
            <p className="text-sm font-semibold text-primary">{t("قسم النساء والتوليد")}</p>
            <h1 className="gradient-text mt-2 font-display text-5xl font-bold leading-[1.12] sm:text-7xl">
              {t("رعاية تبدأ من الحياة")}
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
              {t(
                "احجزي موعدك، تابعي حملك أسبوعاً بأسبوع، واحتفظي بأشعتك وتقاريرك في مكان آمن — بخصوصية كاملة وبدون انتظار.",
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                to={session && role ? roleHome[role] : "/signup"}
                className="btn-grow rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground shadow-soft hover:bg-primary/90"
              >
                {session ? t("صفحتي") : t("ابدئي الآن")}
              </Link>
              <Link
                to="/library"
                className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-8 hover:text-primary"
              >
                {t("تصفحي المكتبة التوعوية")}
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              {t("القسم تحت إدارة د. أشرقت · د. محمد حسام · د. يوسف نبيل")}
            </p>
          </div>

          <div
            className="hero-rise motion-img-wrap relative mx-auto w-full max-w-sm"
            style={{ animationDelay: "120ms" }}
          >
            <img
              src="/images/hero-mother.svg"
              alt={t("أم حامل تحتضن بطنها — رسم توضيحي")}
              className="motion-img w-full rounded-[2rem] border bg-card shadow-soft"
            />
            <div className="float-badge absolute -start-4 bottom-4 flex items-center gap-3 rounded-2xl bg-card p-3 pe-5 shadow-soft">
              <CalendarCheck className="size-10 rounded-xl bg-secondary p-2.5 text-primary" />
              <div>
                <div className="text-[11px] text-muted-foreground">{t("موعدك القادم")}</div>
                <div className="text-sm font-bold">{t("متابعة حمل")} · 10:00</div>
              </div>
            </div>
            <div className="float-badge-2 absolute -end-3 top-20 rounded-2xl bg-card px-4 py-3 shadow-soft">
              <div className="text-[11px] text-muted-foreground">{t("أسبوع الحمل")}</div>
              <div className="font-display text-2xl font-bold text-primary">
                32<span className="text-sm text-muted-foreground"> / 40</span>
              </div>
            </div>
          </div>
        </section>


        {/* Animated stats */}
        <Reveal className="mt-20">
          <div className="grid grid-cols-2 gap-4 rounded-[2rem] border bg-card/80 p-6 shadow-soft backdrop-blur md:grid-cols-4">
            {[
              { v: 6, suffix: "", ar: "مجالات رعاية", en: "Care areas" },
              { v: 40, suffix: "", ar: "أسبوع متابعة حمل", en: "Weeks of tracking" },
              { v: 24, suffix: "/7", ar: "طوارئ ولادة", en: "Birth emergencies" },
              { v: doctors.length, suffix: "", ar: "أطباء القسم", en: "Department doctors" },
            ].map((st) => (
              <div key={st.en} className="text-center">
                <div className="font-display text-4xl font-bold text-primary"><AnimatedCounter value={st.v} suffix={st.suffix} /></div>
                <div className="mt-1 text-sm text-muted-foreground">{language === "ar" ? st.ar : st.en}</div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Care areas */}
        <Reveal><section className="mt-24">
                    <h2 className="font-display text-3xl font-bold sm:text-4xl">{t("رعايتنا لكِ")}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {careAreas.map(({ icon: Icon, title, desc }) => (
              <article
                key={title}
                className="motion-card hover-grow rounded-3xl border bg-card p-6 shadow-soft"
              >
                <Icon className="motion-icon size-11 rounded-full bg-secondary p-3 text-primary" />
                <h3 className="mt-4 font-display text-xl font-bold">{t(title)}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{t(desc)}</p>
              </article>
            ))}
          </div>
        </section></Reveal>

        {/* How it works */}
        <Reveal><section className="mt-24">
                    <h2 className="font-display text-3xl font-bold sm:text-4xl">{t("إزاي تبدئي؟")}</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="motion-card rounded-3xl bg-secondary/70 p-6">
                <span className="font-display text-4xl font-bold text-primary">{i + 1}</span>
                <h3 className="mt-3 text-lg font-bold">{t(step.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(step.desc)}</p>
              </li>
            ))}
          </ol>
        </section></Reveal>

        {/* Services & prices preview */}
        <section className="mt-24 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold">{t("خدماتنا وأسعارها")}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {t("أسعار واضحة من البداية. السعر النهائي يتأكد معكِ قبل أي إجراء.")}
            </p>
            <Link
              to="/signup"
              className="btn-grow mt-6 inline-block rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-primary/90"
            >
              {t("احجزي موعدك")}
            </Link>
          </div>
          <ul className="divide-y rounded-3xl border bg-card px-6 py-2 shadow-soft">
            {services.length === 0 && (
              <li className="px-2 py-3.5 text-sm text-muted-foreground">{t("لا توجد خدمات متاحة حالياً.")}</li>
            )}
            {services.slice(0, 6).map((s) => (
              <li key={s.name} className="price-row flex items-center justify-between px-2 py-3.5 text-sm">
                <span className="font-medium">{t(s.name)}</span>
                <b className="text-primary">{egp(s.price, language)}</b>
              </li>
            ))}
          </ul>
        </section>

        
        {/* Doctors */}
        <section className="mt-24">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{language === "ar" ? "أطباء القسم" : "Our doctors"}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {doctors.map((d) => (
              <article key={d.id} className="motion-card hover-grow rounded-3xl border bg-card p-6 text-center shadow-soft">
                <span className="motion-icon mx-auto grid size-16 place-items-center rounded-full bg-secondary font-display text-2xl font-bold text-primary">{doctorInitial(d.name, d.nameEn, language)}</span>
                <h3 className="mt-4 font-display text-xl font-bold">{displayDoctorName(d.name, d.nameEn, language)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{displaySpecialty(d.specialty, d.specialtyEn, language, t)}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="mt-24">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{language === "ar" ? "مريضاتنا بيقولوا إيه؟" : "What our patients say"}</h2>
          <div className="marquee mt-8"><div className="marquee-track">
            {[...[
              { ar: "المتابعة أسبوع بأسبوع طمنتني جداً، وكل أشعتي وتقاريري في مكان واحد.", en: "Week-by-week follow-up reassured me, and all my scans are in one place.", nameAr: "أم يوسف", nameEn: "Youssef's mother" },
              { ar: "الحجز سهل والسعر واضح من الأول، مفيش مفاجآت.", en: "Booking is easy and the price is clear from the start.", nameAr: "سارة م.", nameEn: "Sara M." },
              { ar: "الدكتورة شرحت لي كل خطوة قبل الولادة، وحسيت إني في أمان.", en: "The doctor explained every step before birth; I felt safe.", nameAr: "نورهان ع.", nameEn: "Nourhan A." },
            ], ...[
              { ar: "المتابعة أسبوع بأسبوع طمنتني جداً، وكل أشعتي وتقاريري في مكان واحد.", en: "Week-by-week follow-up reassured me, and all my scans are in one place.", nameAr: "أم يوسف", nameEn: "Youssef's mother 2" },
              { ar: "الحجز سهل والسعر واضح من الأول، مفيش مفاجآت.", en: "Booking is easy and the price is clear from the start.", nameAr: "سارة م.", nameEn: "Sara M. 2" },
              { ar: "الدكتورة شرحت لي كل خطوة قبل الولادة، وحسيت إني في أمان.", en: "The doctor explained every step before birth; I felt safe.", nameAr: "نورهان ع.", nameEn: "Nourhan A. 2" },
            ]].map((q) => (
              <figure key={q.nameEn} className="motion-card w-80 shrink-0 rounded-3xl bg-secondary/70 p-6 sm:w-96">
                <div className="star-pop text-primary" aria-label="5/5">★★★★★</div>
                <blockquote className="mt-3 leading-relaxed">{language === "ar" ? q.ar : q.en}</blockquote>
                <figcaption className="mt-3 text-sm font-semibold text-muted-foreground">{language === "ar" ? q.nameAr : q.nameEn}</figcaption>
              </figure>
            ))}
          </div></div>
        </section>

        {/* FAQ */}
        <section className="mt-24">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">{language === "ar" ? "أسئلة بتتكرر" : "Frequently asked questions"}</h2>
          <div className="mt-8 space-y-3">
            {[
              { qAr: "إزاي أحجز موعد؟", qEn: "How do I book?", aAr: "اعملي حساب مريضة، وبعدين اختاري الطبيب والخدمة والوقت من صفحتك. السعر بيظهر قبل ما تأكدي الحجز.", aEn: "Create a patient account, then pick doctor, service and time from your page. The price shows before you confirm." },
              { qAr: "هل متابعة الحمل أسبوع بأسبوع متاحة؟", qEn: "Is week-by-week pregnancy tracking available?", aAr: "أيوه، بعد تسجيل الدخول كمريضة هتلاقي أسبوع حملك وحجم البيبي وأدوات الحمل في صفحتك الخاصة.", aEn: "Yes — after signing in as a patient, your week, baby size and pregnancy tools are in your private page." },
              { qAr: "إيه أعمل في حالة طوارئ؟", qEn: "What do I do in an emergency?", aAr: "دوسي زرار «طوارئ الحمل» تحت الشاشة، هتلاقي علامات الخطر ورقم الاتصال. طوارئ الولادة شغالة 24 ساعة.", aEn: "Tap the pregnancy-emergency button for red flags and our number. Birth emergencies are 24 hours." },
              { qAr: "هل أشعتي وتقاريري خاصة؟", qEn: "Are my scans and reports private?", aAr: "أيوه، ملفك خاص بيكِ وبالفريق الطبي المعالج بس.", aEn: "Yes, your file is visible only to you and your treating team." },
            ].map((f) => (
              <details key={f.qEn} className="motion-card group rounded-2xl border bg-card p-5 shadow-soft">
                <summary className="cursor-pointer font-semibold">{language === "ar" ? f.qAr : f.qEn}</summary>
                <p className="mt-2 leading-relaxed text-muted-foreground">{language === "ar" ? f.aAr : f.aEn}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Library teaser */}
        <section className="mt-24">
          <Link
            to="/library"
            className="motion-card group grid items-center gap-6 rounded-[2rem] border bg-card p-6 shadow-soft transition-colors hover:bg-secondary/60 sm:p-10 lg:grid-cols-[auto_1fr_auto]"
          >
            <BookOpen className="motion-icon size-14 rounded-full bg-secondary p-4 text-primary" />
            <span>
              <span className="block font-display text-2xl font-bold">{t("المكتبة التوعوية")}</span>
              <span className="mt-1 block text-muted-foreground">
                {t("مقالات قصيرة في الحمل والولادة وصحة المرأة والفحوصات والمتابعة")}
              </span>
            </span>
            <ArrowUpRight className="hidden size-6 text-primary lg:block rtl:-scale-x-100" />
          </Link>
        </section>

        <ContactSection />
      </div>
      <BrandFooter />
    </div>
  );
}
