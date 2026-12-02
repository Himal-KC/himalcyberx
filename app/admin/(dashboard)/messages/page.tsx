import type { Metadata } from "next";
import { AdminHero, AdminStatGrid } from "@/components/admin/ui/AdminUi";
import { countSince, weeklyCounts } from "@/lib/admin/trends";
import { Suspense } from "react";
import { MessagesManager } from "@/components/admin/messages/MessagesManager";
import { getAdminMessageReplies } from "@/lib/supabase/admin-message-replies";
import { getAdminMessages } from "@/lib/supabase/admin-messages";

export const metadata: Metadata = {
  title: "Messages | HCX Admin",
  robots: { index: false, follow: false },
};

export default async function AdminMessagesPage() {
  const [messages, replies] = await Promise.all([
    getAdminMessages(),
    getAdminMessageReplies(),
  ]);

  return (
    <div>
      <AdminHero
        eyebrow="Inbox"
        title="Messages"
        accent="inbox."
        description="Contact form messages from readers. Open one to read it, reply by email or archive it."
      />

      <AdminStatGrid
        stats={[
          {
            label: "New",
            value: messages.filter((message) => message.status === "new").length,
            note: "Waiting for you",
            href: "/admin/messages?status=new",
            highlight: true,
          },
          {
            label: "Received this week",
            value: countSince(messages.map((message) => message.created_at), 7),
            note: "Last 7 days",
            spark: weeklyCounts(messages.map((message) => message.created_at)),
          },
          {
            label: "Replied",
            value: new Set(replies.filter((reply) => reply.direction === "outbound").map((reply) => reply.message_id)).size,
            note: "Conversations you answered",
            color: "#4FE3C1",
          },
          {
            label: "Archived",
            value: messages.filter((message) => message.status === "archived").length,
            note: `${messages.filter((message) => message.status === "spam").length} marked as spam`,
            href: "/admin/messages?status=archived",
          },
        ]}
      />

      <Suspense fallback={null}>
        <MessagesManager messages={messages} replies={replies} />
      </Suspense>
    </div>
  );
}
