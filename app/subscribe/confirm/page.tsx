import type { Metadata } from "next";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { PageShell } from "@/components/layout/PageShell";
import { ConfirmSubscriptionForm } from "@/components/newsletter-confirm/ConfirmSubscriptionForm";
import { verifySubscribeConfirmToken } from "@/lib/email/unsubscribe-token";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Confirm your subscription",
  description: "Confirm your HimalCyberX newsletter subscription.",
  path: "/subscribe/confirm",
  noIndex: true,
});

export const dynamic = "force-dynamic";

interface ConfirmPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ConfirmSubscriptionPage({ searchParams }: ConfirmPageProps) {
  const { token } = await searchParams;
  const trimmed = token?.trim() ?? "";
  const verified = trimmed ? verifySubscribeConfirmToken(trimmed) : null;

  return (
    <PageShell showNewsletter={false}>
      <Breadcrumb items={[{ label: "Confirm subscription" }]} />
      <section className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <p className="font-tech text-[12px] tracking-[0.2em] text-hcx-cyan">{"// newsletter"}</p>
        {verified ? (
          <>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#f3f6f4]">Confirm your subscription</h1>
            <p className="mt-3 text-hcx-text-secondary">
              Get HimalCyberX&apos;s daily cyber news, tutorials and labs at{" "}
              <strong className="text-hcx-text">{verified.email}</strong>.
            </p>
            <div className="mt-8">
              <ConfirmSubscriptionForm token={trimmed} />
            </div>
          </>
        ) : (
          <>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#f3f6f4]">Link expired</h1>
            <p className="mt-3 text-hcx-text-secondary">
              This confirmation link has expired or isn&apos;t valid. Subscribe again from any page and we&apos;ll send a
              fresh link.
            </p>
          </>
        )}
      </section>
    </PageShell>
  );
}
