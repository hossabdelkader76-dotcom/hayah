import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Phone, Search, Siren, X } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { articles } from "@/data/articles";
import { clinicContact, services as fallbackServices } from "@/data/clinic";
import { fetchPublicServices, type PublicService } from "@/lib/clinic-data";

/** Ctrl+K quick search + floating pregnancy-emergency button (all pages). */
export function GlobalExtras() {
  const { language } = usePreferences();
  const ar = language === "ar";
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [q, setQ] = useState("");
  const [liveServices, setLiveServices] = useState<PublicService[] | null>(null);
  useEffect(() => {
    if (!searchOpen) return;
    let cancelled = false;
    void fetchPublicServices().then((rows) => {
      if (!cancelled && rows && rows.length > 0) setLiveServices(rows);
    }).catch(() => { /* keep fallback list */ });
    return () => { cancelled = true; };
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") { setSearchOpen(false); setEmergencyOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const pages = [
      { label: ar ? "الرئيسية" : "Home", to: "/" as const },
      { label: ar ? "المكتبة التوعوية" : "Awareness library", to: "/library" as const },
      { label: ar ? "تواصل معنا" : "Contact", to: "/contact" as const },
      { label: ar ? "تسجيل الدخول" : "Sign in", to: "/login" as const },
      { label: ar ? "إنشاء حساب" : "Create account", to: "/signup" as const },
    ].filter((p) => !needle || p.label.toLowerCase().includes(needle));
    const arts = articles.filter((a) => !needle || `${a.title.ar} ${a.title.en} ${a.summary.ar} ${a.summary.en}`.toLowerCase().includes(needle));
    const svcs = (liveServices ?? fallbackServices).filter((s) => s.available && (!needle || s.name.includes(q.trim())));
    return { pages, arts, svcs };
  }, [q, ar, liveServices]);

  const redFlags = ar
    ? ["نزيف مهبلي", "نزول ماء الجنين", "قلة أو توقف حركة الجنين", "صداع شديد أو زغللة في النظر", "ألم شديد بالبطن أو تقلصات منتظمة قبل الأسبوع 37", "تورم مفاجئ بالوجه واليدين", "حرارة عالية أو قيء مستمر"]
    : ["Vaginal bleeding", "Leaking amniotic fluid", "Reduced or absent baby movements", "Severe headache or blurred vision", "Severe abdominal pain or regular contractions before week 37", "Sudden swelling of face and hands", "High fever or persistent vomiting"];
  const phone = clinicContact.emergencyPhone!.replaceAll(" ", "");

  return (
    <>
      <button type="button" onClick={() => setEmergencyOpen(true)}
        className="fixed bottom-5 end-5 z-40 flex items-center gap-2 rounded-full bg-destructive px-4 py-3 text-sm font-bold text-white shadow-lg hover:opacity-90">
        <Siren className="size-5" /> {ar ? "طوارئ الحمل" : "Pregnancy emergency"}
      </button>
      <button type="button" onClick={() => setSearchOpen(true)} aria-label={ar ? "بحث سريع" : "Quick search"}
        className="fixed bottom-5 start-5 z-40 flex items-center gap-2 rounded-full border bg-card px-4 py-3 text-sm font-semibold shadow-lg hover:bg-accent">
        <Search className="size-5" /> <span className="hidden sm:inline">{ar ? "بحث" : "Search"}</span>
        <kbd className="hidden rounded border px-1 text-[10px] text-muted-foreground sm:inline">Ctrl K</kbd>
      </button>

      {searchOpen && (
        <div className="fixed inset-0 z-50 grid place-items-start justify-center bg-black/50 p-4 pt-20" role="dialog" aria-modal onClick={() => setSearchOpen(false)}>
          <div className="w-full max-w-lg rounded-3xl border bg-card p-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2">
              <Search className="size-5 text-primary" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)}
                placeholder={ar ? "ابحثي عن صفحة أو مقال أو خدمة…" : "Search pages, articles, services…"}
                className="w-full bg-transparent py-2 outline-none" />
              <button type="button" aria-label="Close" onClick={() => setSearchOpen(false)}><X className="size-5" /></button>
            </div>
            <div className="mt-2 max-h-[60vh] space-y-3 overflow-y-auto text-sm">
              {results.pages.map((p) => (
                <button key={p.to} type="button" className="block w-full rounded-xl px-3 py-2 text-start hover:bg-accent"
                  onClick={() => { setSearchOpen(false); void navigate({ to: p.to }); }}>{p.label}</button>
              ))}
              {results.arts.map((a) => (
                <Link key={a.slug} to="/library/$slug" params={{ slug: a.slug }} onClick={() => setSearchOpen(false)}
                  className="block rounded-xl px-3 py-2 hover:bg-accent">
                  <span className="font-semibold">{a.title[language]}</span>
                  <span className="block text-xs text-muted-foreground">{a.summary[language]}</span>
                </Link>
              ))}
              {results.svcs.map((s) => (
                <div key={s.name} className="flex justify-between rounded-xl px-3 py-2">
                  <span>{s.name}</span><b className="text-primary">{s.price.toLocaleString(ar ? "ar-EG" : "en-US")} {ar ? "ج.م" : "EGP"}</b>
                </div>
              ))}
              {results.pages.length + results.arts.length + results.svcs.length === 0 && (
                <p className="px-3 py-2 text-muted-foreground">{ar ? "لا توجد نتائج." : "No results."}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {emergencyOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal onClick={() => setEmergencyOpen(false)}>
          <div className="w-full max-w-md rounded-3xl border bg-card p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><Siren className="text-destructive" />{ar ? "علامات خطر في الحمل" : "Pregnancy red flags"}</h2>
              <button type="button" aria-label="Close" onClick={() => setEmergencyOpen(false)}><X className="size-5" /></button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {ar ? "لو عندك أي علامة من دول، كلمينا أو روحي أقرب طوارئ على طول — ما تستنيش." : "If you have any of these, call us or go to the nearest emergency department at once — do not wait."}
            </p>
            <ul className="mt-4 list-disc space-y-1.5 ps-5 text-sm">
              {redFlags.map((f) => <li key={f}>{f}</li>)}
            </ul>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <a href={`tel:${phone}`} className="flex items-center justify-center gap-2 rounded-full bg-destructive px-4 py-3 text-center font-bold text-white hover:opacity-90">
                <Phone className="size-5 shrink-0" /> {ar ? "اتصلي بينا دلوقتي" : "Call us now"} <span dir="ltr">{clinicContact.emergencyPhone}</span>
              </a>
              <a href={`tel:${clinicContact.ambulancePhone}`} className="flex items-center justify-center gap-2 rounded-full border-2 border-destructive px-4 py-3 text-center font-bold text-destructive hover:bg-destructive/10">
                <Siren className="size-5 shrink-0" /> {ar ? "الإسعاف" : "Ambulance"} <span dir="ltr" className="text-lg">{clinicContact.ambulancePhone}</span>
              </a>
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground">{ar ? clinicContact.emergency : "Birth emergencies: 24 hours"}</p>
          </div>
        </div>
      )}
    </>
  );
}
