import "server-only";

import { sanitizeRichContentHtml } from "@/lib/content/sanitize-html";
import { createClient } from "@/lib/supabase/server";

/**
 * Review Desk: drafts written by the auto-publisher (or the agent) that are
 * not published yet, with the research sources and fact-check notes.
 */

export type ReviewContentType = "article" | "tutorial" | "lab";

export interface ReviewQueueItem {
  key: string;
  type: ReviewContentType;
  id: string;
  title: string;
  slug: string;
  createdAt: string;
  qualityScore: number | null;
  featuredImage: string | null;
}

export interface ReviewSource {
  id: string;
  title: string;
  url: string;
  publisher: string | null;
}

export interface ReviewDetail extends ReviewQueueItem {
  summary: string;
  category: string | null;
  sections: Array<{ label: string; html: string }>;
  featuredImageAlt: string | null;
  sources: ReviewSource[];
  notes: string[];
  editHref: string;
}

const TABLES = { article: "articles", tutorial: "tutorials", lab: "labs" } as const;

const SECTIONS: Record<ReviewContentType, Array<{ key: string; label: string }>> = {
  article: [{ key: "content", label: "Article" }],
  tutorial: [
    { key: "introduction", label: "Introduction" },
    { key: "requirements", label: "Requirements" },
    { key: "instructions", label: "Instructions" },
    { key: "key_takeaways", label: "Key takeaways" },
    { key: "security_notes", label: "Security notes" },
  ],
  lab: [
    { key: "introduction", label: "Briefing" },
    { key: "learning_objectives", label: "Learning objectives" },
    { key: "requirements_tools", label: "Requirements and tools" },
    { key: "instructions", label: "Instructions" },
    { key: "expected_result", label: "Expected result" },
    { key: "security_notes", label: "Security notes" },
  ],
};

export function reviewKey(type: ReviewContentType, id: string): string {
  return `${type}:${id}`;
}

export async function getReviewQueue(): Promise<ReviewQueueItem[]> {
  const supabase = await createClient();
  const load = async (type: ReviewContentType) => {
    const { data } = await supabase
      .from(TABLES[type])
      .select("id, title, slug, created_at, quality_score, featured_image")
      .eq("status", "draft")
      .eq("ai_generated", true)
      .order("created_at", { ascending: false })
      .limit(30);
    return (data ?? []).map((row) => ({
      key: reviewKey(type, String(row.id)),
      type,
      id: String(row.id),
      title: String(row.title ?? "Untitled"),
      slug: String(row.slug ?? ""),
      createdAt: String(row.created_at),
      qualityScore: typeof row.quality_score === "number" ? row.quality_score : null,
      featuredImage: (row.featured_image as string | null) ?? null,
    }));
  };
  const [articles, tutorials, labs] = await Promise.all([load("article"), load("tutorial"), load("lab")]);
  return [...articles, ...tutorials, ...labs].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export async function getReviewDetail(item: ReviewQueueItem): Promise<ReviewDetail | null> {
  const supabase = await createClient();
  const { data: row } = await supabase.from(TABLES[item.type]).select("*").eq("id", item.id).maybeSingle();
  if (!row) return null;
  const record = row as Record<string, unknown>;

  let sources: ReviewSource[] = [];
  let notes: string[] = [];
  const runId = record.agent_run_id as string | null;
  if (runId) {
    const { data: run } = await supabase
      .from("agent_runs")
      .select("generation_metadata")
      .eq("id", runId)
      .maybeSingle();
    const state = (run?.generation_metadata as Record<string, unknown> | null)?.simplePublisher as
      | { sources?: ReviewSource[]; reviewNotes?: string[] }
      | undefined;
    sources = (state?.sources ?? []).map((source) => ({
      id: source.id,
      title: source.title,
      url: source.url,
      publisher: source.publisher ?? null,
    }));
    notes = state?.reviewNotes ?? [];
  }

  let category: string | null = (record.category as string | null) ?? null;
  if (item.type === "article" && record.category_id) {
    const { data: categoryRow } = await supabase
      .from("categories")
      .select("name")
      .eq("id", String(record.category_id))
      .maybeSingle();
    category = (categoryRow?.name as string | undefined) ?? null;
  }

  return {
    ...item,
    summary: String(record.excerpt ?? record.description ?? ""),
    category,
    featuredImageAlt: (record.featured_image_alt as string | null) ?? null,
    sections: SECTIONS[item.type]
      .map((section) => ({
        label: section.label,
        html: sanitizeRichContentHtml(String(record[section.key] ?? "")),
      }))
      .filter((section) => section.html.trim().length > 0),
    sources,
    notes,
    editHref: `/admin/${TABLES[item.type]}/${item.id}/edit`,
  };
}
