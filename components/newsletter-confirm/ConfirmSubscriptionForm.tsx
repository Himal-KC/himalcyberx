"use client";

import Link from "next/link";
import { useActionState } from "react";
import { confirmNewsletterSubscription } from "@/lib/actions/newsletter";
import type { FormActionState } from "@/lib/form-types";
import { focusRing } from "@/lib/page-data";

const initialState: FormActionState = { success: false, message: "" };

/** A button (not an automatic GET) so email link-scanners can't confirm on someone's behalf. */
export function ConfirmSubscriptionForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(confirmNewsletterSubscription, initialState);

  if (state.message) {
    return (
      <div className="space-y-5">
        <p
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            state.success ? "border-hcx-cyan/30 bg-hcx-cyan/5 text-hcx-cyan" : "border-hcx-red/30 bg-hcx-red/10 text-hcx-red"
          }`}
        >
          {state.message}
        </p>
        <Link href={state.success ? "/news" : "/"} className={`inline-flex font-tech text-sm text-hcx-cyan underline underline-offset-4 ${focusRing}`}>
          {state.success ? "> read today's news" : "> back to the homepage"}
        </Link>
      </div>
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="token" value={token} />
      <button
        type="submit"
        disabled={pending}
        className={`rounded-md bg-hcx-cyan px-6 py-3 font-tech text-sm font-bold text-[#001a0d] shadow-[0_0_24px_-8px_rgba(0,255,140,0.8)] transition hover:bg-white disabled:opacity-60 ${focusRing}`}
      >
        {pending ? "> confirming…" : "> confirm_subscription"}
      </button>
    </form>
  );
}
