"use client";

import { useState, useTransition } from "react";
import { retryAutoPublishJob } from "@/lib/actions/auto-publish";
import { focusRing } from "@/lib/page-data";

export function AutoPublishRetryButton({ jobId }: { jobId: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await retryAutoPublishJob(jobId);
            setMessage(result.message);
          })
        }
        className={`rounded-full border border-hcx-cyan/40 px-3 py-0.5 text-[11px] font-medium text-hcx-cyan transition-colors hover:bg-hcx-cyan/10 disabled:opacity-60 ${focusRing}`}
      >
        {pending ? "Queuing…" : "Retry"}
      </button>
      {message ? (
        <span className="max-w-56 text-right text-[11px] text-hcx-text-secondary">{message}</span>
      ) : null}
    </span>
  );
}
