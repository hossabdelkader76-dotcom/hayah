import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { fetchPublishedArticles, subscribeNewsletter } from "@/lib/articles-db";
import type { Article } from "@/data/articles";
import { PublicShell } from "@/components/PublicShell";
import { ArticleCard, LibraryDisclaimer } from "@/components/ArticleCard";
import { usePreferences } from "@/components/Preferences";
import { articleCategories, articles, type ArticleCategory } from "@/data/articles";

export const Route = createFileRoute("/library/")({
  head: () => ({
    meta: [
      { title: "المكتبة التوعوية — حياة" },
      {
        name: "description",
        content: "مقالات توعوية قصيرة في الحمل والولادة وصحة المرأة والفحوصات.",
      },
      { property: "og:title", content: "المكتبة التوعوية — حياة" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LibraryPage,
});

function LibraryPage() {
  const { language, t } = usePreferences();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ArticleCategory | "all">("all");

  const [dbArticles, setDbArticles] = useState<Article[]>([]);
  const [saved, setSaved] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("hayah-saved-articles") ?? "[]") as string[]; } catch { return []; } });
  const [savedOnly, setSavedOnly] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);
  useEffect(() => { void fetchPublishedArticles().then(setDbArticles); }, []);
  const allArticles = useMemo(() => {
    const slugs = new Set(dbArticles.map((a) => a.slug));
    return [...dbArticles, ...articles.filter((a) => !slugs.has(a.slug))];
  }, [dbArticles]);
  function toggleSaved(slug: string) {
    setSaved((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try { localStorage.setItem("hayah-saved-articles", JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }
  async function subscribe(e: FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.includes("@")) return;
    await subscribeNewsletter(newsletterEmail.trim());
    setNewsletterMsg(language === "ar" ? "تمام، اشتركتِ في نشرة حياة التوعوية." : "You are subscribed to the Hayah newsletter.");
    setNewsletterEmail("");
  }
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allArticles.filter((a) => {
      if (savedOnly && !saved.includes(a.slug)) return false;
      if (category !== "all" && a.category !== category) return false;
      if (!q) return true;
      const haystack = [a.title.ar, a.title.en, a.summary.ar, a.summary.en].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category, allArticles, savedOnly, saved]);

  const chipClass = (active: boolean) =>
    `whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${
      active
        ? "bg-primary text-primary-foreground"
        : "border bg-card text-muted-foreground hover:bg-accent"
    }`;

  return (
    <PublicShell
      title="المكتبة التوعوية"
      subtitle="مقالات قصيرة في الحمل والولادة وصحة المرأة والفحوصات والمتابعة"
    >
      <LibraryDisclaimer />

      <div className="flex flex-col gap-3">
        <label className="sr-only" htmlFor="library-search">
          {t("ابحثي في المقالات")}
        </label>
        <input
          id="library-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("ابحثي في المقالات")}
          className="w-full rounded-lg border bg-card px-3 py-2.5 sm:max-w-md"
        />
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t("التصنيفات")}>
          <button
            type="button"
            className={chipClass(category === "all")}
            onClick={() => setCategory("all")}
          >
            {t("الكل")}
          </button>
          <button type="button" className={chipClass(savedOnly)} onClick={() => setSavedOnly((v) => !v)}>
            {language === "ar" ? "المحفوظة" : "Saved"} ({saved.length})
          </button>
          {articleCategories.map((c) => (
            <button
              key={c.value}
              type="button"
              className={chipClass(category === c.value)}
              onClick={() => setCategory(c.value)}
            >
              {c.label[language]}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="text-muted-foreground">{t("لا توجد مقالات مطابقة لبحثك.")}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((a) => (
            <div key={a.slug} className="relative">
              <ArticleCard article={a} />
              <button type="button" onClick={() => toggleSaved(a.slug)}
                aria-label={saved.includes(a.slug) ? (language === "ar" ? "إلغاء الحفظ" : "Unsave") : (language === "ar" ? "حفظ المقال" : "Save article")}
                className="absolute end-3 top-3 grid size-9 place-items-center rounded-full bg-card/90 shadow hover:bg-accent">
                {saved.includes(a.slug) ? <BookmarkCheck className="size-5 text-primary" /> : <Bookmark className="size-5" />}
              </button>
            </div>
          ))}
        </div>
      )}
      <section className="rounded-3xl bg-secondary/70 p-6">
        <h2 className="font-display text-2xl font-bold">{language === "ar" ? "نشرة حياة التوعوية" : "Hayah awareness newsletter"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{language === "ar" ? "مقالات ونصايح قصيرة في الحمل وصحة المرأة، من غير إزعاج." : "Short articles and tips on pregnancy and women's health, no spam."}</p>
        {newsletterMsg ? <p role="status" className="mt-4 font-semibold text-primary">{newsletterMsg}</p> : (
          <form onSubmit={(e) => void subscribe(e)} className="mt-4 flex flex-wrap gap-2">
            <input type="email" required value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} dir="ltr"
              placeholder="email@example.com" aria-label="Email"
              className="min-w-64 flex-1 rounded-full border bg-card px-4 py-2.5 sm:max-w-sm" />
            <button type="submit" className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              {language === "ar" ? "اشتركي" : "Subscribe"}
            </button>
          </form>
        )}
      </section>
    </PublicShell>
  );
}
