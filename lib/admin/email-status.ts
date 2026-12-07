import "server-only";

import { getResendApiKey } from "@/lib/email/client";
import { createServiceServerClient, hasServiceRoleEnv } from "@/lib/supabase/service-server";

export type EmailContentType = "article" | "tutorial" | "lab";

export interface EmailStatusItem {
  key: string;
  type: EmailContentType;
  title: string;
  publishedAt: string | null;
  status: "sent" | "partial" | "failed" | "sending" | "pending" | "none";
  sent: number;
  attempted: number;
  error: string | null;
}

export interface EmailStatus {
  configured: boolean;
  activeSubscribers: number;
  items: EmailStatusItem[];
}

const TABLES: Record<EmailContentType, string> = { article: "articles", tutorial: "tutorials", lab: "labs" };

/** Latest published pieces and whether subscribers were emailed about them. */
export async function getEmailStatus(): Promise<EmailStatus> {
  const empty: EmailStatus = { configured: Boolean(getResendApiKey()), activeSubscribers: 0, items: [] };
  if (!hasServiceRoleEnv()) return empty;
  const service = createServiceServerClient();

  const types = Object.keys(TABLES) as EmailContentType[];
  const subscribersPromise = service.from("subscribers").select("id", { count: "exact", head: true }).eq("status", "active");
  const publishedPromise = Promise.all(
    types.map(async (type) => {
      const result = await service
        .from(TABLES[type])
        .select("id, title, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(6);
      return { type, rows: (result.data ?? []) as Array<{ id: string; title: string; published_at: string | null }> };
    }),
  );
  const [subscribers, published] = await Promise.all([subscribersPromise, publishedPromise]);

  const pieces = published
    .flatMap(({ type, rows }) => rows.map((row) => ({ ...row, type })))
    .sort((a, b) => String(b.published_at ?? "").localeCompare(String(a.published_at ?? "")))
    .slice(0, 6);

  const ids = pieces.map((piece) => piece.id);
  const { data: records } = ids.length
    ? await service
        .from("content_notifications")
        .select("content_id, content_type, status, sent_count, attempted_count, last_error")
        .in("content_id", ids)
    : { data: [] };

  return {
    configured: empty.configured,
    activeSubscribers: subscribers.count ?? 0,
    items: pieces.map((piece) => {
      const record = (records ?? []).find(
        (row: { content_id: string; content_type: string }) => row.content_id === piece.id && row.content_type === piece.type,
      ) as
        | { status: EmailStatusItem["status"]; sent_count: number; attempted_count: number; last_error: string | null }
        | undefined;
      return {
        key: `${piece.type}:${piece.id}`,
        type: piece.type,
        title: piece.title,
        publishedAt: piece.published_at,
        status: record?.status ?? "none",
        sent: record?.sent_count ?? 0,
        attempted: record?.attempted_count ?? 0,
        error: record?.last_error ?? null,
      };
    }),
  };
}
