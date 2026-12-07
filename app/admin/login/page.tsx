import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminLoginPanel } from "@/components/admin/AdminLoginPanel";

export const metadata: Metadata = {
  title: "Admin Sign In | HimalCyberX",
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const { error } = await searchParams;
  const initialError =
    error === "unauthorized"
      ? "You are not authorized to access HCX Admin."
      : undefined;

  return (
    <div className="min-h-screen bg-[#030805] text-[#e8fff3]">
      <div className="grid min-h-screen md:grid-cols-[2fr_3fr] lg:grid-cols-2">
        <AdminLoginPanel />

        <div className="hcx-admin-grid flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[480px]">
            <div className="mb-6 font-tech">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#00ff8c]">
                {"// secure portal"}
              </p>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl" style={{ fontFamily: "var(--font-sans)" }}>
                Operator sign-in
              </h1>
              <p className="mt-2 text-[12px] leading-relaxed text-[#8fbfa6]">
                $ ssh operator@himalcyberx.com
              </p>
            </div>

            <AdminLoginForm initialError={initialError} />
          </div>
        </div>
      </div>
    </div>
  );
}
