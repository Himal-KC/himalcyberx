import {
  buildEmailBodySection,
  buildEmailBrandHeader,
  buildEmailCtaButton,
  buildEmailDocument,
  buildEmailHeading,
  buildEmailParagraph,
  buildEmailSignatureBanner,
} from "@/lib/email/templates/email-shell";

export const CONFIRM_SUBSCRIPTION_SUBJECT = "Confirm your HimalCyberX subscription";

export function buildConfirmSubscriptionEmail(confirmUrl: string): { subject: string; html: string; text: string } {
  const bodyHtml = [
    buildEmailBrandHeader(),
    buildEmailBodySection(`
      ${buildEmailHeading("One click to confirm")}
      ${buildEmailParagraph("Someone (hopefully you) asked to get HimalCyberX's daily cyber news, tutorials and labs at this address.")}
      ${buildEmailParagraph("Confirm below and you're in. If it wasn't you, just ignore this email: you won't be subscribed and we won't email you again.", { muted: true })}
      <div style="margin-top:28px;">
        ${buildEmailCtaButton({ label: "Confirm my subscription →", href: confirmUrl })}
      </div>
      <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#6E6890;">
        This link works for 3 days. HimalCyberX will never ask for your password by email.
      </p>
    `),
    buildEmailSignatureBanner(),
  ].join("");

  const html = buildEmailDocument({ title: CONFIRM_SUBSCRIPTION_SUBJECT, bodyHtml });
  const text = `HimalCyberX

Confirm your subscription

Someone (hopefully you) asked to get HimalCyberX's daily cyber news, tutorials and labs at this address.

Confirm here: ${confirmUrl}

If it wasn't you, ignore this email: you won't be subscribed and we won't email you again. The link works for 3 days.`;

  return { subject: CONFIRM_SUBSCRIPTION_SUBJECT, html, text };
}
