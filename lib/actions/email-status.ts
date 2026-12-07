"use server";

import { revalidatePath } from "next/cache";
import { buildContentNotificationUrl } from "@/lib/email/templates/content-notification";
import { deliverPublicContentNotification, type PublishNotificationContent } from "@/lib/notifications/publish-notification";
import { retryFailedContentNotification } from "@/lib/notifications/retry-failed-notification";
import { requireAdminAuth } from "@/lib/supabase/auth";
import { createServiceServerClient, hasServiceRoleEnv } from "@/lib/supabase/service-server";

export interface SendEmailState {
  ok: boolean;
  message: string;
}

const TABLES = { article: "articles", tutorial: "tutorials", lab: "labs" } as const;
type ContentType = keyof typeof TABLES;

/** Emails active subscribers about a published piece that was never sent (or failed to send). */
export async function sendSubscriberEmail(key: string): Promise<SendEmailState> {
  await requireAdminAuth();
  if (!hasServiceRoleEnv()) return { ok: false, message: "SUPABASE_SERVICE_ROLE_KEY is not configured." };

  const [rawType, id] = key.split(":");
  if (!(rawType in TABLES) || !id) return { ok: false, message: "Unknown item." };
  const type = rawType as ContentType;
  const service = createServiceServerClient();

  const fields =
    type === "article"
      ? "id, slug, title, excerpt, featured_image, featured_image_alt, published_at, status"
      : "id, slug, title, description, featured_image, published_at, status";
  const { data: row } = await service.from(TABLES[type]).select(fields).eq("id", id).maybeSingle();
  if (!row) return { ok: false, message: "Item not found." };
  const content = row as unknown as PublishNotificationContent & { excerpt?: string; description?: string };
  if (content.status !== "published") return { ok: false, message: "Only published pieces can be emailed." };

  const { data: record } = await service
    .from("content_notifications")
    .select("status, sent_count")
    .eq("content_type", type)
    .eq("content_id", id)
    .maybeSingle();

  if (record && !(record.status === "failed" && record.sent_count === 0)) {
    return { ok: false, message: `Already ${record.status}. Each piece is emailed once.` };
  }

  if (record) {
    const result = await retryFailedContentNotification({
      contentType: type,
      contentId: id,
      emailInput: {
        contentType: type,
        title: content.title,
        description: (type === "article" ? content.excerpt : content.description) ?? "",
        url: buildContentNotificationUrl(type, content.slug),
        featuredImage: content.featured_image,
        featuredImageAlt: content.featured_image_alt ?? null,
        publishedAt: content.published_at,
      },
    });
    revalidatePath("/admin");
    return result.ok
      ? { ok: true, message: "Sent again. Refresh to see the result." }
      : { ok: false, message: "Could not resend this one." };
  }

  const outcome = await deliverPublicContentNotification({ contentType: type, content });
  revalidatePath("/admin");
  return outcome.outcome === "sent" || outcome.outcome === "partial"
    ? { ok: true, message: "Email sent to subscribers." }
    : { ok: false, message: outcome.outcome === "failed" ? "Sending failed: see the reason on the card." : "Nothing to send." };
}
