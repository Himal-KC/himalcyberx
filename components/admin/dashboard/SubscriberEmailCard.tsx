import type { EmailStatus, EmailStatusItem } from "@/lib/admin/email-status";
import { SendSubscriberEmailButton } from "@/components/admin/dashboard/SendSubscriberEmailButton";

const TYPE_LABEL = { article: "Article", tutorial: "Tutorial", lab: "Lab" } as const;

function StatusPill({ item }: { item: EmailStatusItem }) {
  const map: Record<EmailStatusItem["status"], { text: string; cls: string }> = {
    sent: { text: item.attempted === 0 ? "No subscribers" : `Sent to ${item.sent}`, cls: "bg-hcx-green/15 text-hcx-green" },
    partial: { text: `Sent ${item.sent}/${item.attempted}`, cls: "bg-hcx-orange/15 text-hcx-orange" },
    failed: { text: "Failed", cls: "bg-hcx-red/15 text-hcx-red" },
    sending: { text: "Sending", cls: "bg-hcx-cyan/15 text-hcx-cyan" },
    pending: { text: "Queued", cls: "bg-hcx-cyan/15 text-hcx-cyan" },
    none: { text: "Not sent", cls: "bg-white/5 text-hcx-text-secondary" },
  };
  const { text, cls } = map[item.status];
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}>{text}</span>;
}

/** Shows whether subscribers were emailed about each newly published piece. */
export function SubscriberEmailCard({ status }: { status: EmailStatus }) {
  return (
    <section className="rounded-3xl border border-hcx-border bg-hcx-card/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-hcx-text">Subscriber emails</h2>
          <p className="mt-0.5 text-xs text-hcx-text-secondary">
            Each new piece is emailed once to {status.activeSubscribers} active subscriber
            {status.activeSubscribers === 1 ? "" : "s"}
          </p>
        </div>
        {!status.configured ? (
          <span className="rounded-full bg-hcx-red/15 px-2 py-0.5 text-[10px] font-semibold text-hcx-red">
            RESEND_API_KEY missing in Vercel
          </span>
        ) : null}
      </div>
      <ul className="mt-4 divide-y divide-hcx-border">
        {status.items.length === 0 ? <li className="py-3 text-xs text-hcx-text-secondary">Nothing published yet.</li> : null}
        {status.items.map((item) => (
          <li key={item.key} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm text-hcx-text">{item.title}</p>
              <p className="mt-0.5 text-[11px] text-hcx-text-secondary">
                {TYPE_LABEL[item.type]}
                {item.publishedAt
                  ? ` · ${new Date(item.publishedAt).toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: "Australia/Sydney" })}`
                  : ""}
                {item.error ? <span className="text-hcx-red"> · {item.error}</span> : null}
              </p>
            </div>
            <div className="flex flex-none items-center gap-2">
              <StatusPill item={item} />
              {item.status === "none" || (item.status === "failed" && item.sent === 0) ? (
                <SendSubscriberEmailButton itemKey={item.key} label={item.status === "none" ? "Send now" : "Retry"} />
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
