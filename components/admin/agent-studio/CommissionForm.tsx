"use client";

import { useActionState, useState } from "react";
import { commissionPiece, type CommissionState } from "@/lib/actions/agent-studio";
import { focusRing } from "@/lib/page-data";

const TYPES = [
  { value: "article", label: "News article", hint: "Leave the topic empty to use the freshest security story from the last 48 hours." },
  { value: "tutorial", label: "Tutorial", hint: "Leave the topic empty to use the next tutorial on the list." },
  { value: "lab", label: "Cyber lab", hint: "Leave the topic empty to use the next lab on the list." },
] as const;

export function CommissionForm() {
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>("article");
  const [state, action, pending] = useActionState<CommissionState | null, FormData>(commissionPiece, null);
  const current = TYPES.find((item) => item.value === type) ?? TYPES[0];

  return (
    <form action={action} className="hcx-panel rounded-xl border p-5 sm:p-6">
      <p className="font-tech text-[12px] uppercase tracking-[0.14em] text-hcx-cyan">{"> new_task"}</p>
      <h2 className="mt-2 text-lg font-semibold text-hcx-text">Commission a piece</h2>

      <input type="hidden" name="type" value={type} />
      <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Type of piece">
        {TYPES.map((item) => (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={type === item.value}
            onClick={() => setType(item.value)}
            className={`rounded-md border px-3 py-2.5 font-tech text-[12px] transition ${focusRing} ${
              type === item.value
                ? "border-hcx-cyan bg-hcx-cyan/10 text-hcx-cyan shadow-[inset_0_0_0_1px_rgba(0,255,140,0.4)]"
                : "border-hcx-border text-hcx-text-secondary hover:border-hcx-cyan/40 hover:text-hcx-text"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label htmlFor="studio-topic" className="mt-5 block font-tech text-[11px] uppercase tracking-[0.14em] text-hcx-text-secondary">
        Topic (optional)
      </label>
      <div className="mt-2 flex items-center gap-2 rounded-md border border-hcx-border bg-[#020604] px-3 focus-within:border-hcx-cyan">
        <span className="font-tech text-[13px] text-hcx-cyan" aria-hidden="true">$</span>
        <input
          id="studio-topic"
          name="topic"
          maxLength={300}
          placeholder={type === "article" ? "e.g. new Fortinet zero-day exploited" : type === "tutorial" ? "e.g. hunting with Sysmon event ID 1" : "e.g. analyse a phishing email's headers"}
          className="w-full border-0 bg-transparent py-3 font-tech text-sm text-hcx-text placeholder:text-hcx-text-secondary/50 focus:outline-none focus:ring-0"
        />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-hcx-text-secondary">{current.hint}</p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className={`rounded-md bg-hcx-cyan px-5 py-2.5 font-tech text-[13px] font-bold text-[#001a0d] shadow-[0_0_24px_-8px_rgba(0,255,140,0.8)] transition hover:bg-white disabled:opacity-60 ${focusRing}`}
        >
          {pending ? "> queuing…" : "> run_agent"}
        </button>
        <span className="text-xs text-hcx-text-secondary">Saved as a draft. Nothing is published until you approve it.</span>
      </div>

      {state ? (
        <p
          role="status"
          className={`mt-4 rounded-md border px-3 py-2 text-sm ${
            state.ok ? "border-hcx-cyan/30 bg-hcx-cyan/5 text-hcx-cyan" : "border-hcx-red/30 bg-hcx-red/10 text-hcx-red"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
