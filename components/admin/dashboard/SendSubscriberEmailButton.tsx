"use client";

import { useState, useTransition } from "react";
import { sendSubscriberEmail } from "@/lib/actions/email-status";
import { focusRing } from "@/lib/page-data";

export function SendSubscriberEmailButton({ itemKey, label }: { itemKey: string; label: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  return (
    <span className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await sendSubscriberEmail(itemKey);
            setMessage(result.message);
          })
        }
        className={`rounded-full border border-hcx-cyan/50 px-3 py-1 text-[11px] font-semibold text-hcx-cyan transition hover:bg-hcx-cyan/10 disabled:opacity-60 ${focusRing}`}
      >
        {pending ? "Sending…" : label}
      </button>
      {message ? <span className="max-w-[14rem] text-right text-[10px] text-hcx-text-secondary">{message}</span> : null}
    </span>
  );
}
