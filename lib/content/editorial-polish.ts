import "server-only";

import {
  findEditorialMetaPhrases,
  stripEditorialMetaFromHtml,
  stripEditorialMetaFromText,
} from "@/lib/agent/content/editorial-style-core";
import type { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

export type PolishContentType = "article" | "tutorial" | "lab";

const TABLES: Record<PolishContentType, { table: string; fields: string[] }> = {
  article: {
    table: "articles",
    fields: ["excerpt", "content", "seo_description", "og_description"],
  },
  tutorial: {
    table: "tutorials",
    fields: ["description", "requirements", "introduction", "instructions", "key_takeaways", "security_notes"],
  },
  lab: {
    table: "labs",
    fields: [
      "description",
      "learning_objectives",
      "requirements_tools",
      "introduction",
      "instructions",
      "expected_result",
      "security_notes",
    ],
  },
};

export interface PolishCandidate {
  contentType: PolishContentType;
  id: string;
  title: string;
  status: string;
  phrases: string[];
  updates: Record<string, string>;
}

function polishValue(value: string): string {
  const isHtml = /<(p|li|h[1-6]|ul|ol)[\s>]/i.test(value);
  const next = isHtml ? stripEditorialMetaFromHtml(value) : stripEditorialMetaFromText(value);
  // Never blank a field: if everything would be removed, keep the original.
  return next.replace(/<[^>]+>/g, "").trim().length > 0 ? next : value;
}

/** Finds content containing research-pipeline wording and prepares the cleaned text. */
export async function findPolishCandidates(client: Client): Promise<PolishCandidate[]> {
  const candidates: PolishCandidate[] = [];

  for (const [contentType, config] of Object.entries(TABLES) as Array<
    [PolishContentType, (typeof TABLES)[PolishContentType]]
  >) {
    const { data, error } = await client
      .from(config.table)
      .select(["id", "title", "status", ...config.fields].join(", "))
      // Drafts are handled by the agent pipeline; editing them here would make
      // their fact-check review out of date.
      .eq("status", "published")
      .limit(500);

    if (error || !data) {
      continue;
    }

    for (const row of data as unknown as Array<Record<string, unknown>>) {
      const updates: Record<string, string> = {};
      const phrases = new Set<string>();

      for (const field of config.fields) {
        const value = row[field];
        if (typeof value !== "string" || !value.trim()) {
          continue;
        }
        const polished = polishValue(value);
        if (polished !== value && polished.trim() !== value.trim()) {
          updates[field] = polished;
          for (const phrase of findEditorialMetaPhrases(value)) {
            phrases.add(phrase);
          }
          if (phrases.size === 0) {
            phrases.add("unlinked HCX reference");
          }
        }
      }

      if (Object.keys(updates).length > 0) {
        candidates.push({
          contentType,
          id: String(row.id),
          title: String(row.title ?? "Untitled"),
          status: String(row.status ?? ""),
          phrases: [...phrases].slice(0, 4),
          updates,
        });
      }
    }
  }

  return candidates;
}

export async function applyPolish(
  client: Client,
  candidate: PolishCandidate,
): Promise<boolean> {
  const { error } = await client
    .from(TABLES[candidate.contentType].table)
    .update(candidate.updates)
    .eq("id", candidate.id);
  return !error;
}
