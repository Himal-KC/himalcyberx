import "server-only";
import { createServiceServerClient, hasServiceRoleEnv } from "@/lib/supabase/service-server";

import { resolveContentNotificationOutcome } from "@/lib/notifications/broadcast-outcome";
import type { ContentNotificationStatus } from "@/lib/notifications/constants";
import {
  buildContentNotificationUrl,
  type ContentNotificationEmailInput,
} from "@/lib/email/templates/content-notification";
import type { ContentNotificationContentType } from "@/lib/notifications/constants";
import {
  claimContentNotificationRecord,
  deliverContentNotificationBroadcast,
  markContentNotificationSending,
} from "@/lib/notifications/content-notifications";
import {
  shouldSendLabOrTutorialPublishedNotification,
  shouldSendPublishedNotification,
  type PublishTransitionState,
} from "@/lib/notifications/publish-transition";

export interface PublishNotificationContentBase {
  id: string;
  slug: string;
  title: string;
  featured_image: string | null;
  featured_image_alt?: string | null;
  published_at: string | null;
  status: string;
}

export type PublishNotificationContent =
  | (PublishNotificationContentBase & { excerpt: string })
  | (PublishNotificationContentBase & { description: string });

export type PublicContentNotificationOutcome = Extract<
  ContentNotificationStatus,
  "sent" | "partial" | "failed"
>;

export type PublicContentNotificationResult =
  | { outcome: "skipped" }
  | { outcome: PublicContentNotificationOutcome };

function getPublishNotificationDescription(
  content: PublishNotificationContent,
): string {
  if ("excerpt" in content) {
    return content.excerpt;
  }

  return content.description;
}

export function buildPublishNotificationEmailInput(
  contentType: ContentNotificationContentType,
  content: PublishNotificationContent,
): ContentNotificationEmailInput {
  return {
    contentType,
    title: content.title,
    description: getPublishNotificationDescription(content),
    url: buildContentNotificationUrl(contentType, content.slug),
    featuredImage: content.featured_image,
    featuredImageAlt: content.featured_image_alt ?? null,
    publishedAt: content.published_at,
  };
}

function shouldNotifyForContentType(
  contentType: ContentNotificationContentType,
  previous: PublishTransitionState | null,
  next: PublishTransitionState,
): boolean {
  if (contentType === "article") {
    return shouldSendPublishedNotification({ previous, next });
  }

  return shouldSendLabOrTutorialPublishedNotification({ previous, next });
}

/**
 * Claims and delivers a one-time notification for publicly available content.
 * Reused by admin publish actions and the scheduled-content cron.
 */
const NOTIFY_TABLES = { article: "articles", tutorial: "tutorials", lab: "labs" } as const;

async function sameHeadlineAlreadyEmailed(
  contentType: ContentNotificationContentType,
  content: PublishNotificationContent,
): Promise<boolean> {
  if (!hasServiceRoleEnv()) return false;
  try {
    const service = createServiceServerClient();
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { data: twins } = await service
      .from(NOTIFY_TABLES[contentType])
      .select("id")
      .ilike("title", content.title.replace(/[%_\\]/g, "\\$&"))
      .neq("id", content.id)
      .gte("created_at", since)
      .limit(20);
    const ids = (twins ?? []).map((row: { id: string }) => row.id);
    if (ids.length === 0) return false;
    const { data: sent } = await service
      .from("content_notifications")
      .select("id")
      .eq("content_type", contentType)
      .in("content_id", ids)
      .in("status", ["sent", "partial", "sending"])
      .limit(1);
    return (sent ?? []).length > 0;
  } catch {
    return false;
  }
}

export async function deliverPublicContentNotification({
  contentType,
  content,
}: {
  contentType: ContentNotificationContentType;
  content: PublishNotificationContent;
}): Promise<PublicContentNotificationResult> {
  // Safety net: never email subscribers twice about the same headline in a week,
  // even if the same story ends up published twice.
  if (await sameHeadlineAlreadyEmailed(contentType, content)) {
    return { outcome: "skipped" };
  }

  const recordId = await claimContentNotificationRecord({
    contentType,
    contentId: content.id,
  });

  if (!recordId) {
    return { outcome: "skipped" };
  }

  const marked = await markContentNotificationSending(recordId);
  if (!marked) {
    return { outcome: "skipped" };
  }

  const summary = await deliverContentNotificationBroadcast({
    recordId,
    emailInput: buildPublishNotificationEmailInput(contentType, content),
  });

  const resolved = resolveContentNotificationOutcome(summary);
  if (
    resolved.status === "sent" ||
    resolved.status === "partial" ||
    resolved.status === "failed"
  ) {
    return { outcome: resolved.status };
  }

  return { outcome: "skipped" };
}

export async function notifySubscribersOfNewlyPublicContent({
  contentType,
  previous,
  next,
}: {
  contentType: ContentNotificationContentType;
  previous: PublishTransitionState | null;
  next: PublishNotificationContent;
}): Promise<void> {
  const previousState = previous
    ? { status: previous.status, published_at: previous.published_at }
    : null;
  const nextState = {
    status: next.status,
    published_at: next.published_at,
  };

  if (!shouldNotifyForContentType(contentType, previousState, nextState)) {
    return;
  }

  await deliverPublicContentNotification({
    contentType,
    content: next,
  });
}

export type CronNotificationContentRow = PublishNotificationContentBase &
  ({ excerpt: string } | { description: string });
