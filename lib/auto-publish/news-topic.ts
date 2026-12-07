/**
 * A daily news topic carries the story's URL so research can start from the
 * original report: "Headline — via https://…".
 */
const MARKER = /\s+—\s+via\s+(https?:\/\/\S+)\s*$/;

export function encodeNewsTopic(headline: string, url: string): string {
  return `${headline.trim().slice(0, 300)} — via ${url}`;
}

export function splitNewsTopic(topic: string): { headline: string; url: string | null } {
  const match = topic.match(MARKER);
  if (!match) return { headline: topic.trim(), url: null };
  return { headline: topic.replace(MARKER, "").trim(), url: match[1] };
}
