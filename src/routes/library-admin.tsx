import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Shell, Panel } from "@/components/Shell";
import { usePreferences } from "@/components/Preferences";
import { requireRole, useAuth } from "@/lib/auth";
import { articleCategories, categoryLabel, type ArticleCategory } from "@/data/articles";
import {
  fetchAllArticles, reviewArticle, submitArticle, updateArticle,
  type ArticleInput, type DbArticle,
} from "@/lib/articles-db";

/**
 * Doctor article workflow: a doctor adds an article -> it stays pending
 * and hidden from the public -> a DIFFERENT doctor/admin accepts it ->
 * only then it is published in /library. Self-approval is blocked in the
 * UI and by the DB trigger (migration 0008).
 */
export const Route = createFileRoute("/library-admin")({
  beforeLoad: () => requireRole("doctor"),
  head: () => ({ meta: [{ title: "إدارة مقالات المكتبة — حياة" }, { name: "robots", content: "noindex" }] }),
  component: LibraryAdminPage,
});

const inputClass = "w-full rounded-lg border bg-background px-3 py-2.5 font-normal";

function LibraryAdminPage() {
  const { language } = usePreferences();
  const ar = language === "ar";
  const { session, role } = useAuth();
  const [items, setItems] = useState<DbArticle[]>([]);
  const [dbReady, setDbReady] = useState<boolean | null>(null);
  const [editing, setEditing] = useState<DbArticle | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setItems(await fetchAllArticles()); setDbReady(true); }
    catch { setDbReady(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const get = (name: string) => String(data.get(name) ?? "").trim();
    const titleAr = get("titleAr");
    const slug = editing?.slug ?? (get("slug") || titleAr.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || `article-${Date.now()}`);
    const input: ArticleInput = {
      slug, category: get("category") as ArticleCategory,
      titleAr, titleEn: get("titleEn") || titleAr,
      summaryAr: get("summaryAr"), summaryEn: get("summaryEn") || get("summaryAr"),
      bodyAr: get("bodyAr"), bodyEn: get("bodyEn") || get("bodyAr"),
      source: get("source"), reviewer: get("reviewer"),
      imageUrl: get("imageUrl"),
      conditionTags: get("conditionTags").split(",").map((s) => s.trim()).filter(Boolean),
    };
    setBusy(true);
    try {
      if (editing) await updateArticle(editing.id, input);
      else await submitArticle(input, session.user.id);
      toast.success(ar ? "اتحفظ المقال وبقى مستني قبول دكتور تاني عشان يتنشر." : "Saved — awaiting another doctor's acceptance before publishing.");
      setEditing(null); form.reset(); await load();
    } catch {
      toast.error(ar ? "تعذر الحفظ. اتأكد إن جدول المقالات متفعل (migration 0008)." : "Save failed. Check the articles table is applied (migration 0008).");
    } finally { setBusy(false); }
  }

  async function review(item: DbArticle, accept: boolean) {
    setBusy(true);
    try {
      await reviewArticle(item.id, accept);
      toast.success(accept ? (ar ? "اتقبل المقال واتنشر في المكتبة." : "Accepted and published.") : (ar ? "اترفض المقال ومش هيظهر للعامة." : "Rejected; hidden from the public."));
      await load();
    } catch {
      toast.error(ar ? "تعذر التنفيذ. ما ينفعش تقبل مقالك بنفسك." : "Failed. You cannot accept your own article.");
    } finally { setBusy(false); }
  }

  const statusLabel = (s: DbArticle["dbStatus"]) =>
    ar ? { draft: "مسودة", pending: "مستني قبول دكتور", published: "منشور", rejected: "مرفوض" }[s]
       : { draft: "Draft", pending: "Awaiting doctor acceptance", published: "Published", rejected: "Rejected" }[s];

  return (
    <Shell title="إدارة مقالات المكتبة" subtitle="إضافة مقالات ومراجعتها قبل النشر" requiredRole="doctor">
      <p role="note" className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
        {ar
          ? "المقال اللي تضيفه ما بيتنشرش على طول: بيبقى مستني، ودكتور تاني (أو الأدمن) لازم يقبله عشان يظهر في المكتبة للعامة. ما ينفعش تقبل مقالك بنفسك."
          : "Your article is not published immediately: it stays pending until another doctor (or admin) accepts it. You cannot accept your own article."}
      </p>
      {dbReady === false && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
          {ar ? "جدول المقالات لسه مش متفعل في قاعدة البيانات (migration 0008). المقالات الحالية في المكتبة شغالة، بس الإضافة والقبول هيشتغلوا بعد تفعيله." : "The articles table is not applied yet (migration 0008). Existing library articles still work; adding/accepting starts once it is applied."}
        </p>
      )}

      <Panel title={editing ? "تعديل مقال وإعادة إرساله للمراجعة" : "إضافة مقال جديد"}>
        <form key={editing?.id ?? "new"} className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => void handleSubmit(e)}>
          <Field label={ar ? "العنوان بالعربية" : "Title (Arabic)"}><input name="titleAr" required defaultValue={editing?.title.ar} className={inputClass} /></Field>
          <Field label={ar ? "العنوان بالإنجليزية" : "Title (English)"}><input name="titleEn" defaultValue={editing?.title.en} className={inputClass} /></Field>
          <Field label={ar ? "التصنيف" : "Category"}>
            <select name="category" defaultValue={editing?.category ?? "pregnancy-birth"} className={inputClass}>
              {articleCategories.map((c) => <option key={c.value} value={c.value}>{c.label[language]}</option>)}
            </select>
          </Field>
          {!editing && <Field label="slug"><input name="slug" dir="ltr" className={inputClass} placeholder="my-article" /></Field>}
          <Field label={ar ? "ملخص بالعربية" : "Summary (Arabic)"}><textarea name="summaryAr" required rows={2} defaultValue={editing?.summary.ar} className={inputClass} /></Field>
          <Field label={ar ? "ملخص بالإنجليزية" : "Summary (English)"}><textarea name="summaryEn" rows={2} defaultValue={editing?.summary.en} className={inputClass} /></Field>
          <Field label={ar ? "النص بالعربية" : "Body (Arabic)"}><textarea name="bodyAr" required rows={6} defaultValue={editing?.body.ar.join("\n\n")} className={inputClass} /></Field>
          <Field label={ar ? "النص بالإنجليزية" : "Body (English)"}><textarea name="bodyEn" rows={6} defaultValue={editing?.body.en.join("\n\n")} className={inputClass} /></Field>
          <Field label={ar ? "المصدر (مجلة علمية أو جهة طبية)" : "Source"}><input name="source" defaultValue={editing?.source.en} className={inputClass} /></Field>
          <Field label={ar ? "الطبيب المُراجِع" : "Reviewing doctor"}><input name="reviewer" defaultValue={editing?.reviewer ?? ""} className={inputClass} /></Field>
          <Field label={ar ? "رابط الصورة" : "Image URL"}><input name="imageUrl" type="url" defaultValue={editing?.imageUrl ?? ""} className={inputClass} /></Field>
          <Field label={ar ? "وسوم الحالة (مفصولة بفواصل)" : "Condition tags"}><input name="conditionTags" defaultValue={editing?.conditionTags.join(", ")} className={inputClass} /></Field>
          <div className="flex gap-3 sm:col-span-2">
            <button type="submit" disabled={busy} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
              {editing ? (ar ? "حفظ وإرسال للمراجعة" : "Save & resubmit") : (ar ? "إضافة وإرسال لقبول دكتور" : "Add & send for doctor acceptance")}
            </button>
            {editing && <button type="button" onClick={() => setEditing(null)} className="rounded-lg border px-5 py-2.5 text-sm font-semibold hover:bg-accent">{ar ? "إلغاء" : "Cancel"}</button>}
          </div>
        </form>
      </Panel>

      <Panel title="المقالات وحالتها">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{ar ? "لا توجد مقالات مضافة من الأطباء بعد. مقالات المكتبة الأساسية ظاهرة للعامة كالمعتاد." : "No doctor-submitted articles yet. The core library articles remain public as usual."}</p>
        ) : (
          <ul className="space-y-2">
            {items.map((a) => {
              const mine = a.authorId === session?.user.id;
              const canReview = a.dbStatus === "pending" && !mine && (role === "doctor" || role === "admin");
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted p-3 text-sm">
                  <span>
                    <b>{a.title[language]}</b>{" "}
                    <span className="text-muted-foreground">— {categoryLabel(a.category, language)} · {statusLabel(a.dbStatus)}{mine ? (ar ? " · مقالك" : " · yours") : ""}</span>
                    <span className="block text-xs text-muted-foreground">{a.summary[language]}</span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    {canReview && <>
                      <button type="button" disabled={busy} onClick={() => void review(a, true)} className="rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">{ar ? "قبول ونشر" : "Accept & publish"}</button>
                      <button type="button" disabled={busy} onClick={() => void review(a, false)} className="rounded-lg border bg-background px-3 py-1.5 text-destructive hover:bg-accent disabled:opacity-60">{ar ? "رفض" : "Reject"}</button>
                    </>}
                    {mine && a.dbStatus !== "published" && (
                      <button type="button" onClick={() => setEditing(a)} className="rounded-lg border bg-background px-3 py-1.5 hover:bg-accent">{ar ? "تعديل" : "Edit"}</button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </Shell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="space-y-1.5 text-sm font-medium">{label}{children}</label>;
}
