/**
 * Image descriptions written by the AI sometimes contain the image prompt
 * instead of a description ("Create a cinematic, dark editorial image…").
 * Those are useless to screen-reader users, so fall back to the title.
 */
export function cleanImageAlt(alt: string | null | undefined, fallback: string): string {
  const value = (alt ?? "").trim();
  if (!value) return fallback;
  const looksLikePrompt =
    value.length > 220 ||
    /^(create|generate|design|render|produce|make)\b/i.test(value) ||
    /\b(no text|no logos|composition:|aspect ratio|negative space|style:|cinematic lighting|--ar)\b/i.test(value);
  return looksLikePrompt ? fallback : value;
}
