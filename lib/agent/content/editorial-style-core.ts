/**
 * Editorial style guard: finds and removes sentences that expose the AI
 * research pipeline ("the supplied evidence does not establish…") or point
 * readers to HCX content without a link. Such sentences read as machine
 * output and undermine reader trust.
 */

const META_PATTERNS: RegExp[] = [
  /\bsupplied (?:verified )?(?:evidence|research|sources?|material)\b/i,
  /\b(?:verified|available|supplied|provided) research\b/i,
  /\bresearch (?:supplied|provided) for this (?:article|draft|piece)\b/i,
  /\bverified evidence\b/i,
  /\bavailable evidence\b/i,
  /\b(?:does|do|did) not (?:establish|confirm) (?:the|a|an|any|whether|which|complete|definitive)\b/i,
  /\bis not established by\b/i,
  /\bnot established in the\b/i,
  /\bgrounded (?:planning|approach|recommendation|analysis)\b/i,
  /\bHCX operational (?:best )?practices?\b/i,
  /\beditorial reference only\b/i,
  /\bthis (?:article|draft) (?:does not|cannot) provide\b/i,
  /\bevidence limits?\b/i,
];

/** Inline phrases that can simply be deleted without losing meaning. */
const INLINE_REMOVALS: Array<[RegExp, string]> = [
  [/\s+in the (?:supplied|available|verified|provided) (?:verified )?(?:evidence|research|sources)\b/gi, ""],
  [/\b[Aa]ccording to the (?:supplied|available|verified|provided) (?:evidence|research),?\s*/g, ""],
  [/\s+\((?:per|from) (?:the )?(?:supplied|verified) (?:evidence|research)\)/gi, ""],
];

function applyInlineRemovals(value: string): string {
  let next = value;
  for (const [pattern, replacement] of INLINE_REMOVALS) {
    next = next.replace(pattern, replacement);
  }
  return next.replace(/^\s*([a-z])/, (match, letter: string) => match.replace(letter, letter.toUpperCase()));
}

/** Plain-text pointers to HCX content without a hyperlink. */
const UNLINKED_HCX_REFERENCE = /\b(?:see|read|check)\s+(?:HCX|HimalCyberX)['’]s\b/i;

function toPlain(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

/** Robotic section headings and their natural newsroom replacements. */
const HEADING_REWRITES: Array<[RegExp, string]> = [
  [/^evidence limits?(?: that matter)?$/i, "What is still unclear"],
  [/^what is verified about (.+?)\??$/i, "What we know about $1"],
  [/^verified (?:facts|details)$/i, "What we know"],
];

function rewriteHeadings(html: string): string {
  return html.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (match, level: string, attrs: string | undefined, inner: string) => {
    const text = toPlain(inner);
    for (const [pattern, replacement] of HEADING_REWRITES) {
      if (pattern.test(text)) {
        return `<h${level}${attrs ?? ""}>${text.replace(pattern, replacement)}</h${level}>`;
      }
    }
    return match;
  });
}

export function findEditorialMetaPhrases(text: string): string[] {
  const plain = toPlain(text);
  const found = new Set<string>();
  for (const pattern of META_PATTERNS) {
    const match = pattern.exec(plain);
    if (match) {
      found.add(match[0]);
    }
  }
  return [...found];
}

function sentenceIsMeta(sentenceHtml: string): boolean {
  const plain = toPlain(sentenceHtml);
  if (META_PATTERNS.some((pattern) => pattern.test(plain))) {
    return true;
  }
  return UNLINKED_HCX_REFERENCE.test(plain) && !/<a\s/i.test(sentenceHtml);
}

/** Split HTML/plain text into sentences without breaking tags. */
function splitSentences(value: string): string[] {
  return value.split(/(?<=[.!?])\s+(?=[A-Z<"“(])/);
}

function cleanBlockInner(inner: string): string {
  const kept = splitSentences(applyInlineRemovals(inner)).filter((sentence) => !sentenceIsMeta(sentence));
  return kept.join(" ").trim();
}

/** Removes meta-language sentences from <p> and <li> blocks; drops emptied blocks. */
export function stripEditorialMetaFromHtml(html: string): string {
  const cleaned = rewriteHeadings(html).replace(
    /<(p|li)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
    (match, tag: string, attrs: string | undefined, inner: string) => {
      const next = cleanBlockInner(inner);
      if (next === inner.trim()) {
        return match;
      }
      return next ? `<${tag}${attrs ?? ""}>${next}</${tag}>` : "";
    },
  );

  // Drop lists and sections that became empty.
  return cleaned
    .replace(/<(ul|ol)(\s[^>]*)?>\s*<\/\1>/gi, "")
    .replace(/<h([23])(\s[^>]*)?>[^<]*<\/h\1>\s*(?=<h[23][\s>]|$)/gi, (heading) =>
      /evidence|limits|what is not known|still unclear/i.test(heading) ? "" : heading,
    );
}

export function stripEditorialMetaFromText(text: string): string {
  return splitSentences(applyInlineRemovals(text))
    .filter((sentence) => !sentenceIsMeta(sentence))
    .join(" ")
    .trim();
}

export function hasEditorialMeta(values: Array<string | null | undefined>): boolean {
  return values.some((value) => {
    if (!value) {
      return false;
    }
    return /<(p|li)[\s>]/i.test(value)
      ? stripEditorialMetaFromHtml(value) !== value
      : stripEditorialMetaFromText(value) !== value.trim();
  });
}
