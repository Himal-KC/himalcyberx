import Link from "next/link";
import { AuthorAvatar } from "@/components/authors/AuthorAvatar";
import { SITE_EDITOR, authorPath } from "@/lib/authors";
import { focusRing } from "@/lib/page-data";

/** "Reviewed by" card shown at the end of articles, tutorials and labs. */
export function EditorReviewBox() {
  const editor = SITE_EDITOR;

  return (
    <aside
      aria-label="About the reviewer"
      className="hcx-panel mt-12 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-start sm:p-6"
    >
      <AuthorAvatar author={editor} size={56} />
      <div className="min-w-0">
        <p className="font-tech text-[10px] font-medium uppercase tracking-[0.16em] text-hcx-text-secondary/70">
          Reviewed by
        </p>
        <p className="mt-1 text-base font-semibold text-hcx-text">
          <Link href={authorPath(editor.slug)} className={`hover:text-hcx-cyan ${focusRing}`}>
            {editor.name}
          </Link>
          <span className="ml-2 text-sm font-normal text-hcx-text-secondary">
            {editor.role}
          </span>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-hcx-text-secondary">
          {editor.shortBio}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Link
            href={authorPath(editor.slug)}
            className={`font-medium text-hcx-cyan hover:underline ${focusRing}`}
          >
            Full profile
          </Link>
          {editor.links.slice(0, 2).map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer me"
              className={`text-hcx-text-secondary hover:text-hcx-text ${focusRing}`}
            >
              {link.label} ↗
            </a>
          ))}
        </div>
      </div>
    </aside>
  );
}
