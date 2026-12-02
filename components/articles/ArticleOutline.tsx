import { addHeadingAnchors } from "@/lib/content/heading-anchors";
import { canonicalizeRichContentForStorage } from "@/lib/content/canonical-html-core";
import { isRichHtmlContent } from "@/lib/content/html";
import { focusRing } from "@/lib/page-data";

interface ArticleOutlineProps {
  content: string;
}

/** Collapsible "On this page" outline built from the article's H2 headings. */
export function ArticleOutline({ content }: ArticleOutlineProps) {
  const canonical = canonicalizeRichContentForStorage(content);
  if (!isRichHtmlContent(canonical)) {
    return null;
  }

  const { headings } = addHeadingAnchors(canonical);
  if (headings.length < 3) {
    return null;
  }

  return (
    <details
      open
      className="group mb-10 rounded-xl border border-hcx-border bg-hcx-card/60 p-5"
    >
      <summary
        className={`flex cursor-pointer list-none items-center justify-between font-tech text-[11px] font-medium uppercase tracking-[0.16em] text-hcx-cyan ${focusRing}`}
      >
        On this page
        <span
          className="text-hcx-text-secondary transition-transform group-open:rotate-180"
          aria-hidden="true"
        >
          ▾
        </span>
      </summary>
      <ol className="mt-4 space-y-2">
        {headings.map((heading, index) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={`flex gap-3 text-sm text-hcx-text-secondary transition-colors hover:text-hcx-text ${focusRing}`}
            >
              <span className="font-tech text-xs text-hcx-cyan/70">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{heading.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
