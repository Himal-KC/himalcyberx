import { composeCover } from "@/lib/auto-publish/cover-compose";
import { requireAdminAuth } from "@/lib/supabase/auth";
import { createServiceServerClient } from "@/lib/supabase/service-server";

export const dynamic = "force-dynamic";

const TABLES = { article: "articles", tutorial: "tutorials", lab: "labs" } as const;
const LABELS = { article: "News", tutorial: "Tutorial", lab: "Cyber Lab" } as const;

/** Admin-only preview of the cover layout over an existing piece's image. */
export async function GET(request: Request) {
  await requireAdminAuth();
  const url = new URL(request.url);
  const type = url.searchParams.get("type") as keyof typeof TABLES | null;
  const id = url.searchParams.get("id");
  if (!type || !(type in TABLES) || !id) return new Response("type and id required", { status: 400 });

  const service = createServiceServerClient();
  const { data: row } = await service.from(TABLES[type]).select("*").eq("id", id).maybeSingle();
  if (!row?.featured_image) return new Response("not found", { status: 404 });

  let category = String(row.category ?? "");
  if (type === "article" && row.category_id) {
    const { data: cat } = await service.from("categories").select("name").eq("id", row.category_id).maybeSingle();
    category = String(cat?.name ?? category);
  }

  const image = await fetch(String(row.featured_image));
  if (!image.ok) return new Response("image unavailable", { status: 502 });
  const png = await composeCover(Buffer.from(await image.arrayBuffer()), {
    typeLabel: LABELS[type],
    category: category || LABELS[type],
    headline: url.searchParams.get("headline") ?? String(row.title).slice(0, 48),
    subtitle: url.searchParams.get("subtitle"),
    stats: [
      { value: "9.8", label: "CVSS score" },
      { value: "3 days", label: "To exploitation" },
      { value: "40,000+", label: "Exposed devices" },
    ].slice(0, Number(url.searchParams.get("stats") ?? "3")),
  });
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "no-store" } });
}
