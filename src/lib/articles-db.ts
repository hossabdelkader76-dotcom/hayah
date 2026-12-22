import { supabase } from "@/integrations/supabase/client";
import type { Article, ArticleCategory } from "@/data/articles";

/**
 * DB-backed articles (migration 0008). Doctors submit as pending; only a
 * different doctor/admin accepting flips status to published, and RLS
 * hides everything unpublished from the public. If the table is not
 * applied yet, reads return [] and the static seed library still works.
 */
export type DbArticle = Article & {
  id: string;
  dbStatus: "draft" | "pending" | "published" | "rejected";
  authorId: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const table = () => (supabase as any).from("articles");

type Row = Record<string, unknown>;
function mapRow(r: Row): DbArticle {
  const bodyAr = String(r["body_ar"] ?? "").split(/\n{2,}/).filter(Boolean);
  const bodyEn = String(r["body_en"] ?? "").split(/\n{2,}/).filter(Boolean);
  const status = String(r["status"] ?? "pending") as DbArticle["dbStatus"];
  return {
    id: String(r["id"]),
    slug: String(r["slug"]),
    category: String(r["category"]) as ArticleCategory,
    title: { ar: String(r["title_ar"] ?? ""), en: String(r["title_en"] || r["title_ar"] || "") },
    summary: { ar: String(r["summary_ar"] ?? ""), en: String(r["summary_en"] || r["summary_ar"] || "") },
    body: { ar: bodyAr, en: bodyEn.length ? bodyEn : bodyAr },
    imageUrl: (r["image_url"] as string | null) ?? null,
    source: { ar: String(r["source"] ?? ""), en: String(r["source"] ?? "") },
    reviewer: (r["reviewer_name"] as string | null) ?? null,
    publishedAt: r["published_at"] ? String(r["published_at"]).slice(0, 10) : null,
    status: status === "published" ? "published" : "sample",
    conditionTags: Array.isArray(r["condition_tags"]) ? (r["condition_tags"] as string[]) : [],
    dbStatus: status,
    authorId: (r["author_id"] as string | null) ?? null,
  };
}

export async function fetchPublishedArticles(): Promise<DbArticle[]> {
  try {
    const { data, error } = await table().select("*").eq("status", "published").order("published_at", { ascending: false });
    if (error || !data) return [];
    return (data as Row[]).map(mapRow);
  } catch { return []; }
}

/** Staff view: all articles incl. pending. Throws if table missing. */
export async function fetchAllArticles(): Promise<DbArticle[]> {
  const { data, error } = await table().select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as Row[]).map(mapRow);
}

export type ArticleInput = {
  slug: string; category: ArticleCategory;
  titleAr: string; titleEn: string; summaryAr: string; summaryEn: string;
  bodyAr: string; bodyEn: string; source: string; reviewer: string;
  imageUrl: string; conditionTags: string[];
};

/** Submit for review — always pending, never published directly. */
export async function submitArticle(input: ArticleInput, authorId: string) {
  const { error } = await table().insert({
    slug: input.slug, category: input.category,
    title_ar: input.titleAr, title_en: input.titleEn,
    summary_ar: input.summaryAr, summary_en: input.summaryEn,
    body_ar: input.bodyAr, body_en: input.bodyEn,
    source: input.source, reviewer_name: input.reviewer || null,
    image_url: input.imageUrl || null, condition_tags: input.conditionTags,
    status: "pending", author_id: authorId,
  });
  if (error) throw error;
}

export async function updateArticle(id: string, input: ArticleInput) {
  const { error } = await table().update({
    category: input.category,
    title_ar: input.titleAr, title_en: input.titleEn,
    summary_ar: input.summaryAr, summary_en: input.summaryEn,
    body_ar: input.bodyAr, body_en: input.bodyEn,
    source: input.source, reviewer_name: input.reviewer || null,
    image_url: input.imageUrl || null, condition_tags: input.conditionTags,
    status: "pending",
  }).eq("id", id);
  if (error) throw error;
}

/** Accept (publish) or reject. DB trigger blocks self-approval. */
export async function reviewArticle(id: string, accept: boolean) {
  const { error } = await table().update({ status: accept ? "published" : "rejected" }).eq("id", id);
  if (error) throw error;
}

export async function subscribeNewsletter(email: string): Promise<"db" | "local"> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("newsletter_subscribers").insert({ email });
    if (!error) return "db";
    if (String(error.message ?? "").toLowerCase().includes("duplicate")) return "db";
  } catch { /* fall through */ }
  try {
    const list = JSON.parse(localStorage.getItem("hayah-newsletter") ?? "[]") as string[];
    if (!list.includes(email)) localStorage.setItem("hayah-newsletter", JSON.stringify([...list, email]));
  } catch { /* ignore */ }
  return "local";
}
