"use server";

import { revalidatePath } from "next/cache";
import { applyPolish, findPolishCandidates } from "@/lib/content/editorial-polish";
import { requireAdminAuth } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export interface PolishAllState {
  ok: boolean;
  message: string;
}

/** Removes research-pipeline wording from every article, tutorial and lab that has it. */
export async function polishAllContent(): Promise<PolishAllState> {
  await requireAdminAuth();
  const client = await createClient();
  const candidates = await findPolishCandidates(client);

  if (candidates.length === 0) {
    return { ok: true, message: "Nothing to polish: all content already reads cleanly." };
  }

  let cleaned = 0;
  for (const candidate of candidates) {
    if (await applyPolish(client, candidate)) {
      cleaned += 1;
    }
  }

  revalidatePath("/", "layout");
  return {
    ok: cleaned === candidates.length,
    message:
      cleaned === candidates.length
        ? `Polished ${cleaned} item${cleaned === 1 ? "" : "s"}. Changes are live.`
        : `Polished ${cleaned} of ${candidates.length}. Some updates failed; try again.`,
  };
}
