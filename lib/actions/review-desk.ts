"use server";

import { revalidatePath } from "next/cache";
import {
  publishDraftContentRow,
  revalidatePublishedContentPaths,
} from "@/lib/content/publish-content-core";
import { requireAdminAuth } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export interface ReviewActionState {
  ok: boolean;
  message: string;
}

const TABLES = { article: "articles", tutorial: "tutorials", lab: "labs" } as const;
type ReviewType = keyof typeof TABLES;

function parseKey(key: string): { type: ReviewType; id: string } | null {
  const [type, id] = key.split(":");
  if (!id || !(type in TABLES)) return null;
  return { type: type as ReviewType, id };
}

/** Publishes a reviewed draft from the Review Desk. */
export async function publishReviewedDraft(
  _previous: ReviewActionState | null,
  formData: FormData,
): Promise<ReviewActionState> {
  await requireAdminAuth();
  const parsed = parseKey(String(formData.get("key") ?? ""));
  if (!parsed) {
    return { ok: false, message: "Unknown item." };
  }

  const supabase = await createClient();
  const outcome = await publishDraftContentRow({
    supabase: supabase as never,
    contentType: parsed.type,
    contentId: parsed.id,
  });
  if (!outcome.ok && outcome.code !== "ALREADY_PUBLISHED") {
    return { ok: false, message: outcome.message };
  }

  const { data } = await supabase.from(TABLES[parsed.type]).select("slug").eq("id", parsed.id).maybeSingle();
  if (data?.slug) {
    try {
      revalidatePublishedContentPaths(parsed.type, String(data.slug));
    } catch {
      // Pages refresh on their normal schedule.
    }
  }
  revalidatePath("/admin/review");
  return { ok: true, message: "Published. It's live on the site now." };
}
