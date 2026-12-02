export interface ContentHeading {
  id: string;
  text: string;
}

const EMPTY_BLOCK_PATTERN =
  /<(h[1-6]|p)(\s[^>]*)?>\s*(?:<br\s*\/?>|&nbsp;|\s)*\s*<\/\1>/gi;

const HEADING_PATTERN = /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi;

function stripTags(value: string): string {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80) || "section"
  );
}

/**
 * Removes empty headings/paragraphs left by the editor and gives every <h2>
 * a stable id so it can be linked from a table of contents.
 */
export function addHeadingAnchors(html: string): {
  html: string;
  headings: ContentHeading[];
} {
  const headings: ContentHeading[] = [];
  const used = new Set<string>();
  const cleaned = html.replace(EMPTY_BLOCK_PATTERN, "");

  const withIds = cleaned.replace(HEADING_PATTERN, (match, attrs = "", inner) => {
    const text = stripTags(inner);
    if (!text) {
      return match;
    }

    const existingId = /\sid=["']([^"']+)["']/i.exec(attrs)?.[1];
    let id = existingId ?? slugify(text);
    if (!existingId) {
      let suffix = 2;
      const base = id;
      while (used.has(id)) {
        id = `${base}-${suffix++}`;
      }
    }
    used.add(id);
    headings.push({ id, text });

    return existingId ? match : `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  return { html: withIds, headings };
}
