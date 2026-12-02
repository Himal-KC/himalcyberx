"use client";

import { useState, useTransition } from "react";
import { startAutoPublishTestRun } from "@/lib/actions/auto-publish";
import { focusRing } from "@/lib/page-data";

const TYPES = [
  { value: "article", label: "Test article" },
  { value: "tutorial", label: "Test tutorial" },
  { value: "lab", label: "Test lab" },
] as const;

export function AutoPublishTestRunButtons() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="mt-5 rounded-xl border border-dashed border-hcx-border p-4">
      <p className="text-sm font-medium text-hcx-text">Test run (does not publish)</p>
      <p className="mt-1 text-xs text-hcx-text-secondary">
        Runs one piece through research, writing, review, cover image and final checks with the
        current rules, then stops before publishing so you can inspect the draft.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {TYPES.map((type) => (
          <button
            key={type.value}
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await startAutoPublishTestRun(type.value);
                setMessage(result.message);
              })
            }
            className={`rounded-full border border-hcx-cyan/40 px-3.5 py-1 text-xs font-medium text-hcx-cyan transition-colors hover:bg-hcx-cyan/10 disabled:opacity-60 ${focusRing}`}
          >
            {type.label}
          </button>
        ))}
      </div>
      {message ? <p className="mt-2 text-xs text-hcx-text-secondary">{message}</p> : null}
    </div>
  );
}
