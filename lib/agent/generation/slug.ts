import { slugifyTitle } from "@/lib/articles/validation";
import { isArticleSlugTaken } from "@/lib/supabase/admin-articles";
import { isLabSlugTaken } from "@/lib/supabase/admin-labs";
import { isTutorialSlugTaken } from "@/lib/supabase/admin-tutorials";
import type { AgentContentType } from "@/lib/supabase/types";

type SlugClient = Parameters<typeof isArticleSlugTaken>[2];

export function normalizeGeneratedSlug(slug: string): string {
  const normalized = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized || slugifyTitle("hcx-draft");
}

async function isSlugTaken(
  contentType: AgentContentType,
  slug: string,
  client?: SlugClient,
): Promise<boolean> {
  switch (contentType) {
    case "article":
      return isArticleSlugTaken(slug, undefined, client);
    case "tutorial":
      return isTutorialSlugTaken(slug, undefined, client);
    case "lab":
      return isLabSlugTaken(slug, undefined, client);
  }
}

export async function resolveUniqueSlug(
  contentType: AgentContentType,
  preferredSlug: string,
  client?: SlugClient,
): Promise<string> {
  const base = normalizeGeneratedSlug(preferredSlug);
  if (!(await isSlugTaken(contentType, base, client))) {
    return base;
  }

  for (let index = 2; index <= 20; index += 1) {
    const candidate = `${base}-${index}`;
    if (!(await isSlugTaken(contentType, candidate, client))) {
      return candidate;
    }
  }

  return `${base}-${Date.now()}`;
}
