"use client";

import { useActionState, useState } from "react";
import { signIn, type AuthActionState } from "@/lib/actions/auth";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { focusRing, iconButtonClass } from "@/lib/page-data";

const INITIAL_STATE: AuthActionState = {};

const adminInputClass =
  "w-full rounded-md border border-[#00ff8c]/25 bg-[#020604] py-3 font-tech text-sm text-[#e8fff3] placeholder:text-[#2f7d57] transition-colors focus:border-[#00ff8c] focus:outline-none focus:ring-2 focus:ring-[#00ff8c]/20 disabled:cursor-not-allowed disabled:opacity-60";

const adminLabelClass = "block font-tech text-[12px] uppercase tracking-[0.14em] text-[#00ff8c]";

export function AdminLoginForm({
  initialError,
}: {
  initialError?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    signIn,
    initialError ? { error: initialError } : INITIAL_STATE,
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form
      action={formAction}
      noValidate
      className="relative overflow-hidden rounded-lg border border-[#00ff8c]/30 bg-[rgba(3,12,7,0.92)] shadow-[0_0_60px_-20px_rgba(0,255,140,0.45)]"
      aria-label="Admin sign in"
    >
      <div className="flex items-center justify-between border-b border-[#00ff8c]/20 px-4 py-2.5 font-tech text-[11px] text-[#6fbf97]">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff4d6d]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffb020]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#00ff8c]" aria-hidden="true" />
          <span className="ml-2">/dev/tty0 · auth</span>
        </span>
        <span>ENCRYPTED</span>
      </div>
      <div className="p-6 sm:p-8">
      {state.error && (
        <div
          role="alert"
          aria-live="polite"
          className="mb-6 rounded-lg border border-hcx-red/25 bg-hcx-red/10 p-4 text-sm text-hcx-red"
        >
          {state.error}
        </div>
      )}

      <div className="space-y-5">
        <div>
          <label htmlFor="admin-email" className={adminLabelClass}>
            login:
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            disabled={isPending}
            aria-invalid={Boolean(state.error)}
            className={`mt-2 px-4 ${adminInputClass}`}
          />
        </div>

        <div>
          <label htmlFor="admin-password" className={adminLabelClass}>
            password:
          </label>
          <div className="relative mt-2">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              disabled={isPending}
              aria-invalid={Boolean(state.error)}
              className={`pl-4 pr-14 ${adminInputClass}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              disabled={isPending}
              className={`${iconButtonClass} absolute right-1 top-1/2 -translate-y-1/2 text-[#6fbf97] transition-colors hover:text-[#00ff8c] disabled:cursor-not-allowed disabled:opacity-60`}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              aria-controls="admin-password"
            >
              {showPassword ? (
                <EyeOffIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 font-tech text-[12px] text-[#8fbfa6]">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-[#00ff8c]/40 bg-[#020604] text-[#00ff8c] accent-[#00ff8c] focus:ring-[#00ff8c]/30"
          />
          Remember me
        </label>
        <button
          type="button"
          className={`font-tech text-[12px] text-[#00ff8c] transition-opacity hover:opacity-80 ${focusRing}`}
          onClick={(event) => event.preventDefault()}
          aria-disabled="true"
          title="Password recovery coming soon"
        >
          Forgot password?
        </button>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`mt-6 w-full rounded-md bg-[#00ff8c] px-4 py-3 font-tech text-sm font-bold text-[#001a0d] shadow-[0_0_30px_-6px_rgba(0,255,140,0.8)] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
      >
        {isPending ? "> authenticating…" : "> authenticate"}
      </button>

      <p className="mt-6 text-center font-tech text-[11px] leading-relaxed text-[#2f7d57]">
        Authorised operators only. Access attempts are logged.
      </p>
      </div>
    </form>
  );
}
