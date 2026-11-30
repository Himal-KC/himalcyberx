"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LearnerSignOutButton } from "@/components/auth/LearnerSignOutButton";
import { UserIcon } from "@/components/icons";
import {
  LEARNER_DASHBOARD_PATH,
  LEARNER_PROFILE_PATH,
} from "@/lib/auth/constants";
import { focusRing } from "@/lib/page-data";
import { createClient } from "@/lib/supabase/client";

type AuthNavState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "signed-out" }
  | { status: "signed-in"; label: string };

interface HeaderAuthNavProps {
  variant: "desktop" | "mobile";
  onNavigate?: () => void;
}

function hasPublicSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

function accountLabel(user: {
  user_metadata?: Record<string, unknown>;
  email?: string | null;
}): string {
  const displayName = user.user_metadata?.display_name;
  if (typeof displayName === "string" && displayName.trim()) {
    return displayName.trim();
  }

  return "Account";
}

export function HeaderAuthNav({ variant, onNavigate }: HeaderAuthNavProps) {
  const supabaseConfigured = hasPublicSupabaseEnv();
  const [state, setState] = useState<AuthNavState>(
    supabaseConfigured ? { status: "loading" } : { status: "unavailable" },
  );

  useEffect(() => {
    if (!supabaseConfigured) {
      return;
    }

    const supabase = createClient();
    let cancelled = false;

    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (cancelled) {
        return;
      }

      if (!data.user) {
        setState({ status: "signed-out" });
        return;
      }

      let label = accountLabel(data.user);
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name, username")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (cancelled) {
        return;
      }

      if (profile?.display_name && typeof profile.display_name === "string") {
        label = profile.display_name;
      } else if (profile?.username && typeof profile.username === "string") {
        label = profile.username;
      }

      setState({ status: "signed-in", label });
    };

    void load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void load();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [supabaseConfigured]);

  if (state.status === "unavailable") {
    return null;
  }

  if (state.status === "loading") {
    if (variant === "mobile") {
      return (
        <li className="pt-2">
          <div className="h-11 animate-pulse rounded-md bg-hcx-card" />
        </li>
      );
    }

    return (
      <div
        className="h-9 w-9 animate-pulse rounded-full bg-hcx-card/80"
        aria-hidden="true"
      />
    );
  }

  if (state.status === "signed-out") {
    return null;
  }

  if (variant === "mobile") {
    return (
      <>
        <li className="pt-2">
          <Link
            href={LEARNER_DASHBOARD_PATH}
            className={`block min-h-11 rounded-md px-3 py-2.5 text-sm font-semibold text-hcx-cyan transition-colors hover:bg-hcx-card ${focusRing}`}
            onClick={onNavigate}
          >
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            href={LEARNER_PROFILE_PATH}
            className={`flex min-h-11 items-center gap-2 rounded-md px-3 py-2.5 text-sm text-hcx-text-secondary transition-colors hover:bg-hcx-card hover:text-hcx-cyan ${focusRing}`}
            onClick={onNavigate}
          >
            <UserIcon className="h-4 w-4" />
            Profile
          </Link>
        </li>
        <li>
          <LearnerSignOutButton className="block w-full rounded-md px-3 py-2.5 text-left text-sm text-hcx-text-secondary transition-colors hover:bg-hcx-card hover:text-hcx-cyan" />
        </li>
      </>
    );
  }

  return <AccountMenu label={state.label} />;
}

function AccountMenu({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const initial = label.trim().charAt(0).toUpperCase() || "A";

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const itemClass = `flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-hcx-text/90 transition-colors hover:bg-hcx-bg-secondary hover:text-hcx-cyan ${focusRing}`;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={`flex h-9 w-9 items-center justify-center rounded-full border border-hcx-cyan/40 bg-hcx-cyan/10 text-sm font-bold text-hcx-cyan transition-colors hover:bg-hcx-cyan/20 ${focusRing}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${label}`}
        title={label}
      >
        {initial}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-hcx-border bg-hcx-card p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
        >
          <p className="truncate px-3 pb-2 pt-1.5 text-xs text-hcx-text-secondary">
            Signed in as <span className="font-semibold text-hcx-text">{label}</span>
          </p>
          <div className="my-1 h-px bg-hcx-border" />
          <Link
            href={LEARNER_DASHBOARD_PATH}
            role="menuitem"
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            Dashboard
          </Link>
          <Link
            href={LEARNER_PROFILE_PATH}
            role="menuitem"
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <UserIcon className="h-4 w-4 shrink-0" />
            Profile
          </Link>
          <div className="my-1 h-px bg-hcx-border" />
          <LearnerSignOutButton className={itemClass} />
        </div>
      )}
    </div>
  );
}
