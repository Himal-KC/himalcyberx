"use client";

import { useActionState } from "react";
import { publishReviewedDraft, type ReviewActionState } from "@/lib/actions/review-desk";
import { adminPrimaryButton } from "@/components/admin/ui/AdminUi";

export function ReviewPublishButton({ itemKey }: { itemKey: string }) {
  const [state, action, pending] = useActionState<ReviewActionState | null, FormData>(publishReviewedDraft, null);
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name="key" value={itemKey} />
      <button type="submit" disabled={pending || state?.ok === true} className={`${adminPrimaryButton} disabled:opacity-60`}>
        {pending ? "Publishing…" : state?.ok ? "Published ✓" : "Approve & publish"}
      </button>
      {state ? (
        <span role="status" className={`text-xs ${state.ok ? "text-hcx-green" : "text-hcx-red"}`}>
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
