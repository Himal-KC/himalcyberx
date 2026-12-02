"use client";

import { useState, useTransition } from "react";
import { polishAllContent } from "@/lib/actions/editorial-polish";
import { focusRing } from "@/lib/page-data";

export function PolishAllButton({ count }: { count: number }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        disabled={pending || count === 0}
        onClick={() =>
          startTransition(async () => {
            const result = await polishAllContent();
            setMessage(result.message);
          })
        }
        className={`rounded-full bg-hcx-cyan px-5 py-2 text-sm font-semibold text-hcx-bg transition-colors hover:bg-white disabled:opacity-50 ${focusRing}`}
      >
        {pending ? "Polishing…" : `Polish ${count} item${count === 1 ? "" : "s"}`}
      </button>
      {message ? <p className="text-xs text-hcx-text-secondary">{message}</p> : null}
    </div>
  );
}
